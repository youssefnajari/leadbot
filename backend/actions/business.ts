
'use server'

import { createClient } from '@/backend/supabase/server'
import { redirect } from 'next/navigation'
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";

const CHATBOT_IMAGE_BUCKET = "chatbot-images";

export async function logout() {
  const supabase = await createClient()

  await supabase.auth.signOut()

  redirect('/login')
}
// Convert a business name into a URL-friendly slug
function createSlug(name: string) {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${base}-${randomUUID().slice(0, 6)}`;
}

// Create a new business
export async function createBusiness(formData: FormData) {
  const supabase = await createClient();

  // Get the currently authenticated user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    redirect("/login");
  }

  const businessName = String(
    formData.get("business_name") ?? ""
  ).trim();

  const chatbotName = String(
    formData.get("chatbot_name") ?? ""
  ).trim();

  if (businessName.length < 2 || businessName.length > 100) {
    redirect("/dashboard?error=invalid-name");
  }

  if (chatbotName.length < 2 || chatbotName.length > 50) {
    redirect("/dashboard?error=invalid-chatbot-name");
  }

  // Check whether the user already has a business
  const { data: existingBusiness, error: lookupError } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (lookupError) {
    console.error("Business lookup error:", lookupError.message);
    redirect("/dashboard?error=creation-failed");
  }

  if (existingBusiness) {
    redirect("/dashboard");
  }

  // Save the business in Supabase
  const { error } = await supabase
    .from("businesses")
    .insert({
      owner_id: user.id,
      business_name: businessName,
      slug: createSlug(businessName),
      chatbot_name: chatbotName,
      welcome_message: "Hello! How can I help you today?",
      primary_color: "#2563EB",
    });

  if (error) {
    console.error("Business creation error:", error.message);
    redirect("/dashboard?error=creation-failed");
  }

  redirect("/dashboard");
}

// Update chatbot and business settings
export async function updateBusiness(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    redirect("/login");
  }

  const businessName = String(
    formData.get("business_name") ?? ""
  ).trim();

  const chatbotName = String(
    formData.get("chatbot_name") ?? ""
  ).trim();

  const welcomeMessage = String(
    formData.get("welcome_message") ?? ""
  ).trim();

  const primaryColor = String(
    formData.get("primary_color") ?? ""
  );

  if (
    businessName.length < 2 ||
    businessName.length > 100 ||
    chatbotName.length < 2 ||
    chatbotName.length > 50 ||
    welcomeMessage.length < 2 ||
    welcomeMessage.length > 500 ||
    !/^#[0-9a-fA-F]{6}$/.test(primaryColor)
  ) {
    redirect("/dashboard?error=invalid-settings");
  }

  const { error } = await supabase
    .from("businesses")
    .update({
      business_name: businessName,
      chatbot_name: chatbotName,
      welcome_message: welcomeMessage,
      primary_color: primaryColor,
    })
    .eq("owner_id", user.id);

  if (error) {
    console.error("Settings update error:", error.message);
    redirect("/dashboard?error=update-failed");
  }

  redirect("/dashboard?success=saved");
}

export async function saveChatbotImage(imagePath: string) {
  if (typeof imagePath !== "string") {
    return { error: "Invalid image path." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    return { error: "Please log in and verify your email first." };
  }

  const { data: business, error: businessError } = await supabase
    .from("businesses")
    .select("id, slug, chatbot_image_path")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (businessError) {
    console.error("Could not load business for chatbot image:", businessError.message);
    return { error: "Could not load your business." };
  }

  if (!business) {
    return { error: "Business not found." };
  }

  const [businessFolder, fileName, extraPathPart] = imagePath.split("/");
  if (
    businessFolder !== business.id ||
    extraPathPart !== undefined ||
    !/^[0-9a-f-]{36}\.(?:jpg|png|webp)$/i.test(fileName ?? "")
  ) {
    return { error: "Invalid image path." };
  }

  const { error: updateError } = await supabase
    .from("businesses")
    .update({ chatbot_image_path: imagePath })
    .eq("id", business.id)
    .eq("owner_id", user.id);

  if (updateError) {
    console.error("Could not save chatbot image:", updateError.message);
    return { error: "Could not save the chatbot image." };
  }

  if (
    business.chatbot_image_path &&
    business.chatbot_image_path !== imagePath &&
    business.chatbot_image_path.startsWith(`${business.id}/`)
  ) {
    const { error: removeError } = await supabase.storage
      .from(CHATBOT_IMAGE_BUCKET)
      .remove([business.chatbot_image_path]);

    if (removeError) {
      console.error("Could not remove previous chatbot image:", removeError.message);
    }
  }

  revalidatePath("/dashboard");
  revalidatePath(`/chat/${business.slug}`);

  const { data } = supabase.storage
    .from(CHATBOT_IMAGE_BUCKET)
    .getPublicUrl(imagePath);

  return { success: true, imageUrl: data.publicUrl };
}