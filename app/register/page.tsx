import RegisterPage from "@/frontend/pages/register";

export const instant = false;

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return <RegisterPage searchParams={searchParams} />;
}
