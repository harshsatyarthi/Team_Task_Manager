'use client'

import { useState } from 'react'
import { signup } from '@/actions/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { ShieldCheck, ArrowRight } from 'lucide-react'

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    const result = await signup(formData)
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center mesh-gradient p-4 selection:bg-emerald-500/30">
      {/* Background Orbs */}
      <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-emerald-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-teal-600/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md glass-card rounded-[2rem] p-8 md:p-10 relative z-10 border-emerald-500/20">
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-lg shadow-emerald-500/30 mb-6">
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-white mb-2">Request Access</h1>
          <p className="text-sm font-medium text-slate-400">Generate credentials for the command center.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-black uppercase tracking-widest text-emerald-400">Primary Email</Label>
            <Input 
              id="email" 
              name="email" 
              type="email" 
              required 
              placeholder="operator@system.com" 
              className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-emerald-500 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-black uppercase tracking-widest text-emerald-400">Secure Passkey</Label>
            <Input 
              id="password" 
              name="password" 
              type="password" 
              required 
              minLength={6}
              placeholder="••••••••" 
              className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-emerald-500 rounded-xl"
            />
            <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest text-right">MIN 6 CHARS</p>
          </div>
          
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
               <p className="text-xs font-bold text-rose-400 text-center">{error}</p>
            </div>
          )}
          
          <Button 
            type="submit" 
            className="w-full h-12 text-sm font-black tracking-widest bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-600/20 rounded-xl transition-all active:scale-95 group" 
            disabled={isLoading}
          >
            {isLoading ? 'GENERATING...' : 'ESTABLISH IDENTITY'}
            {!isLoading && <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />}
          </Button>
        </form>

        <div className="mt-8 text-center text-xs font-bold text-slate-500">
          KNOWN OPERATOR?{' '}
          <Link href="/login" className="text-emerald-400 hover:text-emerald-300 hover:underline transition-colors uppercase tracking-widest ml-1">
            Initialize Session
          </Link>
        </div>
      </div>
    </div>
  )
}