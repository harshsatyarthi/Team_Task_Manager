# Team Task Manager

A production-ready full-stack task management system built with Next.js (App Router), Supabase (PostgreSQL + Auth + RLS), and Tailwind CSS.

## 🚀 Features
- **Authentication:** Sign up & Login using Supabase Auth (Cookies).
- **Projects:** Create projects and view memberships.
- **Tasks:** Create tasks, assign priorities, set due dates, and update statuses.
- **Dashboard:** Overview of your total tasks, overdue tasks, and tasks assigned to you.
- **Role-Based Access Control:** Built securely with Supabase Row Level Security (RLS). Only project admins can mutate projects, but members can view and update tasks.

## 🧱 Tech Stack
- **Frontend:** Next.js 15 (App Router, Server Actions)
- **Backend/Database:** Supabase (PostgreSQL)
- **Styling:** Tailwind CSS + ShadCN UI
- **Forms/Validation:** React Hook Form + Zod

## 📦 Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd team-task-manager
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Supabase:**
   - Create a new project on [Supabase](https://supabase.com).
   - Go to the **SQL Editor** in your Supabase dashboard and run the contents of the `schema.sql` file provided in this repository to create tables and RLS policies.

4. **Environment Variables:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

5. **Run the local server:**
   ```bash
   npm run dev
   ```
   Access the app at `http://localhost:3000`.

## 🌐 Deployment (Railway)

To deploy the frontend on Railway:

1. Push your code to a GitHub repository.
2. Log in to [Railway](https://railway.app/).
3. Click **New Project** -> **Deploy from GitHub repo**.
4. Select your repository.
5. Once the service is created, go to the **Variables** tab in Railway.
6. Add the following environment variables (from your Supabase project):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
7. Railway will automatically detect the Next.js app and build it.
8. Go to the **Settings** tab and generate a **Domain** to access your live app.

## 🎥 Demo Video Instructions
- Start by showing the live URL deployed on Railway.
- Create a new user (Sign up).
- Create a new Project.
- Create a few Tasks with different statuses.
- Update a task's status from "To Do" to "In Progress".
- Show the Dashboard to see the aggregated stats.
- Briefly show the `schema.sql` file and mention the Row Level Security (RLS) policies implemented.