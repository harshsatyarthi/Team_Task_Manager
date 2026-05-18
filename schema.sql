-- Enums (Wrapped in DO blocks to prevent 'already exists' errors)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('admin', 'member');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Updated status workflow
    CREATE TYPE task_status AS ENUM ('todo', 'in_progress', 'done', 'approved', 'reopened');
EXCEPTION
    WHEN duplicate_object THEN 
        -- If it exists, we might need to add missing values
        ALTER TYPE task_status ADD VALUE IF NOT EXISTS 'approved';
        ALTER TYPE task_status ADD VALUE IF NOT EXISTS 'reopened';
END $$;

DO $$ BEGIN
    CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. Profiles Table (Create this FIRST so other tables can reference it)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON profiles;
CREATE POLICY "Profiles are viewable by everyone" 
ON profiles FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
CREATE POLICY "Users can update their own profile" 
ON profiles FOR UPDATE 
USING (auth.uid() = id);

-- 2. Projects Table
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Memberships Table
CREATE TABLE IF NOT EXISTS memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'member',
    UNIQUE(user_id, project_id)
);

-- 4. Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    status task_status NOT NULL DEFAULT 'todo',
    priority task_priority NOT NULL DEFAULT 'medium',
    due_date TIMESTAMPTZ,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    parent_id UUID REFERENCES tasks(id) ON DELETE CASCADE, -- Subtask support
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- FIX FOR EXISTING DATABASES: Add parent_id if it doesn't exist
DO $$ BEGIN
    ALTER TABLE tasks ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES tasks(id) ON DELETE CASCADE;
EXCEPTION
    WHEN OTHERS THEN null;
END $$;

-- Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Functions for RLS
CREATE OR REPLACE FUNCTION get_user_projects(user_id UUID)
RETURNS SETOF UUID AS $$
    SELECT project_id FROM memberships WHERE memberships.user_id = $1;
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION is_project_admin(user_id UUID, p_id UUID)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM memberships 
        WHERE memberships.user_id = $1 AND memberships.project_id = $2 AND memberships.role = 'admin'
    );
$$ LANGUAGE sql STABLE;

-- RLS Policies
DROP POLICY IF EXISTS "Users can view their projects" ON projects;
CREATE POLICY "Users can view their projects" ON projects FOR SELECT USING (id IN (SELECT get_user_projects(auth.uid())));

DROP POLICY IF EXISTS "Admins can update projects" ON projects;
CREATE POLICY "Admins can update projects" ON projects FOR UPDATE USING (is_project_admin(auth.uid(), id));

DROP POLICY IF EXISTS "Admins can delete projects" ON projects;
CREATE POLICY "Admins can delete projects" ON projects FOR DELETE USING (is_project_admin(auth.uid(), id));

DROP POLICY IF EXISTS "Authenticated users can create projects" ON projects;
CREATE POLICY "Authenticated users can create projects" ON projects FOR INSERT WITH CHECK (auth.uid() = created_by);

DROP POLICY IF EXISTS "Users can view project memberships" ON memberships;
CREATE POLICY "Users can view project memberships" ON memberships FOR SELECT USING (project_id IN (SELECT get_user_projects(auth.uid())));

DROP POLICY IF EXISTS "Admins can insert memberships" ON memberships;
CREATE POLICY "Admins can insert memberships" ON memberships FOR INSERT WITH CHECK (is_project_admin(auth.uid(), project_id));

DROP POLICY IF EXISTS "Admins can delete memberships" ON memberships;
CREATE POLICY "Admins can delete memberships" ON memberships FOR DELETE USING (is_project_admin(auth.uid(), project_id));

DROP POLICY IF EXISTS "Users can view tasks in their projects" ON tasks;
CREATE POLICY "Users can view tasks in their projects" ON tasks FOR SELECT USING (project_id IN (SELECT get_user_projects(auth.uid())));

-- Admins can create tasks
DROP POLICY IF EXISTS "Admins can create tasks" ON tasks;
CREATE POLICY "Admins can create tasks" ON tasks FOR INSERT WITH CHECK (is_project_admin(auth.uid(), project_id));

-- UPDATE PERMISSIONS:
-- 1. Admins can update any task in their project
-- 2. Assignees can update status (within project constraints)
DROP POLICY IF EXISTS "Admins and assigned members can update tasks" ON tasks;
CREATE POLICY "Admins and assigned members can update tasks" ON tasks FOR UPDATE USING (
    is_project_admin(auth.uid(), project_id) OR 
    (assigned_to = auth.uid())
);

-- Admins can delete tasks
DROP POLICY IF EXISTS "Admins can delete tasks" ON tasks;
CREATE POLICY "Admins can delete tasks" ON tasks FOR DELETE USING (is_project_admin(auth.uid(), project_id));

-- Trigger for creating project admin
CREATE OR REPLACE FUNCTION create_project_admin()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO memberships (user_id, project_id, role)
    VALUES (NEW.created_by, NEW.id, 'admin');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_project_created ON projects;
CREATE TRIGGER on_project_created AFTER INSERT ON projects FOR EACH ROW EXECUTE PROCEDURE create_project_admin();

-- Trigger for creating profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name)
    VALUES (NEW.id, NEW.email, split_part(NEW.email, '@', 1));
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE PROCEDURE handle_new_user();

-- SYNC EXISTING USERS (Run this once to populate profiles for current users)
INSERT INTO public.profiles (id, email, full_name)
SELECT id, email, split_part(email, '@', 1)
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- FIX FOR EXISTING DATABASES: Explicitly link to profiles table for joins
DO $$ BEGIN
    ALTER TABLE memberships DROP CONSTRAINT IF EXISTS memberships_user_id_fkey;
    ALTER TABLE memberships ADD CONSTRAINT memberships_user_id_fkey FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE;
    
    ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_assigned_to_fkey;
    ALTER TABLE tasks ADD CONSTRAINT tasks_assigned_to_fkey FOREIGN KEY (assigned_to) REFERENCES profiles(id) ON DELETE SET NULL;
    
    ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_created_by_fkey;
    ALTER TABLE tasks ADD CONSTRAINT tasks_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL;
    
    ALTER TABLE projects DROP CONSTRAINT IF EXISTS projects_created_by_fkey;
    ALTER TABLE projects ADD CONSTRAINT projects_created_by_fkey FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE CASCADE;
EXCEPTION
    WHEN OTHERS THEN null;
END $$;

-- 5. Task Comments
CREATE TABLE IF NOT EXISTS task_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Task Activity Log
CREATE TABLE IF NOT EXISTS task_activity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    field TEXT NOT NULL, -- 'status', 'assignee', 'priority', etc.
    old_value TEXT,
    new_value TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_activity ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Comments and Activity Log
DROP POLICY IF EXISTS "Users can view comments for their projects" ON task_comments;
CREATE POLICY "Users can view comments for their projects" ON task_comments FOR SELECT 
USING (task_id IN (SELECT id FROM tasks WHERE project_id IN (SELECT get_user_projects(auth.uid()))));

DROP POLICY IF EXISTS "Users can add comments to their projects" ON task_comments;
CREATE POLICY "Users can add comments to their projects" ON task_comments FOR INSERT 
WITH CHECK (task_id IN (SELECT id FROM tasks WHERE project_id IN (SELECT get_user_projects(auth.uid()))));

DROP POLICY IF EXISTS "Users can view activity for their projects" ON task_activity;
CREATE POLICY "Users can view activity for their projects" ON task_activity FOR SELECT 
USING (task_id IN (SELECT id FROM tasks WHERE project_id IN (SELECT get_user_projects(auth.uid()))));

DROP POLICY IF EXISTS "Users can insert activity for their projects" ON task_activity;
CREATE POLICY "Users can insert activity for their projects" ON task_activity FOR INSERT 
WITH CHECK (task_id IN (SELECT id FROM tasks WHERE project_id IN (SELECT get_user_projects(auth.uid()))));

