'use client'

import { useState } from 'react'
import { createProject } from '@/actions/project'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PlusCircle } from 'lucide-react'
import { toast } from 'sonner'

export function CreateProjectForm() {
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    try {
      const result = await createProject(formData)

      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success('Node deployed successfully')
        ;(e.target as HTMLFormElement).reset()
      }
    } catch (err) {
      console.error('Failed to deploy node:', err)
      toast.error('System failure during deployment')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name" className="text-xs font-black uppercase tracking-widest text-indigo-400">Node Designation</Label>
        <Input 
          id="name" 
          name="name" 
          required 
          placeholder="e.g. Alpha Sector" 
          className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500 rounded-xl"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description" className="text-xs font-black uppercase tracking-widest text-indigo-400">Parameters</Label>
        <Input 
          id="description" 
          name="description" 
          placeholder="Primary objective..." 
          className="h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500 rounded-xl"
        />
      </div>
      <Button 
        type="submit" 
        disabled={loading} 
        className="w-full h-12 text-sm font-black tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-500/20 rounded-xl transition-all active:scale-95 group mt-4"
      >
        <PlusCircle className="w-4 h-4 mr-2" />
        {loading ? 'INITIALIZING...' : 'DEPLOY NODE'}
      </Button>
    </form>
  )
}