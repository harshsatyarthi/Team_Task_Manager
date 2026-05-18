'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { logger } from '@/lib/logger'

export async function getProjects() {
  logger.debug('Fetching all projects for user')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn('Unauthenticated attempt to fetch projects')
    return []
  }

  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      memberships!inner(role)
    `)
    .eq('memberships.user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    logger.error(`Error fetching projects: ${error.message}`)
    return []
  }
  return data
}

export async function createProject(formData: FormData) {
  logger.info('Attempting to create a new project')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn('Unauthenticated attempt to create project')
    return { error: 'Not authenticated' }
  }

  const name = formData.get('name') as string
  const description = formData.get('description') as string

  const { data: project, error: projectError } = await supabase
    .from('projects')
    .insert({ name, description, created_by: user.id })
    .select()
    .single()

  if (projectError) {
    logger.error(`Error creating project: ${projectError.message}`)
    return { error: projectError.message }
  }

  logger.info(`Project created successfully: ${name}`)
  revalidatePath('/projects')
  return { success: true, data: project }
}

export async function getProjectDetails(projectId: string) {
  logger.debug(`Fetching details for project: ${projectId}`)
  const supabase = await createClient()
  
  // Try to fetch with profiles join first
  const { data: project, error } = await supabase
    .from('projects')
    .select(`
      *,
      memberships(
        user_id, 
        role, 
        profiles!user_id(full_name, email)
      )
    `)
    .eq('id', projectId)
    .single()

  if (error) {
    logger.warn(`Complex fetch failed for project ${projectId}, trying simple fetch: ${error.message}`)
    // Fallback to simple fetch if profiles table or join fails
    const { data: simpleProject, error: simpleError } = await supabase
      .from('projects')
      .select('*, memberships(user_id, role)')
      .eq('id', projectId)
      .single()
    
    if (simpleError) {
      logger.error(`Simple fetch also failed for project ${projectId}: ${simpleError.message}`)
      return null
    }
    return simpleProject
  }

  return project
}

export async function deleteProject(projectId: string) {
  logger.info(`Attempting to delete project: ${projectId}`)
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    logger.warn('Unauthenticated attempt to delete project')
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId)
    .eq('created_by', user.id) // Only creator can delete

  if (error) {
    logger.error(`Error deleting project ${projectId}: ${error.message}`)
    return { error: error.message }
  }

  logger.info(`Project deleted successfully: ${projectId}`)
  revalidatePath('/projects')
  redirect('/projects')
}
