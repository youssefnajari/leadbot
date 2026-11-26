export const instant = false;

import { createBusiness, updateBusiness } from "@/backend/actions/business";
import { toggleHumanRequestStatus } from "@/backend/actions/dashboard";
import { loadDashboardData } from "@/backend/services/dashboard";
import DocumentManager from "@/frontend/components/dashboard/document-manager";
import ChatbotImageUpload from "@/frontend/components/dashboard/chatbot-image-upload";
import CopyChatLink from "@/frontend/components/dashboard/copy-chat-link";
import ConversationsViewer from "@/frontend/components/dashboard/conversations-viewer";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: formError } = await searchParams;
  const dashboardData = await loadDashboardData();

  if (dashboardData.status === "business-error") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-xs">
          <h1 className="text-lg font-semibold text-zinc-950">
            Unable to load your workspace
          </h1>
          <p className="text-sm text-zinc-500 mt-2">
            Please check your database permissions and try again.
          </p>
        </div>
      </main>
    );
  }

  if (dashboardData.status === "new-business") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-zinc-200/80 rounded-2xl p-8 shadow-sm">
          <div className="mb-8">
            <span className="inline-block text-xs font-medium tracking-wider uppercase text-zinc-500 mb-2">
              Workspace Setup
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
              Create your chatbot
            </h1>
            <p className="text-sm text-zinc-500 mt-1.5">
              Set up your business profile to start capturing leads.
            </p>
          </div>

          {formError === "invalid-chatbot-name" && (
            <p
              className="mb-5 text-sm text-red-600 bg-red-50 border border-red-200/80 rounded-xl px-4 py-3"
              role="alert"
            >
              Chatbot name must be between 2 and 50 characters.
            </p>
          )}

          <form action={createBusiness} className="space-y-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
                Business name
              </label>
              <input
                name="business_name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                placeholder="Acme Studio"
                className="w-full bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:border-zinc-950 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
                Chatbot name
              </label>
              <input
                name="chatbot_name"
                type="text"
                required
                minLength={2}
                maxLength={50}
                placeholder="e.g. Alex"
                className="w-full bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:bg-white focus:border-zinc-950 transition"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl py-3 transition cursor-pointer"
            >
              Create workspace
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (dashboardData.status === "documents-error") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-zinc-200 rounded-2xl p-8 text-center shadow-xs">
          <h1 className="text-lg font-semibold text-zinc-950">
            Unable to load your documents
          </h1>
        </div>
      </main>
    );
  }

  const {
    business,
    documents,
    leads,
    humanRequests,
    conversations,
    chatbotImageUrl,
  } = dashboardData;

  const openRequestsCount = humanRequests.filter(
    (r) => r.status !== "handled"
  ).length;

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-950">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-semibold shrink-0 shadow-xs"
              style={{ backgroundColor: business.primary_color || "#09090b" }}
            >
              {chatbotImageUrl ? (
                <img
                  src={chatbotImageUrl}
                  alt="Chatbot image"
                  className="w-full h-full rounded-lg object-cover"
                />
              ) : (
                business.business_name.slice(0, 2).toUpperCase()
              )}
            </div>
            <div className="truncate">
              <h1 className="text-sm font-semibold tracking-tight truncate">
                {business.business_name}
              </h1>
              <p className="text-xs text-zinc-500 truncate">
                /chat/{business.slug}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`/chat/${business.slug}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-medium px-3.5 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 transition"
            >
              Preview Chat ↗
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* KPI Overview */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Captured Leads
            </p>
            <p className="text-3xl font-semibold tracking-tight mt-2">
              {leads.length}
            </p>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Human Requests
              </p>
              {openRequestsCount > 0 && (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80">
                  {openRequestsCount} new
                </span>
              )}
            </div>
            <p className="text-3xl font-semibold tracking-tight mt-2">
              {humanRequests.length}
            </p>
          </div>

          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Conversations
            </p>
            <p className="text-3xl font-semibold tracking-tight mt-2">
              {conversations.length}
            </p>
          </div>
        </section>

        {/* Leads & Human Requests Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Leads */}
          <section className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">Leads</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Prospects captured by your assistant
                </p>
              </div>
              <span className="text-xs font-medium text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-full">
                {leads.length}
              </span>
            </div>

            {leads.length === 0 ? (
              <div className="flex-1 flex items-center justify-center py-10 border border-dashed border-zinc-200 rounded-xl">
                <p className="text-sm text-zinc-400">No leads captured yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="p-4 rounded-xl border border-zinc-200/70 bg-zinc-50/40 hover:bg-zinc-50 transition"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-950">
                        {lead.full_name}
                      </span>
                      <span className="text-[11px] text-zinc-400 shrink-0">
                        {new Date(lead.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <a
                      href={`mailto:${lead.email}`}
                      className="text-xs text-zinc-600 hover:text-zinc-950 underline underline-offset-2"
                    >
                      {lead.email}
                    </a>
                    <p className="text-sm text-zinc-700 mt-2.5 leading-relaxed whitespace-pre-wrap">
                      {lead.project_description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Human Requests */}
          <section className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Human Requests
                </h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Questions escalated to your team
                </p>
              </div>
              <span className="text-xs font-medium text-zinc-500 bg-zinc-100 px-2.5 py-1 rounded-full">
                {humanRequests.length}
              </span>
            </div>

            {humanRequests.length === 0 ? (
              <div className="flex-1 flex items-center justify-center py-10 border border-dashed border-zinc-200 rounded-xl">
                <p className="text-sm text-zinc-400">No human requests yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {humanRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl border border-zinc-200/70 bg-zinc-50/40 hover:bg-zinc-50 transition"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-semibold text-zinc-950 mr-2">
                          {req.full_name}
                        </span>
                        <a
                          href={`mailto:${req.email}`}
                          className="text-xs text-zinc-500 hover:text-zinc-900"
                        >
                          {req.email}
                        </a>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full font-medium border ${
                            req.status === "handled"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200/80"
                              : "bg-amber-50 text-amber-700 border-amber-200/80"
                          }`}
                        >
                          {req.status}
                        </span>

                        <form action={toggleHumanRequestStatus}>
                          <input type="hidden" name="requestId" value={req.id} />
                          <input
                            type="hidden"
                            name="currentStatus"
                            value={req.status}
                          />
                          <button
                            type="submit"
                            className="text-xs font-medium px-2.5 py-1 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-700 transition cursor-pointer"
                          >
                            {req.status === "handled" ? "Reopen" : "Mark handled"}
                          </button>
                        </form>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-700 mt-2.5 leading-relaxed whitespace-pre-wrap">
                      {req.message}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-2">
                      {new Date(req.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Conversations */}
        <section className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="text-base font-semibold tracking-tight">
              Conversations
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Review full visitor transcripts
            </p>
          </div>
          <ConversationsViewer conversations={conversations} />
        </section>

        {/* Settings & Knowledge Base Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chatbot Settings */}
          <section className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
            <div className="mb-6">
              <h2 className="text-base font-semibold tracking-tight">
                Chatbot Settings
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                Customize your assistant&apos;s identity and appearance
              </p>
            </div>

            <form action={updateBusiness} className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
                  Business name
                </label>
                <input
                  name="business_name"
                  type="text"
                  defaultValue={business.business_name}
                  required
                  minLength={2}
                  maxLength={100}
                  className="w-full bg-zinc-50/50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:border-zinc-950 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
                  Chatbot name
                </label>
                <input
                  name="chatbot_name"
                  type="text"
                  defaultValue={business.chatbot_name}
                  required
                  minLength={2}
                  maxLength={50}
                  className="w-full bg-zinc-50/50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:border-zinc-950 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
                  Welcome message
                </label>
                <textarea
                  name="welcome_message"
                  defaultValue={business.welcome_message}
                  required
                  minLength={2}
                  maxLength={500}
                  rows={3}
                  className="w-full bg-zinc-50/50 border border-zinc-200 rounded-xl px-3.5 py-2.5 text-sm focus:bg-white focus:border-zinc-950 transition resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-1.5">
                  Brand Accent Color
                </label>
                <div className="flex items-center gap-3">
                  <input
                    name="primary_color"
                    type="color"
                    defaultValue={business.primary_color}
                    className="w-11 h-11 rounded-lg border border-zinc-200 cursor-pointer bg-white p-1"
                  />
                  <span className="text-xs font-mono text-zinc-500 uppercase">
                    {business.primary_color}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-zinc-950 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl py-2.5 mt-2 transition cursor-pointer"
              >
                Save changes
              </button>
            </form>

            <ChatbotImageUpload
              businessId={business.id}
              imageUrl={chatbotImageUrl}
            />
          </section>

          {/* Right column: Public Link + Documents */}
          <div className="space-y-6">
            <section className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
              <h2 className="text-base font-semibold tracking-tight">
                Public Chatbot Link
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5 mb-4">
                Share this link with visitors so they can chat with your assistant.
              </p>
              <CopyChatLink slug={business.slug} />
            </section>

            <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs">
              <DocumentManager businessId={business.id} documents={documents} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}