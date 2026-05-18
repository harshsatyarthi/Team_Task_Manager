'use client'

import { useState, useEffect } from 'react'
import { getTaskComments, addComment, getTaskActivity, getSubtasks } from '@/actions/task'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { format } from 'date-fns'
import { MessageSquare, Activity, User, Send, Clock, X, Layers, CheckCircle2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

export function TaskDetails({ 
  task, 
  projectId, 
  onClose 
}: { 
  task: any, 
  projectId: string,
  onClose: () => void 
}) {
  const [comments, setComments] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [subtasks, setSubtasks] = useState<any[]>([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'comments' | 'activity' | 'subtasks'>('comments')

  useEffect(() => {
    async function fetchData() {
      const [commentsData, activityData, subtasksData] = await Promise.all([
        getTaskComments(task.id),
        getTaskActivity(task.id),
        getSubtasks(task.id)
      ])
      setComments(commentsData)
      setActivities(activityData)
      setSubtasks(subtasksData)
    }
    fetchData()

    // Realtime subscription
    const supabase = createClient()
    
    const channel = supabase
      .channel(`task:${task.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'task_comments',
          filter: `task_id=eq.${task.id}`
        },
        async (payload) => {
          // Fetch the full comment with profile data
          const updatedComments = await getTaskComments(task.id)
          setComments(updatedComments)
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'task_activity',
          filter: `task_id=eq.${task.id}`
        },
        async (payload) => {
          const updatedActivity = await getTaskActivity(task.id)
          setActivities(updatedActivity)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [task.id])

  async function handleAddComment(e: React.MouseEvent | React.KeyboardEvent) {
    if (e) e.stopPropagation()
    if (!newComment.trim() || loading) return
    
    setLoading(true)
    try {
      const result = await addComment(task.id, newComment, projectId)
      if (result.success) {
        setNewComment('')
        toast.success('Transmission sent')
        // We don't need to manually fetch comments here anymore as realtime will handle it
        // but it doesn't hurt to keep it for immediate UI response if needed.
        // However, the realtime filter should pick it up.
      } else if (result.error) {
        toast.error(result.error)
      }
    } catch (err) {
      console.error('Failed to send transmission:', err)
      toast.error('System failure: Could not send transmission')
    } finally {
      setLoading(false)
    }
  }

  const statusColors = {
    todo: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
    in_progress: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    done: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    approved: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    reopened: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}>
      <div 
        className="bg-[#020617] border border-white/10 w-full max-w-2xl max-h-[90vh] rounded-[2rem] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-8 border-b border-white/5 flex items-start justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-black text-white tracking-tight">{task.title}</h2>
            <div className="flex items-center gap-3">
               <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">ID: {task.id.split('-')[0]}</p>
               <Badge className={`${statusColors[task.status as keyof typeof statusColors]} text-[9px] font-black tracking-widest uppercase`}>{task.status}</Badge>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} className="text-slate-500 hover:text-white rounded-full">
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content Tabs */}
        <div className="flex-1 overflow-auto p-8 space-y-8">
          {task.description && (
            <div className="space-y-2">
              <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Description</h3>
              <p className="text-sm text-slate-300 leading-relaxed">{task.description}</p>
            </div>
          )}

          <div className="space-y-6">
            <div className="flex gap-4 border-b border-white/5">
              <button 
                onClick={() => setActiveTab('comments')}
                className={`pb-4 text-[11px] font-black uppercase tracking-widest transition-colors ${activeTab === 'comments' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Comments ({comments.length})
              </button>
              <button 
                onClick={() => setActiveTab('subtasks')}
                className={`pb-4 text-[11px] font-black uppercase tracking-widest transition-colors ${activeTab === 'subtasks' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Subtasks ({subtasks.length})
              </button>
              <button 
                onClick={() => setActiveTab('activity')}
                className={`pb-4 text-[11px] font-black uppercase tracking-widest transition-colors ${activeTab === 'activity' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
              >
                Activity Log
              </button>
            </div>

            {activeTab === 'comments' && (
              <div className="space-y-6">
                <div className="space-y-4 max-h-[300px] overflow-auto pr-2 custom-scrollbar">
                  {comments.length === 0 && (
                    <div className="text-center py-10 text-slate-600 space-y-2">
                      <MessageSquare className="w-8 h-8 mx-auto opacity-20" />
                      <p className="text-[10px] font-bold uppercase tracking-widest">No transmissions yet</p>
                    </div>
                  )}
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-[10px] font-black text-indigo-400 border border-indigo-500/20 shrink-0">
                        {comment.profiles?.full_name?.[0] || 'U'}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-white uppercase">{comment.profiles?.full_name}</span>
                          <span className="text-[9px] text-slate-600 font-bold">{format(new Date(comment.created_at), 'MMM d, h:mm a')}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3 pt-4 border-t border-white/5">
                  <Textarea 
                    placeholder="Type your message..." 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleAddComment(e as any)
                      }
                    }}
                    className="bg-white/5 border-white/10 text-white placeholder:text-slate-600 text-xs rounded-xl min-h-[80px] resize-none focus-visible:ring-indigo-500"
                  />
                  <div className="flex justify-end">
                    <Button 
                      type="button"
                      onClick={handleAddComment} 
                      disabled={loading || !newComment.trim()}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black uppercase tracking-widest h-8 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-3 h-3 mr-2" />
                      {loading ? 'Sending...' : 'Send Transmission'}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'subtasks' && (
              <div className="space-y-4 max-h-[450px] overflow-auto pr-2 custom-scrollbar">
                {subtasks.length === 0 && (
                  <div className="text-center py-10 text-slate-600 space-y-2">
                    <Layers className="w-8 h-8 mx-auto opacity-20" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">No sub-units found</p>
                  </div>
                )}
                {subtasks.map((sub) => (
                  <div key={sub.id} className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                    <div className="flex items-center gap-3">
                       <CheckCircle2 className={`w-4 h-4 ${sub.status === 'approved' ? 'text-emerald-500' : 'text-slate-700'}`} />
                       <div className="flex flex-col">
                          <span className="text-xs font-bold text-white tracking-tight">{sub.title}</span>
                          <span className="text-[9px] text-slate-500 font-black uppercase tracking-widest">{sub.profiles?.full_name || 'Unassigned'}</span>
                       </div>
                    </div>
                    <Badge className={`${statusColors[sub.status as keyof typeof statusColors]} text-[8px] font-black tracking-widest uppercase`}>{sub.status}</Badge>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="space-y-6 max-h-[450px] overflow-auto pr-2 custom-scrollbar">
                {activities.length === 0 && (
                  <div className="text-center py-10 text-slate-600 space-y-2">
                    <Activity className="w-8 h-8 mx-auto opacity-20" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">No activity recorded</p>
                  </div>
                )}
                {activities.map((log) => (
                  <div key={log.id} className="flex gap-4 items-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 text-[10px] font-bold">
                        <span className="text-white uppercase">{log.profiles?.full_name}</span>
                        <span className="text-slate-500">updated</span>
                        <span className="text-indigo-400 uppercase tracking-tighter">{log.field}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[9px] text-slate-600 line-through truncate max-w-[100px]">{log.old_value}</span>
                        <Activity className="w-2 h-2 text-slate-700" />
                        <span className="text-[9px] text-indigo-300 font-black">{log.new_value}</span>
                        <span className="text-[8px] text-slate-700 ml-2 font-black uppercase">{format(new Date(log.created_at), 'MMM d, h:mm a')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
