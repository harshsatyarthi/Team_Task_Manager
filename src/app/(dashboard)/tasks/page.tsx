import { createClient } from '@/lib/supabase/server'
import { TaskCard } from '@/components/TaskCard'
import { LayoutGrid, Target } from 'lucide-react'

export default async function MyTasksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return <div>Not authenticated</div>
  }

  const { data: tasks, error } = await supabase
    .from('tasks')
    .select('*, projects(name)')
    .eq('assigned_to', user.id)
    .order('due_date', { ascending: true })

  if (error) {
    console.error('Error fetching my tasks:', error)
    return <div className="p-8 text-red-500">Failed to load tasks.</div>
  }

  return (
    <div className="p-10 space-y-10 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-4xl font-black tracking-tighter text-white flex items-center gap-3">
           <Target className="w-8 h-8 text-emerald-500" />
           MY <span className="text-emerald-400">OPERATIONS</span>
        </h1>
        <p className="text-slate-400 mt-2 text-sm font-medium">All active task units assigned directly to your identity across all nodes.</p>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-20 glass-card rounded-[2rem] border-white/5 border-dashed text-slate-500">
          <LayoutGrid className="w-16 h-16 mb-4 opacity-20" />
          <p className="text-sm font-black uppercase tracking-widest text-white">No Assigned Operations</p>
          <p className="text-xs font-medium text-slate-500 mt-2">Your queue is completely clear.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tasks.map((task: any) => (
            <div key={task.id} className="relative group">
              <div className="absolute -top-3 left-4 z-10 bg-indigo-600 px-3 py-1 rounded-full border border-indigo-400/30 shadow-lg shadow-indigo-600/20 opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-300">
                <span className="text-[9px] font-black uppercase tracking-widest text-white">
                  NODE: {task.projects?.name}
                </span>
              </div>
              <TaskCard task={task} projectId={task.project_id} currentUserId={user.id} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}