import ChatPage from "@/frontend/pages/chat";

export const instant = false;

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ChatPage params={params} />;
}
