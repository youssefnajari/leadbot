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

  const { data: documents, error: documentsError } = await supabase
    .from("documents")
    .select("id, file_name, status, created_at")
    .eq("business_id", business.id)
    .order("created_at", { ascending: false });

  if (documentsError) {
    console.error("Document lookup error:", documentsError.message);
    return { status: "documents-error" as const };
  }

  return {
    status: "ready" as const,
    business,
    documents: documents ?? [],
  };
}
