
import Link from "next/link";

export default function CheckEmailPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg text-center">

        <div className="text-5xl mb-4">
          📧
        </div>

        <h1 className="text-2xl font-bold mb-4 text-gray-900">
          Check your email
        </h1>

        <p className="text-gray-600 mb-6">
          We have sent you a confirmation email.
          Please check your inbox and click the confirmation
          link to activate your account.
        </p>

        <p className="text-sm text-gray-500 mb-6">
          If you don't see the email, check your spam folder.
        </p>

        <Link
          href="/login"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Go to Login
        </Link>

      </div>
    </main>
  );
}
