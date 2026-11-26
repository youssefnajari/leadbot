
import { register } from '@/backend/actions/register'

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="mb-2 text-3xl font-bold">
        Create your account
      </h1>

      <p className="mb-6 text-gray-600">
        Create an account to manage your AI assistant.
      </p>

      {error && (
        <p className="mb-4 text-red-600">{error}</p>
      )}

      <form action={register} className="space-y-4">
        <input
          name="fullName"
          type="text"
          placeholder="Full name"
          required
          className="w-full rounded border p-3"
        />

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
          placeholder="Password (minimum 8 characters)"
          minLength={8}
          required
          className="w-full rounded border p-3"
        />

        <button
          type="submit"
          className="w-full rounded bg-black p-3 text-white"
        >
          Create account
        </button>
      </form>

      <p className="mt-5 text-sm">
        Already have an account?{' '}
        <a href="/login" className="underline">
          Log in
        </a>
      </p>
    </main>
  )
}
