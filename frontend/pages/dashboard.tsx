export const instant = false
import { createBusiness, updateBusiness } from "@/backend/actions/business";
import DocumentManager from "@/frontend/components/dashboard/document-manager";
import { loadDashboardData } from "@/backend/services/dashboard";
import { toggleHumanRequestStatus } from "@/backend/actions/dashboard";
import ConversationsViewer from "@/frontend/components/dashboard/conversations-viewer";
import CopyChatLink from "@/frontend/components/dashboard/copy-chat-link";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error: formError } = await searchParams
  const dashboardData = await loadDashboardData();

  if (dashboardData.status === "business-error") {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold">
          Unable to load your business
        </h1>
        <p>Please check your database permissions.</p>
      </main>
    );
  }

  if (dashboardData.status === "new-business") {
    return (
      <main className="max-w-xl mx-auto p-8">
        <h1 className="text-3xl font-bold mb-3">
          Welcome to your dashboard!
        </h1>

        <p className="mb-8 text-gray-600">
          First, tell us about your business.
        </p>

        {formError === 'invalid-chatbot-name' && (
          <p className="mb-4 text-red-600" role="alert">
            Chatbot name must be between 2 and 50 characters.
          </p>
        )}

        <form action={createBusiness} className="space-y-5">

          <div>
            <label className="block mb-2 font-medium">
              Business name
            </label>

            <input
              name="business_name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              placeholder="Digital Consulting"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Chatbot name
            </label>
            <input
              name="chatbot_name"
              type="text"
              required
              minLength={2}
              maxLength={50}
              placeholder="e.g. Alex"
              className="w-full border rounded-lg p-3"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white rounded-lg p-3 w-full"
          >
            Create my business
          </button>

        </form>
      </main>
    );
  }

  if (dashboardData.status === "documents-error") {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold">
          Unable to load your documents
        </h1>
      </main>
    );
  }

  const { business, documents, leads, humanRequests, conversations } =
    dashboardData;

  // Business exists? Show settings
  return (
    <main className="max-w-3xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-2">
        Business Dashboard
      </h1>

      <p className="text-gray-600 mb-8">
        Manage your business and chatbot.
      </p>

      {/* Overview counts */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="border rounded-xl p-5">
          <p className="text-sm text-gray-500">Total Leads</p>
          <p className="text-3xl font-bold mt-1">{leads.length}</p>
        </div>
        <div className="border rounded-xl p-5">
          <p className="text-sm text-gray-500">Human Requests</p>
          <p className="text-3xl font-bold mt-1">{humanRequests.length}</p>
        </div>
        <div className="border rounded-xl p-5">
          <p className="text-sm text-gray-500">Conversations</p>
          <p className="text-3xl font-bold mt-1">{conversations.length}</p>
        </div>
      </section>

      {/* Leads list */}
      <section className="border rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Leads</h2>
        {leads.length === 0 ? (
          <p className="text-gray-500 text-sm">No leads captured yet.</p>
        ) : (
          <div className="space-y-4">
            {leads.map((lead) => (
              <div key={lead.id} className="border rounded-lg p-4">
                <div className="flex flex-wrap justify-between gap-2 mb-1">
                  <span className="font-semibold">{lead.full_name}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(lead.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-blue-600 mb-2">{lead.email}</p>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {lead.project_description}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Human requests list */}
      <section className="border rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Human Requests</h2>
        {humanRequests.length === 0 ? (
          <p className="text-gray-500 text-sm">No human requests yet.</p>
        ) : (
          <div className="space-y-4">
            {humanRequests.map((req) => (
              <div key={req.id} className="border rounded-lg p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <div>
                    <span className="font-semibold mr-2">{req.full_name}</span>
                    <span className="text-sm text-blue-600">{req.email}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        req.status === "handled"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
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
                        className="text-xs border rounded-md px-3 py-1 hover:bg-gray-100"
                      >
                        Mark as {req.status === "handled" ? "new" : "handled"}
                      </button>
                    </form>
                  </div>
                </div>

                <p className="text-sm text-gray-700 whitespace-pre-wrap mb-2">
                  {req.message}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(req.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Conversations */}
      <section className="border rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">Conversations</h2>
        <ConversationsViewer conversations={conversations} />
      </section>

      <section className="border rounded-xl p-6 mb-8">
        <h2 className="text-xl font-semibold mb-5">
          Chatbot Settings
        </h2>

        <form action={updateBusiness} className="space-y-5">

          <div>
            <label className="block mb-2 font-medium">
              Business name
            </label>

            <input
              name="business_name"
              type="text"
              defaultValue={business.business_name}
              required
              minLength={2}
              maxLength={100}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Chatbot name
            </label>

            <input
              name="chatbot_name"
              type="text"
              defaultValue={business.chatbot_name}
              required
              minLength={2}
              maxLength={50}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Welcome message
            </label>

            <textarea
              name="welcome_message"
              defaultValue={business.welcome_message}
              required
              minLength={2}
              maxLength={500}
              className="w-full border rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block mb-2 font-medium">
              Primary color
            </label>

            <input
              name="primary_color"
              type="color"
              defaultValue={business.primary_color}
              className="w-20 h-12 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 text-white rounded-lg p-3 w-full"
          >
            Save settings
          </button>

        </form>
      </section>

      <DocumentManager
        businessId={business.id}
        documents={documents}
      />

      <section className="border rounded-xl p-6">

        <h2 className="text-xl font-semibold mb-3">
          Your public chatbot link
        </h2>

        <p className="text-gray-600 mb-4">
          Share this link with your visitors.
        </p>

        <CopyChatLink slug={business.slug} />

      </section>

    </main>
  );
}