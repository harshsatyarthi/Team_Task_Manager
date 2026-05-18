import { getDashboardStats } from '@/actions/dashboard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Activity, AlertTriangle, CheckCircle2, Clock, ListTodo, ShieldCheck, Terminal, UserCircle2 } from 'lucide-react'

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  if (!stats) {
    return (
      <div className="p-10 text-rose-400 font-bold uppercase tracking-widest flex flex-col items-center justify-center h-full">
         <AlertTriangle className="w-10 h-10 mb-4 opacity-50" />
         System Failure: Unable to retrieve telemetry.
      </div>
    )
  }

  return (
    <div className="p-10 space-y-10 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-4xl font-black tracking-tighter text-white">COMMAND <span className="text-indigo-400">CENTER</span></h1>
        <p className="text-slate-400 mt-2 text-sm font-medium">Global overview of your active tasks and systemic health.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="glass-card rounded-[2rem] p-8 border-white/5 relative overflow-hidden group hover:border-indigo-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <ListTodo className="w-24 h-24 text-white" />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between gap-6">
             <div className="flex items-center gap-3 text-indigo-400">
                <Terminal className="w-5 h-5" />
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Total Units</h3>
             </div>
             <div>
                <span className="text-5xl font-black text-white">{stats.totalTasks}</span>
             </div>
          </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8 border-white/5 relative overflow-hidden group hover:border-rose-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <AlertTriangle className="w-24 h-24 text-rose-500" />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between gap-6">
             <div className="flex items-center gap-3 text-rose-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Critical / Overdue</h3>
             </div>
             <div>
                <span className="text-5xl font-black text-white">{stats.overdueTasks}</span>
             </div>
          </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8 border-white/5 relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <UserCircle2 className="w-24 h-24 text-emerald-500" />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between gap-6">
             <div className="flex items-center gap-3 text-emerald-400">
                <UserCircle2 className="w-5 h-5" />
                <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Assigned to You</h3>
             </div>
             <div>
                <span className="text-5xl font-black text-white">{stats.assignedTasks}</span>
             </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 pt-6 border-t border-white/5">
        <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Pipeline Status</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 flex items-center justify-between">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-slate-500/10 flex items-center justify-center">
                 <Clock className="w-4 h-4 text-slate-400" />
               </div>
               <span className="text-sm font-bold text-slate-300">Backlog (To Do)</span>
             </div>
             <span className="text-2xl font-black text-white">{stats.todoTasks}</span>
          </div>

          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-6 flex items-center justify-between shadow-[0_0_30px_-10px_rgba(99,102,241,0.2)]">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center">
                 <Activity className="w-4 h-4 text-indigo-400" />
               </div>
               <span className="text-sm font-bold text-indigo-300">Active (In Progress)</span>
             </div>
             <span className="text-2xl font-black text-white">{stats.inProgressTasks}</span>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 flex items-center justify-between shadow-[0_0_30px_-10px_rgba(16,185,129,0.2)]">
             <div className="flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center">
                 <ShieldCheck className="w-4 h-4 text-emerald-400" />
               </div>
               <span className="text-sm font-bold text-emerald-300">Validated (Done)</span>
             </div>
             <span className="text-2xl font-black text-white">{stats.doneTasks}</span>
          </div>
        </div>
      </div>
    </div>
  )
}