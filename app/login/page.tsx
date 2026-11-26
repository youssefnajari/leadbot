import LoginPage from "@/frontend/pages/login";

export const instant = false;

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return <LoginPage searchParams={searchParams} />;
}
