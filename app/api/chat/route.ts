import type { NextRequest } from "next/server";

import { GET as getChatHistory, POST as sendChatMessage } from "@/backend/api/chat";

export async function GET(request: NextRequest) {
  return getChatHistory(request);
}

export async function POST(request: NextRequest) {
  return sendChatMessage(request);
}
