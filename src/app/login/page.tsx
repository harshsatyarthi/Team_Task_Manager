'use client'

import { useState } from 'react'
import { login } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { Zap, ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    const result = await login(formData)
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center mesh-gradient p-4 selection:bg-indigo-500/30">
      {/* Background Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-violet-600/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass-card rounded-[2rem] p-8 md:p-10 relative z-10 border-indigo-500/20">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-lg shadow-indigo-500/30 mb-6">
            <Zap className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Welcome Back</h1>
          <p className="text-sm font-medium text-slate-400">Initialize secure session to access the core.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-indigo-400">Authentication ID</Label>
            <Input 
              id="email" 
              name="email" 
              type="email" 
              required 
              placeholder="admin@system.com" 
              className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-indigo-400">Access Key</Label>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              required 
              placeholder="••••••••" 
              className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500 rounded-xl"
            />
          </div>
          
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
               <p className="text-xs font-bold text-rose-400 text-center">{error}</p>
            </div>
          )}
          
          <Button 
            type="submit" 
            className="w-full h-12 text-sm font-black tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-500/20 rounded-xl transition-all active:scale-95 group" 
            disabled={isLoading}
          >
            {isLoading ? 'AUTHENTICATING...' : 'INITIALIZE SESSION'}
            {!isLoading && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
          </Button>
        </form>

        <div className="mt-8 text-center text-xs font-bold text-slate-500">
          UNAUTHORIZED?{' '}
          <Link href="/signup" className="text-indigo-400 hover:text-indigo-300 hover:underline transition-colors uppercase tracking-widest ml-1">
            Request Access
          </Link>
        </div>
      </div>
    </div>
  )
}