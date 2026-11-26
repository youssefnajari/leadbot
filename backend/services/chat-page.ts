import { createClient } from "@/backend/supabase/server";

type PublicChatbotRecord = {
  id: string;
  business_name: string;
  chatbot_name: string;
  welcome_message: string;
  primary_color: string;
};

type PublicChatbot = PublicChatbotRecord & {
  chatbotImageUrl: string | null;
};

export type ChatPageData =
  | { kind: "not-found" }
  | { kind: "sign-in"; business: PublicChatbot }
  | { kind: "chat"; business: PublicChatbot };

export async function loadChatPageData(
  slug: string,
): Promise<ChatPageData> {
  const supabase = await createClient();

  const { data: business, error } = await supabase
    .rpc("get_public_chatbot_by_slug", { p_slug: slug })
    .returns<PublicChatbotRecord[]>()
    .maybeSingle();

  if (error) {
    console.error("Chatbot lookup failed:", error.message);
    throw new Error("Could not load chatbot");
  }

  if (!business) {
    return { kind: "not-found" };
  }

  const { data: imagePath, error: imageError } = await supabase.rpc(
    "get_public_chatbot_image_path_by_slug",
    { p_slug: slug },
  );

  if (imageError) {
    console.error("Chatbot image lookup failed:", imageError.message);
    throw new Error("Could not load chatbot image");
  }

  const chatbot = {
    ...business,
    chatbotImageUrl: imagePath
      ? supabase.storage.from("chatbot-images").getPublicUrl(imagePath).data
          .publicUrl
      : null,
  };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user && !user.email_confirmed_at) {
    await supabase.auth.signOut();
    return { kind: "sign-in", business: chatbot };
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
      const isVisitor = user.user_metadata?.account_type === "visitor";
      const registeredBusiness =
        user.user_metadata?.business_id === business.id;

      if (!isVisitor || !registeredBusiness) {
        await supabase.auth.signOut();
        return { kind: "sign-in", business: chatbot };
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

    return { kind: "chat", business: chatbot };
  }

  return { kind: "sign-in", business: chatbot };
}
