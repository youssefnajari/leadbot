import { notFound, redirect } from "next/navigation";

import LogoutButton from "./logout-button";

import { createClient } from "@/utils/supabase/server";

import VisitorAuth from "./visitor-auth";

type PublicChatbot = {
  id: string;
  business_name: string;
  chatbot_name: string;
  welcome_message: string;
  primary_color: string;
};

export default async function ChatPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: business, error } = await supabase
    .rpc("get_public_chatbot_by_slug", { p_slug: slug })
    .returns<PublicChatbot[]>()
    .maybeSingle();

  if (error) {
    console.error("Chatbot lookup failed:", error.message);
    throw new Error("Could not load chatbot");
  }

  if (!business) {
    notFound();
  }

  // Check whether the visitor is authenticated
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && !user.email_confirmed_at) {
    await supabase.auth.signOut();
    redirect(`/chat/${slug}`);
  }

  if (user) {
    const { data: profile, error: profileLookupError } = await supabase
      .from("visitor_profiles")
      .select("id")
      .eq("user_id", user.id)
      .eq("business_id", business.id)
      .maybeSingle();

    if (profileLookupError) {
      console.error("Visitor profile lookup failed:", profileLookupError.message);
      throw new Error("Could not load visitor profile");
    }

    if (!profile) {
      const isVisitor =
        user.user_metadata?.account_type === "visitor";

      const registeredBusiness =
        user.user_metadata?.business_id === business.id;

      if (!isVisitor || !registeredBusiness) {
        await supabase.auth.signOut();
        redirect(`/chat/${slug}`);
      }

      const { error: profileError } = await supabase
        .from("visitor_profiles")
        .insert({
          user_id: user.id,
          business_id: business.id,
        });

      if (profileError) {
        throw new Error("Could not create visitor profile");
      }
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">

      <div className="w-full max-w-2xl">

        <header className="text-center mb-8">

          <h1
            className="text-3xl font-bold"
            style={{
              color: business.primary_color || "#2563EB",
            }}
          >
            {business.chatbot_name || "AI Assistant"}
          </h1>

          <p className="text-gray-500 mt-2">
            {business.business_name}
          </p>

        </header>

        {!user ? (

          <VisitorAuth
            businessId={business.id}
            slug={slug}
          />

        ) : (

          <div className="border rounded-2xl p-8 text-center">

            <h2 className="text-xl font-semibold mb-3">
              Welcome!
            </h2>

            <p className="text-gray-600">
              {business.welcome_message}
            </p>

            <p className="mt-6 text-sm text-green-600">
              You are successfully connected to this chatbot.
            </p>
            <LogoutButton slug={slug} />

          </div>

        )}

      </div>

    </main>
  );
}
