
'use server'

import { createClient } from '@/backend/supabase/server'
import { redirect } from 'next/navigation'

export async function register(formData: FormData) {
  const fullName = String(formData.get('fullName') || '').trim()
  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')

  if (!fullName || !email || password.length < 8) {
    redirect('/register?error=Please check your information. Password must be at least 8 characters.')
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/confirm`,
    },
  })

  if (error) {
  console.error('SUPABASE REGISTRATION ERROR:', error)
  redirect(`/register?error=${encodeURIComponent(error.message)}`)
}

  redirect('/check-email')
}
