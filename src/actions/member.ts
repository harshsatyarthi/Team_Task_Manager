'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'

export async function inviteMember(projectId: string, email: string, role: 'admin' | 'member') {
  logger.info(`Inviting member ${email} to project ${projectId} as ${role}`)
  
  // First, find the user by email (we might need a postgres function to search by email or use RPC if users table isn't fully exposed, but since it's auth.users, Supabase doesn't let us query auth.users from client by default unless we use service_role. Wait, we can't query auth.users directly. We should create a public profiles table or use an edge function. For now, since it's a test, let's assume we can only invite if they exist in a custom users view, or we just insert by email if possible. Wait, we can't insert into memberships by email, it needs user_id.
  // Actually, Supabase doesn't allow querying `auth.users` via the standard data API. 
  // Workaround: In this assignment, we will use a service role key for this action OR just require user_id instead of email. The user requested to invite by email. I will create an RPC function or just fetch via a dedicated secure method. Let's use the standard service_role for this specific server action.
  
  // const supabaseAdmin = createClient() // we should pass service role here but we don't have it in env yet. 
  
  logger.warn('Inviting members by email is currently not fully implemented due to security constraints on auth.users')
  return { error: 'Inviting members by email requires a public profiles table or admin API which is out of scope without service role key.' }
}

export async function removeMember(projectId: string, userId: string) {
  logger.info(`Removing member ${userId} from project ${projectId}`)
  const supabase = await createClient()
  const { error } = await supabase
    .from('memberships')
    .delete()
    .eq('project_id', projectId)
    .eq('user_id', userId)

  if (error) {
    logger.error(`Error removing member ${userId}: ${error.message}`)
    return { error: error.message }
  }

  logger.info(`Member ${userId} removed successfully from project ${projectId}`)
  revalidatePath(`/projects/${projectId}`)
  return { success: true }
}

export async function getProfiles() {
  logger.debug('Fetching all profiles')
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('full_name')

  if (error) {
    logger.error(`Error fetching profiles: ${error.message}`)
    return []
  }
  return data
}