'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { updateTaskStatus } from '@/actions/task'
import { format } from 'date-fns'
import { Clock, CheckCircle2, RotateCcw, AlertTriangle, ArrowRight, UserCircle2, ShieldCheck, MessageSquare } from 'lucide-react'
import { TaskDetails } from './TaskDetails'

export function TaskCard({ 
  task, 
  projectId, 
  currentUserId,
  isAdmin
}: { 
  task: any, 
  projectId: string,
  currentUserId: string,
  isAdmin?: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [showDetails, setShowDetails] = useState(false)

  const handleStatusChange = async (newStatus: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    setLoading(true)
    await updateTaskStatus(task.id, newStatus, projectId)
    setLoading(false)
  }

  const priorityConfig = {
    low: { color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20', glow: 'shadow-[0_0_15px_-5px_rgba(52,211,153,0.3)]' },
    medium: { color: 'text-amber-400 bg-amber-400/10 border-amber-400/20', glow: 'shadow-[0_0_15px_-5px_rgba(251,191,36,0.3)]' },
    high: { color: 'text-rose-400 bg-rose-400/10 border-rose-400/20', glow: 'shadow-[0_0_15px_-5px_rgba(244,63,94,0.3)]' }
  }

  const isAssignee = task.assigned_to === currentUserId
  const isTaskCreator = task.created_by === currentUserId
  const isProjectAdmin = isAdmin 
  
  // Strict Role Logic:
  // - Only Assignee can progress work (TODO -> IN_PROGRESS -> DONE)
  // - Only Admin/Creator can finalize work (DONE -> APPROVED or REOPENED)
  const canProgress = isAssignee
  const canFinalize = isProjectAdmin || isTaskCreator

  return (
    <>
    <Card 
      onClick={() => setShowDetails(true)}
      className={`group relative border border-white/5 bg-white/[0.03] backdrop-blur-md transition-all duration-500 hover:bg-white/[0.06] hover:border-white/10 hover:-translate-y-1 cursor-pointer ${priorityConfig[task.priority as keyof typeof priorityConfig].glow}`}
    >
      <CardHeader className="p-5 pb-2">
        <div className="flex items-center justify-between mb-3">
          <Badge className={`${priorityConfig[task.priority as keyof typeof priorityConfig].color} border px-2 py-0.5 text-[10px] font-black tracking-widest uppercase rounded-full`}>
            {task.priority}
          </Badge>
          {task.due_date && (
            <span className="flex items-center text-[10px] font-bold text-slate-500">
              <Clock className="w-3 h-3 mr-1" />
              {format(new Date(task.due_date), 'MMM d')}
            </span>
          )}
        </div>
        <CardTitle className="text-sm font-bold text-white leading-snug group-hover:text-indigo-300 transition-colors">
          {task.title}
        </CardTitle>
      </CardHeader>
      
      <CardContent className="p-5 pt-0 space-y-4">
        {task.description && (
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed font-medium">
            {task.description}
          </p>
        )}
        
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-500/30">
                <UserCircle2 className="h-3.5 w-3.5 text-indigo-400" />
              </div>
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                {task.assigned_to === currentUserId ? 'Self' : (task.profiles?.full_name || (task.assigned_to ? 'Member' : 'Unassigned'))}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
               <MessageSquare className="w-3 h-3" />
               <span className="text-[10px] font-bold">LOGS</span>
            </div>
          </div>
          
          <div className="h-1.5 w-24 bg-white/5 rounded-full overflow-hidden">
             <div className={`h-full transition-all duration-1000 ${task.status === 'approved' ? 'w-full bg-emerald-500' : task.status === 'done' ? 'w-3/4 bg-amber-500' : task.status === 'in_progress' ? 'w-1/2 bg-indigo-500' : 'w-0'}`} />
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 bg-white/[0.02] flex gap-2 border-t border-white/5" onClick={(e) => e.stopPropagation()}>
        {(task.status === 'todo' || task.status === 'reopened') && (
          <Button 
            variant="default" 
            size="sm" 
            className="w-full text-[11px] font-black h-9 bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 rounded-xl transition-all active:scale-95" 
            disabled={loading || !canProgress} 
            onClick={(e) => handleStatusChange('in_progress', e)}
          >
            EXECUTE
            <ArrowRight className="w-3.5 h-3.5 ml-2" />
          </Button>
        )}
        
        {task.status === 'in_progress' && (
          <>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex-1 text-[11px] font-bold h-9 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl" 
              disabled={loading || !canProgress} 
              onClick={(e) => handleStatusChange('todo', e)}
            >
              HALT
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              className="flex-1 text-[11px] font-black h-9 bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20 rounded-xl transition-all active:scale-95" 
              disabled={loading || !canProgress} 
              onClick={(e) => handleStatusChange('done', e)}
            >
              REVIEW
              <Clock className="w-3.5 h-3.5 ml-2" />
            </Button>
          </>
        )}

        {task.status === 'done' && (
          <>
            <Button 
              variant="ghost" 
              size="sm" 
              className="flex-1 text-[11px] font-black h-9 text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl" 
              disabled={loading || !canFinalize} 
              onClick={(e) => handleStatusChange('reopened', e)}
            >
              <RotateCcw className="w-3.5 h-3.5 mr-2" />
              REOPEN
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              className="flex-1 text-[11px] font-black h-9 bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 rounded-xl transition-all active:scale-95" 
              disabled={loading || !canFinalize} 
              onClick={(e) => handleStatusChange('approved', e)}
            >
              APPROVE
              <CheckCircle2 className="w-3.5 h-3.5 ml-2" />
            </Button>
          </>
        )}

        {task.status === 'approved' && (
          <div className="w-full flex items-center justify-center py-2 gap-2 text-emerald-400 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Validated & Locked</span>
          </div>
        )}
      </CardFooter>
    </Card>

    {showDetails && (
      <TaskDetails 
        task={task} 
        projectId={projectId} 
        onClose={() => setShowDetails(false)} 
      />
    )}
    </>
  )
}
