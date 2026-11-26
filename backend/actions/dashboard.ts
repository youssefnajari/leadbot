"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/backend/supabase/server";

export async function toggleHumanRequestStatus(formData: FormData) {
  const requestId = formData.get("requestId") as string;
  const currentStatus = formData.get("currentStatus") as string;

  if (!requestId) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) return;

  const nextStatus = currentStatus === "handled" ? "new" : "handled";

  const { error } = await supabase
    .from("human_requests")
    .update({ status: nextStatus })
    .eq("id", requestId)
    .eq("business_id", business.id);

  if (error) {
    console.error("Failed to update human request status:", error.message);
    return;
  }

  revalidatePath("/dashboard");
}
