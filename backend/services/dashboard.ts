import { redirect } from "next/navigation";
import { createClient } from "@/backend/supabase/server";

export async function loadDashboardData() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    redirect("/login");
  }

  const { data: business, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (error) {
    return { status: "business-error" as const };
  }

  if (!business) {
    return { status: "new-business" as const };
  }

  const [
    { data: documents, error: documentsError },
    { data: leads, error: leadsError },
    { data: humanRequests, error: requestsError },
    { data: conversations, error: conversationsError },
  ] = await Promise.all([
    supabase
      .from("documents")
      .select("id, file_name, status, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("leads")
      .select("id, full_name, email, project_description, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("human_requests")
      .select("id, full_name, email, message, status, created_at")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("conversations")
      .select("id, created_at, messages(id, role, content, created_at)")
      .eq("business_id", business.id)
      .order("created_at", { ascending: false }),
  ]);

  if (documentsError) {
    console.error("Document lookup error:", documentsError.message);
    return { status: "documents-error" as const };
  }

  if (leadsError) console.error("Leads lookup error:", leadsError.message);
  if (requestsError)
    console.error("Human requests lookup error:", requestsError.message);
  if (conversationsError)
    console.error("Conversations lookup error:", conversationsError.message);

  // Trier les messages de chaque conversation du plus ancien au plus récent
  const formattedConversations = (conversations ?? []).map((conv) => ({
    id: conv.id,
    created_at: conv.created_at,
    messages: [...(conv.messages ?? [])].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    ),
  }));

  return {
    status: "ready" as const,
    business,
    documents: documents ?? [],
    leads: leads ?? [],
    humanRequests: humanRequests ?? [],
    conversations: formattedConversations,
    chatbotImageUrl: business.chatbot_image_path
      ? supabase.storage
          .from("chatbot-images")
          .getPublicUrl(business.chatbot_image_path).data.publicUrl
      : null,
  };
}
