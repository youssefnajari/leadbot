import { GET as completeAuthCallback } from "@/backend/auth/callback";

export async function GET(request: Request) {
  return completeAuthCallback(request);
}
