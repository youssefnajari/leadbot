
export default function AuthCodeErrorPage() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">

      <div className="max-w-md text-center border rounded-xl p-8">

        <h1 className="text-2xl font-bold mb-4">
          Verification failed
        </h1>

        <p className="text-gray-600">
          Your verification link may have expired
          or already been used.
        </p>

        <a
          href="/"
          className="inline-block mt-6 text-blue-600 hover:underline"
        >
          Return to homepage
        </a>

      </div>

    </main>
  );
}
