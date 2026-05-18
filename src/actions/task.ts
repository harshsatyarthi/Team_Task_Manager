'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'

export async function getProjectTasks(projectId: string) {
  logger.debug(`Fetching tasks for project: ${projectId}`)
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('tasks')
    .select('*, profiles!assigned_to(full_name)')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })

  if (error) {
    logger.error(`Error fetching tasks for project ${projectId}: ${error.message}`)
    return []
  }

  return data
}

export async function createTask(formData: FormData) {
  logger.debug('Creating new task')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn('Unauthorized task creation attempt')
    return { error: 'Not authenticated' }
  }

  const projectId = formData.get('projectId') as string
  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const assignedTo = formData.get('assignedTo') as string
  const status = formData.get('status') as string || 'todo'
  const priority = formData.get('priority') as string || 'medium'
  const dueDate = formData.get('dueDate') as string
  const parentId = formData.get('parentId') as string
  
  if (!title || !projectId) {
    logger.warn('Missing required fields for task creation')
    return { error: 'Title and Project are required' }
  }

  const { error } = await supabase
    .from('tasks')
    .insert({
      title,
      description,
      status,
      priority,
      due_date: dueDate ? new Date(dueDate).toISOString() : null,
      project_id: projectId,
      created_by: user.id,
      assigned_to: assignedTo === 'unassigned' ? null : assignedTo,
      parent_id: parentId || null
    })

  if (error) {
    logger.error(`Error creating task: ${error.message}`)
    return { error: error.message }
  }

  logger.info(`Task created successfully: ${title}`)
  revalidatePath(`/projects/${projectId}`)
  revalidatePath('/dashboard')
  return { success: true }
}

export async function updateTaskStatus(taskId: string, status: string, projectId: string) {
  logger.debug(`Updating task status: ${taskId} -> ${status}`)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn('Unauthorized task status update attempt')
    return { error: 'Not authenticated' }
  }

  // Get old status first for logging
  const { data: oldTask } = await supabase
    .from('tasks')
    .select('status')
    .eq('id', taskId)
    .single()
  
  const { error } = await supabase
    .from('tasks')
    .update({ status })
    .eq('id', taskId)

  if (error) {
    logger.error(`Error updating task status ${taskId}: ${error.message}`)
    return { error: error.message }
  }

  // Log activity
  if (oldTask && oldTask.status !== status) {
    const { error: activityError } = await supabase.from('task_activity').insert({
      task_id: taskId,
      user_id: user.id,
      field: 'status',
      old_value: oldTask.status,
      new_value: status
    })
    
    if (activityError) {
      logger.error(`Failed to log activity for task ${taskId}: ${activityError.message}`)
    } else {
      logger.debug(`Activity logged for task ${taskId}`)
    }
  }

  logger.info(`Task ${taskId} status updated to ${status}`)
  revalidatePath(`/projects/${projectId}`)
  revalidatePath('/dashboard')
  revalidatePath('/tasks')
  return { success: true }
}

export async function getTaskActivity(taskId: string) {
  logger.debug(`Fetching activity for task: ${taskId}`)
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('task_activity')
    .select(`
      *,
      profiles!user_id(full_name)
    `)
    .eq('task_id', taskId)
    .order('created_at', { ascending: false })

  if (error) {
    logger.error(`Error fetching activity for task ${taskId}: ${error.message}`)
    return []
  }
  return data
}

export async function addComment(taskId: string, content: string, projectId: string) {
  logger.info(`Attempting to add comment to task ${taskId}`)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn(`Unauthorized comment attempt on task ${taskId}`)
    return { error: 'Not authenticated' }
  }
  
  if (!content.trim()) {
    logger.warn(`Empty comment attempt on task ${taskId}`)
    return { error: 'Comment cannot be empty' }
  }

  const { error } = await supabase
    .from('task_comments')
    .insert({
      task_id: taskId,
      user_id: user.id,
      content
    })

  if (error) {
    logger.error(`Error adding comment to task ${taskId}: ${error.message}`)
    return { error: error.message }
  }

  logger.info(`Comment added successfully to task ${taskId}`)
  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}

export async function getTaskComments(taskId: string) {
  logger.debug(`Fetching comments for task: ${taskId}`)
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('task_comments')
    .select(`
      *,
      profiles!user_id(full_name)
    `)
    .eq('task_id', taskId)
    .order('created_at', { ascending: true })

  if (error) {
    logger.error(`Error fetching comments for task ${taskId}: ${error.message}`)
    return []
  }
  return data
}

export async function getSubtasks(taskId: string) {
  logger.debug(`Fetching subtasks for task: ${taskId}`)
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      profiles!assigned_to(full_name)
    `)
    .eq('parent_id', taskId)
    .order('created_at', { ascending: true })

  if (error) {
    logger.error(`Error fetching subtasks for task ${taskId}: ${error.message}`)
    return []
  }
  return data
}