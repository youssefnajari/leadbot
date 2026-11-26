
"use client";

import { createClient } from "@/frontend/supabase/client";

export default function LogoutButton({
  slug,
}: {
  slug: string;
}) {
  async function logout() {
    const supabase = createClient();

    await supabase.auth.signOut();

    window.location.href = `/chat/${slug}`;
  }

  return (
    <button
      onClick={logout}
      className="mt-6 border rounded-lg px-5 py-2 hover:bg-gray-100"
    >
      Log out
    </button>
  );
}
