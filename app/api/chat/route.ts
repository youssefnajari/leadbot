import { NextRequest, NextResponse } from "next/server";

import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "../../../lib/supabase/admin";
import { sendHumanRequestEmail } from "../../../lib/email/send-human-request";
import { retrieveContext } from "../../../lib/chat/retrieve-context";
import { generateAnswer } from "../../../lib/chat/generate-answer";

export async function POST(request: NextRequest) {
  try {
    // 1. Verify the visitor's actual login session.
    const authClient = await createClient();
    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser();

    if (authError || !user || !user.email_confirmed_at) {
      return NextResponse.json(
        { error: "Please log in and verify your email first." },
        { status: 401 },
      );
    }

    const body = await request.json();

    const slug = typeof body.slug === "string" ? body.slug : "";

    const question =
      typeof body.question === "string" ? body.question.trim() : "";

    if (!slug || !question || question.length > 2000) {
      return NextResponse.json(
        { error: "Please provide a valid question." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();

    // 2. Find the business.
    const { data: business, error: businessError } = await admin
      .from("businesses")
      .select("id,owner_id, business_name, chatbot_name")
      .eq("slug", slug)
      .maybeSingle();

    if (businessError || !business) {
      return NextResponse.json(
        { error: "Business not found." },
        { status: 404 },
      );
    }

    // 3. Verify the visitor belongs to this business.
    const { data: profile, error: profileError } = await admin
      .from("visitor_profiles")
      .select("id")
      .eq("user_id", user.id)
      .eq("business_id", business.id)
      .maybeSingle();

    if (profileError || !profile) {
      return NextResponse.json(
        { error: "You do not have access to this chatbot." },
        { status: 403 },
      );
    }

    // 4. Find the visitor's latest conversation.
    const { data: existingConversation, error: conversationError } = await admin
      .from("conversations")
      .select("id")
      .eq("business_id", business.id)
      .eq("visitor_profile_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (conversationError) {
      throw conversationError;
    }

    let conversationId = existingConversation?.id;

    // Create a conversation if this is the visitor's first question.
    if (!conversationId) {
      const { data: newConversation, error } = await admin
        .from("conversations")
        .insert({
          business_id: business.id,
          visitor_profile_id: profile.id,
        })
        .select("id")
        .single();

      if (error || !newConversation) {
        throw error || new Error("Could not create conversation");
      }

      conversationId = newConversation.id;
    }

    // 5. Retrieve the last 10 messages.
    const { data: previousMessages, error: historyError } = await admin
      .from("messages")
      .select("role, content, created_at")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(10);

    if (historyError) {
      throw historyError;
    }

    const history = (previousMessages || []).reverse().map((message) => ({
      role: message.role as "user" | "assistant",
      content: message.content,
    }));

    // 6. Save the visitor's question.
    const { error: userMessageError } = await admin.from("messages").insert({
      conversation_id: conversationId,
      role: "user",
      content: question,
    });

    if (userMessageError) {
      throw userMessageError;
    }

    // 7. Retrieve relevant document content.
    const chunks = await retrieveContext(question, business.id, profile.id);

    // 8. Generate the AI answer.
    // 8. Generate the AI answer (with lead & human-request tools).
    const answer = await generateAnswer(
      business.business_name,
      business.chatbot_name || business.business_name,
      user.email || "",
      question,
      chunks,
      history,
      {
        onSaveLead: async ({ full_name, email, project_description }) => {
          const { error } = await admin.from("leads").insert({
            business_id: business.id,
            visitor_profile_id: profile.id,
            conversation_id: conversationId,
            full_name,
            email,
            project_description,
          });
          if (error) throw error;
        },

        onRequestHuman: async ({ full_name, email, message }) => {
          const { error } = await admin.from("human_requests").insert({
            business_id: business.id,
            visitor_profile_id: profile.id,
            conversation_id: conversationId,
            full_name,
            email,
            message,
            status: "new",
          });
          if (error) throw error;

          // Fetch business owner's email and notify them
          const { data: ownerData } = await admin.auth.admin.getUserById(
            business.owner_id,
          );
          const ownerEmail = ownerData?.user?.email;

          if (ownerEmail) {
            try {
              await sendHumanRequestEmail({
                to: ownerEmail,
                businessName: business.business_name,
                visitorName: full_name,
                visitorEmail: email,
                message,
              });
            } catch (emailErr) {
              console.error("Email notification failed:", emailErr);
            }
          }
        },
      },
    );

    // 9. Save the assistant's answer.
    const { error: assistantMessageError } = await admin
      .from("messages")
      .insert({
        conversation_id: conversationId,
        role: "assistant",
        content: answer,
      });

    if (assistantMessageError) {
      throw assistantMessageError;
    }

    return NextResponse.json({
      answer,
      conversationId,
    });
  } catch (error) {
    console.error("CHAT API ERROR:", error);

    const message = error instanceof Error ? error.message : String(error);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
export async function GET(request: NextRequest) {
  try {
    const authClient = await createClient();

    const {
      data: { user },
    } = await authClient.auth.getUser();

    if (!user || !user.email_confirmed_at) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 },
      );
    }

    const slug = request.nextUrl.searchParams.get("slug");

    if (!slug) {
      return NextResponse.json(
        { error: "Missing business slug." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();

    const { data: business } = await admin
      .from("businesses")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (!business) {
      return NextResponse.json(
        { error: "Business not found." },
        { status: 404 },
      );
    }

    const { data: profile } = await admin
      .from("visitor_profiles")
      .select("id")
      .eq("user_id", user.id)
      .eq("business_id", business.id)
      .maybeSingle();

    if (!profile) {
      return NextResponse.json(
        { error: "Visitor access not found." },
        { status: 403 },
      );
    }

    const { data: conversation } = await admin
      .from("conversations")
      .select("id")
      .eq("business_id", business.id)
      .eq("visitor_profile_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!conversation) {
      return NextResponse.json({ messages: [] });
    }

    const { data: messages, error } = await admin
      .from("messages")
      .select("role, content")
      .eq("conversation_id", conversation.id)
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) throw error;

    return NextResponse.json({
      messages: (messages || []).reverse(),
    });
  } catch (error) {
    console.error("Chat history error:", error);

    return NextResponse.json(
      { error: "Could not load conversation history." },
      { status: 500 },
    );
  }
}
