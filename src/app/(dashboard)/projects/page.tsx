import { getProjects } from '@/actions/project'
import { CreateProjectForm } from '@/components/forms/CreateProjectForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { FolderKanban, Network, LayoutGrid, Terminal } from 'lucide-react'

export default async function ProjectsPage() {
  const projects = await getProjects()

  return (
    <div className="p-10 space-y-10 max-w-[1400px] mx-auto">
      <div>
        <h1 className="text-4xl font-black tracking-tighter text-white flex items-center gap-3">
           <Network className="w-8 h-8 text-indigo-500" />
           WORKSPACE <span className="text-indigo-400">NODES</span>
        </h1>
        <p className="text-slate-400 mt-2 text-sm font-medium">Manage and access your active project matrices.</p>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Active Matrices</h2>
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 bg-white/[0.02] border-2 border-dashed border-white/10 rounded-[2rem] text-slate-500">
              <LayoutGrid className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-xs font-bold uppercase tracking-widest">No active nodes detected.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {projects.map((project: any) => (
                <Link href={`/projects/${project.id}`} key={project.id} className="block group">
                  <div className="glass-card p-6 rounded-[2rem] border-white/5 group-hover:border-indigo-500/50 group-hover:-translate-y-1 transition-all duration-300">
                    <div className="flex justify-between items-start mb-4">
                       <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 group-hover:bg-indigo-600 transition-colors">
                          <FolderKanban className="w-5 h-5 text-indigo-400 group-hover:text-white transition-colors" />
                       </div>
                       <span className="text-[9px] font-black uppercase tracking-widest bg-white/5 text-slate-400 px-2 py-1 rounded-full">
                          ROLE: {project.memberships?.[0]?.role}
                       </span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-300 transition-colors line-clamp-1">{project.name}</h3>
                    {project.description && (
                      <p className="text-xs text-slate-400 font-medium line-clamp-2">{project.description}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="glass-card rounded-[2rem] overflow-hidden border-indigo-500/30 shadow-[0_0_40px_-10px_rgba(99,102,241,0.15)] sticky top-10">
             <div className="bg-indigo-600 p-6 flex items-center gap-3">
               <Terminal className="w-5 h-5 text-white/70" />
               <h2 className="text-sm font-black text-white uppercase tracking-widest">Initialize Node</h2>
             </div>
            <div className="p-8">
              <CreateProjectForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}