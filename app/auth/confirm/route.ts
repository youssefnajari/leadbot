import { GET as confirmEmail } from "@/backend/auth/confirm";

export async function GET(request: Request) {
  return confirmEmail(request);
}
