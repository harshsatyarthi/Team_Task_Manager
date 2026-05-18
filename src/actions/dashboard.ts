'use server'

import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function getDashboardStats() {
  logger.debug('Fetching dashboard stats')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn('Unauthenticated attempt to fetch dashboard stats')
    throw new Error('Not authenticated')
  }

  // Get total tasks in user's projects
  const { data: tasks, error: tasksError } = await supabase
    .from('tasks')
    .select('*, projects!inner(id)')

  if (tasksError) {
    logger.error(`Error fetching tasks for stats: ${tasksError.message}`)
    return null
  }

  const totalTasks = tasks.length
  const todoTasks = tasks.filter(t => t.status === 'todo').length
  const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length
  const doneTasks = tasks.filter(t => t.status === 'done').length

  const overdueTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'done') return false
    return new Date(t.due_date) < new Date()
  }).length

  const assignedTasks = tasks.filter(t => t.assigned_to === user.id).length

  logger.debug(`Dashboard stats fetched: ${totalTasks} total tasks`)

  return {
    totalTasks,
    todoTasks,
    inProgressTasks,
    doneTasks,
    overdueTasks,
    assignedTasks
  }
}