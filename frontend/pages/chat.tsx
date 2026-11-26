"use client";

import { useEffect, useState, useRef } from "react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type ChatInterfaceProps = {
  slug: string;
  chatbotName: string;
  welcomeMessage: string;
  primaryColor: string; // e.g., "#7C3AED" (our brand purple)
  chatbotImageUrl: string | null;
};

export default function ChatInterface({
  slug,
  chatbotName,
  welcomeMessage,
  primaryColor,
  chatbotImageUrl,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested chip handlers can act as preset questions
  const presetChips = ["Find more about pricing!", "Talk to an expert!"];

  // 1. Fetch conversation history on mount
  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch(`/api/chat?slug=${slug}`);
        if (!res.ok) return;
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          setMessages(data.messages);
        } else {
          // Initialize with greeting if no history
          setMessages([{ role: "assistant", content: welcomeMessage }]);
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    }
    fetchHistory();
  }, [slug, welcomeMessage]);

  // 2. Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  // 3. Send message handler
  async function handleSend(textToSend: string) {
    if (!textToSend.trim() || isSending) return;

    const userMessage: ChatMessage = { role: "user", content: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, question: textToSend }),
      });

      if (!res.ok) {
        throw new Error("Failed to get response");
      }

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I had trouble processing that message. Please try again.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex justify-center bg-[#f4f4f5] min-h-screen py-6 px-4">
      {/* Container wrapper mimicking the design screenshot */}
      <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden flex flex-col shadow-xl border border-zinc-200/80">

        {/* Colorful Branded Header */}
        <header
          className="relative px-6 pt-8 pb-7 text-white text-center flex flex-col items-center shrink-0"
          style={{ backgroundColor: primaryColor }}
        >
          {/* Back Action button (public or dashboards) */}
          <button
            onClick={() => window.history.back()}
            className="absolute left-6 top-8 text-white/90 hover:text-white transition cursor-pointer"
            aria-label="Back"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>

          <h2 className="text-xl font-bold tracking-tight">{chatbotName}</h2>

          {/* Central avatar displaying your business graphics */}
          <div className="w-14 h-14 rounded-full border-2 border-white/25 overflow-hidden my-3 shadow-sm shrink-0">
            <img
              src={chatbotImageUrl || "/file.svg"}
              alt={`${chatbotName} avatar`}
              className="w-full h-full object-cover bg-white/20"
              onError={(e) => {
                e.currentTarget.src = `https://api.dicebear.com/7.x/bottts/svg?seed=${slug}`;
              }}
            />
          </div>

          <p className="text-sm font-semibold text-white/95 leading-normal">
            We will reply as soon as we can
          </p>
          <p className="text-xs text-white/70 mt-1">
            Ask us anything, or share your feedback.
          </p>
        </header>

        {/* Date line banner */}
        <div className="bg-[#fafafa] text-center py-2 text-[11px] text-zinc-400 font-medium tracking-wide uppercase border-b border-zinc-100">
          Today
        </div>

        {/* Main Conversation viewport */}
        <div className="flex-1 bg-[#fafafa]/50 overflow-y-auto px-5 py-4 space-y-4">
          {messages.map((msg, index) => {
            const isUser = msg.role === "user";

            return (
              <div
                key={index}
                className={`flex gap-3 max-w-[85%] ${
                  isUser ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Assistant avatar on the left */}
                {!isUser && (
                  <div className="w-8 h-8 rounded-full border border-zinc-200 overflow-hidden shrink-0 mt-1">
                    <img
                      src={
                        chatbotImageUrl ||
                        `https://api.dicebear.com/7.x/micah/svg?seed=${slug}`
                      }
                      alt={`${chatbotName} avatar`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div
                  className={`px-4 py-3 text-sm leading-relaxed border ${
                    isUser
                      ? "bg-zinc-950 text-white rounded-2xl rounded-tr-none border-zinc-950 shadow-xs"
                      : "bg-white text-zinc-800 rounded-2xl rounded-tl-none border-zinc-200/80 shadow-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            );
          })}

          {/* Prompt chips (suggested action bubbles) */}
          <div className="flex flex-col items-end gap-2 pt-2">
            {presetChips.map((preset, index) => (
              <button
                key={index}
                onClick={() => handleSend(preset)}
                className="text-xs font-medium border bg-white hover:bg-zinc-50 transition px-4 py-2 rounded-xl text-right cursor-pointer shadow-xs"
                style={{
                  borderColor: primaryColor,
                  color: primaryColor,
                }}
              >
                {preset}
              </button>
            ))}
          </div>

          {/* Typing/Loading indicator */}
          {isSending && (
            <div className="flex gap-3 max-w-[85%]">
              <div className="w-8 h-8 rounded-full border border-zinc-200 overflow-hidden shrink-0">
                <img
                  src={
                    chatbotImageUrl ||
                    `https://api.dicebear.com/7.x/micah/svg?seed=${slug}`
                  }
                  alt={`${chatbotName} avatar`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="bg-white border border-zinc-200/80 rounded-2xl rounded-tl-none px-4 py-3 text-sm flex gap-1 items-center shadow-xs">
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-200" />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-300" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Action input panel at bottom */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="p-4 border-t border-zinc-200/80 bg-white flex items-center gap-3 shrink-0"
        >
          {/* File input (Attachment placeholder) */}
          <button
            type="button"
            className="text-zinc-400 hover:text-zinc-600 transition shrink-0 cursor-pointer"
            aria-label="Upload file"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </button>

          {/* Main message text-box */}
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSending}
            placeholder="Type a message..."
            className="flex-1 bg-zinc-50 border border-zinc-200 rounded-full px-4 py-2.5 text-sm text-zinc-800 placeholder:text-zinc-400 focus:bg-white focus:border-zinc-300 focus:ring-1 focus:ring-zinc-300/30 transition min-w-0"
          />

          {/* Submit Action button */}
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className="text-zinc-400 hover:text-zinc-800 disabled:opacity-50 transition shrink-0 cursor-pointer p-1"
            aria-label="Send message"
          >
            <svg
              className="w-5 h-5 transform rotate-45"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}