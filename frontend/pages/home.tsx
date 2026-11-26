import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-950 flex flex-col">
      {/* Navigation */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center text-xs font-semibold tracking-tight">
              LB
            </div>
            <span className="text-sm font-semibold tracking-tight">
              LeadBot
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="text-xs sm:text-sm font-medium text-zinc-600 hover:text-zinc-950 px-3 py-2 transition"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="text-xs sm:text-sm font-medium bg-zinc-950 hover:bg-zinc-800 text-white px-4 py-2 rounded-xl transition"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-zinc-600 bg-white border border-zinc-200/80 rounded-full px-3.5 py-1.5 shadow-xs mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              AI Lead-Generation Assistant
            </span>

            <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-zinc-950 leading-[1.08]">
              Turn your documents into a 24/7 lead-capturing assistant.
            </h1>

            <p className="mt-6 text-base sm:text-lg text-zinc-500 max-w-2xl mx-auto leading-relaxed">
              Upload your PDFs, docs, or FAQs and get a private, branded
              chatbot that answers visitor questions accurately, captures
              qualified leads, and escalates to your team when needed.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/register"
                className="w-full sm:w-auto bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium px-7 py-3.5 rounded-xl transition shadow-xs"
              >
                Get started free
              </Link>
              <Link
                href="/login"
                className="w-full sm:w-auto bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200 text-sm font-medium px-7 py-3.5 rounded-xl transition"
              >
                Sign in to dashboard
              </Link>
            </div>
          </div>

          {/* Product Preview Mock */}
          <div className="mt-16 max-w-3xl mx-auto bg-white border border-zinc-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-zinc-200/80 bg-zinc-50/60 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300" />
              </div>
              <span className="text-xs font-mono text-zinc-400">
                leadbot.app/chat/acme-studio
              </span>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                Online
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-4 bg-[#fafafa]/50">
              <div className="flex justify-start">
                <div className="max-w-md bg-white border border-zinc-200/80 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-zinc-700 shadow-xs">
                  Hi! I&apos;m Alex from Acme Studio. Ask me anything about our
                  services, pricing, or timelines.
                </div>
              </div>

              <div className="flex justify-end">
                <div className="max-w-md bg-zinc-950 text-white rounded-2xl rounded-tr-sm px-4 py-3 text-sm">
                  Do you build custom Next.js websites? We need one for our
                  launch next month.
                </div>
              </div>

              <div className="flex justify-start">
                <div className="max-w-md bg-white border border-zinc-200/80 rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-zinc-700 shadow-xs space-y-2">
                  <p>
                    Yes—our studio specializes in custom Next.js builds with a
                    typical 3–4 week turnaround.
                  </p>
                  <p className="text-zinc-500">
                    I&apos;d love to share your project with the team. What&apos;s
                    your full name?
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="border-t border-zinc-200/80 bg-white py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-xl mb-12">
              <span className="text-xs font-medium uppercase tracking-widest text-zinc-400">
                Built for conversion
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2">
                Everything you need, nothing you don&apos;t.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl border border-zinc-200/80 bg-[#fafafa]/60">
                <span className="text-xs font-mono text-zinc-400">01</span>
                <h3 className="text-base font-semibold mt-3">
                  Grounded in your documents
                </h3>
                <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                  Upload PDF, DOCX, or TXT files. Your assistant answers
                  strictly from your knowledge base—no made-up prices or
                  promises.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-zinc-200/80 bg-[#fafafa]/60">
                <span className="text-xs font-mono text-zinc-400">02</span>
                <h3 className="text-base font-semibold mt-3">
                  Conversational lead capture
                </h3>
                <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                  When a visitor shows buying intent, the bot naturally collects
                  their name, email, and project details and saves them to your
                  dashboard.
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-zinc-200/80 bg-[#fafafa]/60">
                <span className="text-xs font-mono text-zinc-400">03</span>
                <h3 className="text-base font-semibold mt-3">
                  Instant human handoff
                </h3>
                <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                  If a question isn&apos;t covered in your docs, the bot admits
                  it honestly and forwards the request straight to your inbox.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
          <div className="bg-zinc-950 text-white rounded-3xl p-8 sm:p-14 text-center">
            <h2 className="text-2xl sm:text-4xl font-semibold tracking-tight">
              Launch your assistant in minutes.
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 mt-3 max-w-lg mx-auto">
              Create your workspace, upload a document, and share your public
              chat link today.
            </p>
            <div className="mt-8">
              <Link
                href="/register"
                className="inline-block bg-white hover:bg-zinc-200 text-zinc-950 text-sm font-medium px-7 py-3.5 rounded-xl transition"
              >
                Create free account
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/80 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-zinc-950">LeadBot</span>
            <span>·</span>
            <span>AI Lead-Generation Chatbot</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-zinc-950 transition">
              Log in
            </Link>
            <Link href="/register" className="hover:text-zinc-950 transition">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}