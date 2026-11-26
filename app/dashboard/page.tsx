import DashboardPage from "@/frontend/pages/dashboard";

export const instant = false;

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return <DashboardPage searchParams={searchParams} />;
}
