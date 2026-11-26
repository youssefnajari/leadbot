import { createAdminClient } from "@/backend/supabase/admin";
import { createQueryEmbedding } from "./embeddings";

export async function retrieveContext(
  question: string,
  businessId: string,
  visitorId: string
) {
  const embedding = await createQueryEmbedding(question);

  const supabase = createAdminClient();

  // Confirm the visitor is associated with this business.
  const { data: profile, error: profileError } = await supabase
    .from("visitor_profiles")
    .select("id")
    .eq("id", visitorId)
    .eq("business_id", businessId)
    .maybeSingle();

  if (profileError || !profile) {
    throw new Error("Visitor is not authorized for this business");
  }

  const { data, error } = await supabase.rpc(
  "match_document_chunks",
  {
    query_embedding: embedding,
    target_business_id: businessId,
    target_visitor_id: visitorId,
    match_count: 5,
  }
);

  if (error) {
    throw new Error(`Document search failed: ${error.message}`);
  }

  return data ?? [];
}