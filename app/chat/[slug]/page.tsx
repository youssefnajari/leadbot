import { notFound } from "next/navigation";

import VisitorAuth from "@/frontend/components/chat/visitor-auth";
import ChatInterface from "@/frontend/pages/chat";
import { loadChatPageData } from "@/backend/services/chat-page";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pageData = await loadChatPageData(slug);

  if (pageData.kind === "not-found") {
    notFound();
  }

  const { business } = pageData;

  if (pageData.kind === "sign-in") {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          <header className="text-center mb-8">
            <h1
              className="text-3xl font-bold"
              style={{ color: business.primary_color || "#2563EB" }}
            >
              {business.chatbot_name || "AI Assistant"}
            </h1>
            <p className="text-gray-500 mt-2">{business.business_name}</p>
          </header>
          <VisitorAuth businessId={business.id} slug={slug} />
        </div>
      </main>
    );
  }

  return (
    <ChatInterface
      slug={slug}
      chatbotName={business.chatbot_name || business.business_name}
      welcomeMessage={business.welcome_message || "Hello! How can I help you?"}
      primaryColor={business.primary_color || "#2563eb"}
      chatbotImageUrl={business.chatbotImageUrl}
    />
  );
}
