import { getProjectDetails, deleteProject } from '@/actions/project'
import { getProjectTasks } from '@/actions/task'
import { getProfiles } from '@/actions/member'
import { CreateTaskForm } from '@/components/forms/CreateTaskForm'
import { TaskCard } from '@/components/TaskCard'
import { InviteButton } from '@/components/InviteButton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Users, Info, Plus, ChevronRight, LayoutGrid, Terminal, ShieldCheck, Activity, Trash2, Settings } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const project = await getProjectDetails(resolvedParams.id)
  const allProfiles = await getProfiles()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!project || !user) {
    notFound()
  }

  const tasks = await getProjectTasks(resolvedParams.id)

  const todoTasks = tasks.filter((t: any) => t.status === 'todo' || t.status === 'reopened')
  const inProgressTasks = tasks.filter((t: any) => t.status === 'in_progress')
  const doneTasks = tasks.filter((t: any) => t.status === 'done')
  const approvedTasks = tasks.filter((t: any) => t.status === 'approved')

  const totalTasks = tasks.length
  const healthScore = totalTasks > 0 ? Math.round((approvedTasks.length / totalTasks) * 100) : 100

  const isOwner = project.created_by === user.id
  const currentUserMembership = project.memberships?.find((m: any) => m.user_id === user.id)
  const isAdmin = currentUserMembership?.role === 'admin' || isOwner

  return (
    <div className="flex-1 overflow-auto">
      {/* Immersive Header */}
      <header className="sticky top-0 z-20 glass border-b border-white/5 px-4 md:px-10 py-6">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">
              <Link href="/projects" className="hover:text-white transition-colors">Workspace</Link>
              <ChevronRight className="w-3 h-3 opacity-50" />
              <span className="text-white">Active Node</span>
            </div>
            <h1 className="text-4xl font-black text-white tracking-tighter flex items-center gap-3">
              {project.name}
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 text-[10px] py-0 px-2 h-5 font-black uppercase">Online</Badge>
            </h1>
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            {isOwner && (
              <form action={async () => {
                'use server'
                await deleteProject(resolvedParams.id)
              }}>
                <Button variant="ghost" className="text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl h-10 px-4 transition-all" type="submit">
                  <Trash2 className="w-4 h-4 mr-2" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Terminate Node</span>
                </Button>
              </form>
            )}
            <div className="hidden lg:flex flex-col items-end mr-4 border-r border-white/10 pr-6">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Health Score</span>
              <span className="text-xl font-black text-white">{healthScore}%</span>
            </div>
            <div className="flex -space-x-3">
              {project.memberships?.map((m: any, i: number) => {
                const profile = m.profiles || allProfiles.find((p: any) => p.id === m.user_id)
                const name = profile?.full_name || m.user_id
                return (
                  <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-800 to-slate-900 border-2 border-[#020617] flex items-center justify-center text-xs font-black text-indigo-400 shadow-xl shrink-0" title={name}>
                    {name[0].toUpperCase()}
                  </div>
                )
              })}
              <InviteButton projectId={resolvedParams.id} />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-[1600px] mx-auto p-4 md:p-10">
        <div className="grid gap-10 xl:grid-cols-4">
          <div className="xl:col-span-3 space-y-10">
            {/* System Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-card p-6 rounded-3xl flex flex-col gap-1 border-white/5 shadow-2xl">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Backlog</span>
                <span className="text-3xl font-black text-white">{todoTasks.length} <span className="text-sm font-medium text-slate-700">UNITS</span></span>
              </div>
              <div className="glass-card p-6 rounded-3xl flex flex-col gap-1 border-indigo-500/20 shadow-indigo-500/5 shadow-2xl">
                <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Active Processing</span>
                <span className="text-3xl font-black text-white">{inProgressTasks.length} <span className="text-sm font-medium text-slate-700">NODES</span></span>
              </div>
              <div className="glass-card p-6 rounded-3xl flex flex-col gap-1 border-emerald-500/20 shadow-emerald-500/5 shadow-2xl">
                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Successful Syncs</span>
                <span className="text-3xl font-black text-white">{doneTasks.length} <span className="text-sm font-medium text-slate-700">COMMITS</span></span>
              </div>
            </div>

            {/* Board Sections */}
            <div className="grid gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 items-start">
              {/* Column: To Do / Reopened */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 px-2">
                   <Terminal className="w-4 h-4 text-slate-500" />
                   <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Backlog</h3>
                </div>
                <div className="space-y-4 min-h-[100px] md:min-h-[400px]">
                  {todoTasks.map((task: any) => (
                    <TaskCard key={task.id} task={task} projectId={resolvedParams.id} currentUserId={user.id} isAdmin={isAdmin} />
                  ))}
                  {todoTasks.length === 0 && (
                    <div className="p-8 rounded-[2rem] bg-white/[0.01] border border-white/5 border-dashed flex flex-col items-center justify-center text-slate-700">
                      <LayoutGrid className="w-8 h-8 mb-3 opacity-10" />
                      <span className="text-[10px] font-black tracking-widest opacity-40">EMPTY</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Column: In Progress */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 px-2 text-indigo-400">
                   <Activity className="w-4 h-4" />
                   <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Active</h3>
                </div>
                <div className="space-y-4 min-h-[100px] md:min-h-[400px]">
                  {inProgressTasks.map((task: any) => (
                    <TaskCard key={task.id} task={task} projectId={resolvedParams.id} currentUserId={user.id} isAdmin={isAdmin} />
                  ))}
                  {inProgressTasks.length === 0 && (
                    <div className="p-8 rounded-[2rem] bg-indigo-500/5 border border-indigo-500/10 border-dashed flex flex-col items-center justify-center text-indigo-500/20">
                      <LayoutGrid className="w-8 h-8 mb-3 opacity-10" />
                      <span className="text-[10px] font-black tracking-widest">IDLE</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Column: Done */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 px-2 text-amber-400">
                   <ShieldCheck className="w-4 h-4" />
                   <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Review</h3>
                </div>
                <div className="space-y-4 min-h-[100px] md:min-h-[400px]">
                  {doneTasks.map((task: any) => (
                    <TaskCard key={task.id} task={task} projectId={resolvedParams.id} currentUserId={user.id} isAdmin={isAdmin} />
                  ))}
                   {doneTasks.length === 0 && (
                    <div className="p-8 rounded-[2rem] bg-amber-500/5 border border-amber-500/10 border-dashed flex flex-col items-center justify-center text-amber-500/20">
                      <LayoutGrid className="w-8 h-8 mb-3 opacity-10" />
                      <span className="text-[10px] font-black tracking-widest">NULL</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Column: Approved */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 px-2 text-emerald-400">
                   <ShieldCheck className="w-4 h-4" />
                   <h3 className="text-[11px] font-black uppercase tracking-[0.2em]">Validated</h3>
                </div>
                <div className="space-y-4 min-h-[100px] md:min-h-[400px]">
                  {approvedTasks.map((task: any) => (
                    <TaskCard key={task.id} task={task} projectId={resolvedParams.id} currentUserId={user.id} isAdmin={isAdmin} />
                  ))}
                   {approvedTasks.length === 0 && (
                    <div className="p-8 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10 border-dashed flex flex-col items-center justify-center text-emerald-500/20">
                      <LayoutGrid className="w-8 h-8 mb-3 opacity-10" />
                      <span className="text-[10px] font-black tracking-widest">NONE</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Side Control Panel */}
          <div className="space-y-8">
            <div className="glass-card p-6 md:p-8 rounded-[2.5rem] space-y-8 border-indigo-500/30 shadow-indigo-500/5">
               <div className="space-y-2">
                  <h3 className="text-2xl font-black text-white tracking-tighter">System Input</h3>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Inject new task units</p>
               </div>
               <CreateTaskForm projectId={resolvedParams.id} members={allProfiles} tasks={tasks} />
            </div>

            <div className="glass-card p-6 md:p-8 rounded-[2.5rem] space-y-6 border-white/5">
               <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h3 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-500" />
                    Nodes
                  </h3>
                  <span className="text-[10px] font-black text-slate-600">{project.memberships?.length || 0} TOTAL</span>
               </div>
               <div className="space-y-3">
                  {project.memberships?.map((member: any) => {
                    const profile = member.profiles || allProfiles.find((p: any) => p.id === member.user_id)
                    const displayName = member.user_id === user.id ? 'ROOT OPERATOR' : profile?.full_name || 'EXTERNAL NODE'
                    const email = profile?.email || 'private@system.local'
                    
                    return (
                      <div key={member.user_id} className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.05] hover:border-indigo-500/20 transition-all duration-300">
                        <div className="flex items-center gap-3 overflow-hidden">
                          <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-[10px] font-black text-indigo-400 border border-indigo-500/20 shrink-0">
                            {displayName[0]}
                          </div>
                          <div className="flex flex-col min-w-0">
                             <span className="text-[10px] font-black text-white leading-none mb-1 uppercase tracking-tight truncate">
                               {displayName}
                             </span>
                             <span className="text-[8px] text-slate-600 font-bold tracking-tighter truncate">{email}</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}