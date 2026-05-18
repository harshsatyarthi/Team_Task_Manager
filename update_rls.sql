-- Update RLS policies for task_comments to be more robust and explicitly allow members/assignees

-- First, drop existing policies for task_comments
DROP POLICY IF EXISTS "Users can view comments for their projects" ON task_comments;
DROP POLICY IF EXISTS "Users can add comments to their projects" ON task_comments;

-- 1. View policy: Allow if user is a member of the project or assigned to the task
CREATE POLICY "Users can view task comments" ON task_comments
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM tasks t
        JOIN memberships m ON t.project_id = m.project_id
        WHERE t.id = task_comments.task_id
        AND (m.user_id = auth.uid() OR t.assigned_to = auth.uid())
    )
);

-- 2. Insert policy: Allow if user is a member of the project or assigned to the task
-- and they are inserting their own user_id
CREATE POLICY "Users can insert task comments" ON task_comments
FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
        SELECT 1 FROM tasks t
        LEFT JOIN memberships m ON t.project_id = m.project_id
        WHERE t.id = task_comments.task_id
        AND (m.user_id = auth.uid() OR t.assigned_to = auth.uid())
    )
);

-- Similarly for task_activity
DROP POLICY IF EXISTS "Users can view activity for their projects" ON task_activity;
DROP POLICY IF EXISTS "Users can insert activity for their projects" ON task_activity;

CREATE POLICY "Users can view task activity" ON task_activity
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM tasks t
        JOIN memberships m ON t.project_id = m.project_id
        WHERE t.id = task_activity.task_id
        AND (m.user_id = auth.uid() OR t.assigned_to = auth.uid())
    )
);

CREATE POLICY "Users can insert task activity" ON task_activity
FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
        SELECT 1 FROM tasks t
        LEFT JOIN memberships m ON t.project_id = m.project_id
        WHERE t.id = task_activity.task_id
        AND (m.user_id = auth.uid() OR t.assigned_to = auth.uid())
    )
);
