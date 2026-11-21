export const instant = false
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { createBusiness,updateBusiness, } from './actions'
import DocumentManager from "./document-manager";

async function logout() {
  'use server'

  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
import CopyChatLink from "./copy-chat-link";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error: formError } = await searchParams
  const supabase = await createClient();

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    redirect("/login");
  }

  // Find the business belonging to this owner
  const { data: business, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold">
          Unable to load your business
        </h1>
        <p>Please check your database permissions.</p>
      </main>
    );
  }

  // No business? Show the creation form
  if (!business) {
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

  const { data: documents, error: documentsError } = await supabase
    .from("documents")
    .select("id, file_name, status, created_at")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  if (documentsError) {
    console.error("Document lookup error:", documentsError.message);
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold">
          Unable to load your documents
        </h1>
      </main>
    );
  }

  // Business exists? Show settings
  const chatLink =
    `/chat/${business.slug}`;

  return (
    <main className="max-w-3xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-2">
        Business Dashboard
      </h1>

      <p className="text-gray-600 mb-8">
        Manage your business and chatbot.
      </p>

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
        documents={documents ?? []}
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