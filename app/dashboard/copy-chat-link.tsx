
"use client";

import { useEffect, useState } from "react";

export default function CopyChatLink({
  slug,
}: {
  slug: string;
}) {
  const [chatLink, setChatLink] = useState(`/chat/${slug}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setChatLink(
      `${window.location.origin}/chat/${slug}`
    );
  }, [slug]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(chatLink);
      setCopied(true);
    } catch (error) {
      console.error("Could not copy link:", error);
      setCopied(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="break-all border rounded-lg p-3">
        {chatLink}
      </div>

      <button
        type="button"
        onClick={copyLink}
        className="bg-blue-600 text-white rounded-lg p-3 w-full"
      >
        {copied ? "Copied!" : "Copy chatbot link"}
      </button>
    </div>
  );
}
