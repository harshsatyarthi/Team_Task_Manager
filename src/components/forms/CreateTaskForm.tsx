'use client'

import { useState } from 'react'
import { createTask } from '@/actions/task'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PlusCircle } from 'lucide-react'
import { toast } from 'sonner'

export function CreateTaskForm({ 
  projectId, 
  members,
  tasks = []
}: { 
  projectId: string, 
  members: any[],
  tasks?: any[]
}) {
  const [loading, setLoading] = useState(false)
  const [priority, setPriority] = useState('medium')
  const [assignedTo, setAssignedTo] = useState('unassigned')
  const [parentId, setParentId] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    formData.append('projectId', projectId)
    formData.append('priority', priority)
    
    if (assignedTo !== 'unassigned') {
      formData.append('assignedTo', assignedTo)
    }

    if (parentId ) {
      formData.append('parentId', parentId)
    }

    try {
      const result = await createTask(formData)

      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Unit injected successfully')
        ;(e.target as HTMLFormElement).reset()
        setPriority('medium')
        setAssignedTo('unassigned')
        setParentId(null)
      }
    } catch (err) {
      console.error('Failed to create task:', err)
      toast.error('System failure during injection')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="title" className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Unit Designation</Label>
        <Input id="title" name="title" required placeholder="Deploy module..." className="h-10 bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500 rounded-lg text-xs" />
      </div>
      
      <div className="space-y-1.5">
        <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Parameters</Label>
        <Textarea id="description" name="description" placeholder="Operational details..." className="resize-none bg-white/5 border-white/10 text-white placeholder:text-slate-600 focus-visible:ring-indigo-500 rounded-lg text-xs min-h-[80px]" rows={3} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="parentId" className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Parent Component (Optional)</Label>
        <Select
  value={parentId}
  onValueChange={(value) => setParentId(value)}
>
          <SelectTrigger className="h-10 bg-white/5 border-white/10 text-white focus:ring-indigo-500 rounded-lg text-xs">
            <SelectValue placeholder="No Parent (Top Level)" />
          </SelectTrigger>
          <SelectContent className="bg-slate-900 border-white/10 text-white">
            <SelectItem value="none" className="text-slate-400">None</SelectItem>
            {tasks.filter(t => !t.parent_id).map((t) => (
              <SelectItem key={t.id} value={t.id} className="focus:bg-indigo-500/20 focus:text-white">
                {t.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="assignedTo" className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Operator</Label>
          <Select
  value={assignedTo}
  onValueChange={(value) => setAssignedTo(value ?? 'unassigned')}
>
            <SelectTrigger className="h-10 bg-white/5 border-white/10 text-white focus:ring-indigo-500 rounded-lg text-xs">
              <SelectValue placeholder="Assign..." />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10 text-white">
              <SelectItem value="unassigned" className="text-slate-400">Unassigned</SelectItem>
              {members.map((m) => (
                <SelectItem key={m.id} value={m.id} className="focus:bg-indigo-500/20 focus:text-white">
                  {m.full_name || m.email || m.id.split('-')[0]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="priority" className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Threat Level</Label>
          <Select
  value={priority}
  onValueChange={(value) => setPriority(value ?? 'medium')}
>
            <SelectTrigger className="h-10 bg-white/5 border-white/10 text-white focus:ring-indigo-500 rounded-lg text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-white/10 text-white">
              <SelectItem value="low" className="focus:bg-emerald-500/20 focus:text-emerald-400 text-emerald-400">Low</SelectItem>
              <SelectItem value="medium" className="focus:bg-amber-500/20 focus:text-amber-400 text-amber-400">Medium</SelectItem>
              <SelectItem value="high" className="focus:bg-rose-500/20 focus:text-rose-400 text-rose-400">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="space-y-1.5">
        <Label htmlFor="dueDate" className="text-[10px] font-black uppercase tracking-widest text-indigo-400">Deadline</Label>
        <Input id="dueDate" name="dueDate" type="date" className="h-10 bg-white/5 border-white/10 text-white focus-visible:ring-indigo-500 rounded-lg text-xs [color-scheme:dark]" />
      </div>
      
      <Button type="submit" disabled={loading} className="w-full h-10 mt-2 text-xs font-black tracking-widest bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 rounded-lg transition-all active:scale-95">
        <PlusCircle className="w-4 h-4 mr-2" />
        {loading ? 'INJECTING...' : 'INJECT UNIT'}
      </Button>
    </form>
  )
}
