'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  logger.info(`Login attempt for email: ${email}`)
  const supabase = await createClient()

  const data = {
    email: email,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    logger.error(`Login failed for ${email}: ${error.message}`)
    return { error: error.message }
  }

  logger.info(`Login successful for ${email}`)
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const email = formData.get('email') as string
  logger.info(`Signup attempt for email: ${email}`)
  const supabase = await createClient()

  const data = {
    email: email,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signUp(data)

  if (error) {
    logger.error(`Signup failed for ${email}: ${error.message}`)
    return { error: error.message }
  }

  logger.info(`Signup successful for ${email}`)
  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function logout() {
  logger.info('Logout attempt')
  const supabase = await createClient()
  await supabase.auth.signOut()
  logger.info('Logout successful')
  redirect('/login')
}