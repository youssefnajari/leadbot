
import { login } from '@/backend/actions/login'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-2 text-3xl font-bold">
        Welcome back
      </h1>

      <p className="mb-6 text-gray-600">
        Log in to manage your AI assistant.
      </p>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      <form action={login} className="space-y-4">
        <input
          name="email"
          type="email"
          placeholder="Email address"
          required
          className="w-full rounded border p-3"
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          required
          className="w-full rounded border p-3"
        />

        <button
          type="submit"
          className="w-full rounded bg-black p-3 text-white"
        >
          Log in
        </button>
      </form>

      <p className="mt-5 text-sm">
        Don't have an account?{' '}
        <a href="/register" className="underline">
          Register
        </a>
      </p>
    </main>
  )
}
