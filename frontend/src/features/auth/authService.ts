import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import type { LoginCredentials, RegisterData } from './authTypes'

export async function signIn({ email, password }: LoginCredentials) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signUp({ fullName, email, password }: RegisterData) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // stored in auth.users.raw_user_meta_data, can be copied into profiles by a trigger
      data: { full_name: fullName },
    },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

export async function getCurrentSession() {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export function onAuthChange(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
) {
  const { data } = supabase.auth.onAuthStateChange(callback)
  return () => data.subscription.unsubscribe()
}

export function getAuthErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    const msg = err.message.toLowerCase()
    if (msg.includes('invalid login credentials')) return 'Wrong email or password.'
    if (msg.includes('already registered')) return 'An account with this email already exists.'
    if (msg.includes('email not confirmed')) return 'Please confirm your email before logging in.'
    if (msg.includes('password should be')) return 'Password must be at least 6 characters.'
    return err.message
  }
  return 'Something went wrong, please try again.'
}
