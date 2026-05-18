'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LayoutDashboard, FolderKanban, CheckSquare, LogOut, Zap, BarChart3, Menu, X } from 'lucide-react'
import { logout } from '@/actions/auth'
import { Button } from '@/components/ui/button'

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      {/* Mobile Menu Trigger */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-6 left-6 z-50 p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-600/20 text-white"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-40 flex h-screen w-20 lg:w-24 flex-col glass border-r border-white/5 transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex h-20 items-center justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/20">
            <Zap className="h-6 w-6 text-white" />
          </div>
        </div>
        
        <div className="flex-1 overflow-auto py-6 flex flex-col items-center space-y-8">
          <nav className="space-y-4">
            <Link
              href="/dashboard"
              title="Overview"
              onClick={() => setIsOpen(false)}
              className="group flex flex-col items-center gap-1 rounded-xl p-2 text-slate-400 transition-all hover:bg-white/5 hover:text-white"
            >
              <LayoutDashboard className="h-6 w-6 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              <span className="text-[8px] font-black uppercase tracking-tighter">Dash</span>
            </Link>
            <Link
              href="/projects"
              title="Projects"
              onClick={() => setIsOpen(false)}
              className="group flex flex-col items-center gap-1 rounded-xl p-2 text-slate-400 transition-all hover:bg-white/5 hover:text-white"
            >
              <FolderKanban className="h-6 w-6 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              <span className="text-[8px] font-black uppercase tracking-tighter">Nodes</span>
            </Link>
            <Link
              href="/tasks"
              title="My Space"
              onClick={() => setIsOpen(false)}
              className="group flex flex-col items-center gap-1 rounded-xl p-2 text-slate-400 transition-all hover:bg-white/5 hover:text-white"
            >
              <CheckSquare className="h-6 w-6 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              <span className="text-[8px] font-black uppercase tracking-tighter">Units</span>
            </Link>
          </nav>

          <div className="h-px w-8 bg-white/5" />

          <nav className="space-y-4">
            <div className="group flex flex-col items-center gap-1 rounded-xl p-2 text-slate-700 cursor-not-allowed" title="Insights (PRO)">
              <BarChart3 className="h-6 w-6" />
              <span className="text-[8px] font-black uppercase tracking-tighter">Data</span>
            </div>
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 mt-auto flex flex-col items-center pb-8">
          <form action={logout} className="w-full flex justify-center">
            <Button 
              variant="secondary" 
              size="icon" 
              className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all shadow-lg" 
              type="submit" 
              title="Sign Out"
            >
              <LogOut className="h-6 w-6" />
            </Button>
          </form>
        </div>
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  )
}