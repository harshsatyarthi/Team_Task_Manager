import Link from 'next/link'
import { Zap, ArrowRight, Shield, Globe, Cpu } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen mesh-gradient selection:bg-indigo-500/30 overflow-hidden relative">
      {/* Animated Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-600/20 rounded-full blur-[100px] animate-pulse" />

      {/* Nav */}
      <nav className="relative z-20 flex items-center justify-between px-10 py-8 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/20">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-black tracking-tighter text-white uppercase">Task<span className="text-indigo-500">Flow</span></span>
        </div>
        <div className="flex items-center gap-8">
           <Link href="/login" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors">Sign In</Link>
           <Link href="/signup" className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black px-6 py-3 rounded-xl shadow-xl shadow-indigo-500/20 transition-all active:scale-95 uppercase tracking-widest">
              Get Access
           </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-10 pt-20 pb-32 flex flex-col items-center text-center">
         <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-md">
            <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/20 text-[10px] font-black tracking-widest">v2.0 ACTIVE</Badge>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Next-Gen Project Orchestration</span>
         </div>
         
         <h1 className="text-6xl md:text-8xl font-black text-white tracking-tighter leading-[0.9] mb-8">
            QUANTUM <br />
            <span className="text-gradient">EFFICIENCY</span>
         </h1>
         
         <p className="text-lg md:text-xl text-slate-400 font-medium max-w-2xl leading-relaxed mb-12">
            The operational command center for high-velocity teams. Orchestrate nodes, track task vectors, and optimize system health in a unified futuristic matrix.
         </p>

         <div className="flex flex-col md:flex-row items-center gap-6">
            <Link href="/signup" className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-black px-10 py-5 rounded-[1.5rem] shadow-2xl shadow-indigo-500/40 transition-all active:scale-95 uppercase tracking-widest flex items-center justify-center gap-3">
               Initialize Core
               <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/login" className="w-full md:w-auto bg-white/5 hover:bg-white/10 text-white border border-white/10 text-sm font-black px-10 py-5 rounded-[1.5rem] backdrop-blur-md transition-all uppercase tracking-widest">
               Access Console
            </Link>
         </div>

         {/* Feature Grid */}
         <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-32 w-full">
            <div className="glass-card p-10 rounded-[2.5rem] text-left space-y-6 border-white/5 hover:border-indigo-500/30 transition-colors">
               <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                  <Shield className="w-6 h-6 text-indigo-400" />
               </div>
               <h3 className="text-xl font-black text-white tracking-tight">SECURE PROTOCOLS</h3>
               <p className="text-sm text-slate-500 font-medium leading-relaxed">Enterprise-grade RLS protection and secure session management via Supabase Identity Core.</p>
            </div>
            <div className="glass-card p-10 rounded-[2.5rem] text-left space-y-6 border-white/5 hover:border-violet-500/30 transition-colors">
               <div className="w-12 h-12 rounded-2xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
                  <Globe className="w-6 h-6 text-violet-400" />
               </div>
               <h3 className="text-xl font-black text-white tracking-tight">NODE COLLABORATION</h3>
               <p className="text-sm text-slate-500 font-medium leading-relaxed">Invite external operators to your workspace and delegate tasks across the project matrix.</p>
            </div>
            <div className="glass-card p-10 rounded-[2.5rem] text-left space-y-6 border-white/5 hover:border-emerald-500/30 transition-colors">
               <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                  <Cpu className="w-6 h-6 text-emerald-400" />
               </div>
               <h3 className="text-xl font-black text-white tracking-tight">ACTIVE TELEMETRY</h3>
               <p className="text-sm text-slate-500 font-medium leading-relaxed">Real-time health scores and status tracking provides absolute visibility into operational progress.</p>
            </div>
         </div>
      </main>
      
      {/* Footer Decoration */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <footer className="py-10 text-center relative z-10">
         <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em]">OPERATIONAL SYSTEM © 2026 TASKFLOW CORE</p>
      </footer>
    </div>
  )
}

function Badge({ children, variant, className }: any) {
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${className}`}>
      {children}
    </span>
  )
}
