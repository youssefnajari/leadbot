export const instant = false
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

async function logout() {
  'use server'

  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data,
    error,
  } = await supabase.auth.getClaims()
  const claims = data?.claims

  if (error || !claims) {
    redirect('/login')
  }

  return (
    <main className="p-8">
      <h1 className="mb-4 text-3xl font-bold">
        Business Dashboard
      </h1>

      <p className="mb-6">
        You are successfully logged in.
      </p>

      <p className="mb-6 text-sm text-gray-600">
        Account: {claims.email}
      </p>

      <form action={logout}>
        <button
          type="submit"
          className="rounded bg-red-600 px-5 py-3 text-white"
        >
          Log out
        </button>
      </form>
    </main>
  )
}
