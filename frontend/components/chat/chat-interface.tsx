"use client";

import { FormEvent, useEffect, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Props = {
  slug: string;
  chatbotName: string;
  welcomeMessage: string;
  primaryColor: string;
};

export default function ChatInterface({
  slug,
  chatbotName,
  welcomeMessage,
  primaryColor,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: welcomeMessage,
    },
  ]);

  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadHistory() {
      try {
        const response = await fetch(
          `/api/chat?slug=${encodeURIComponent(slug)}`
        );

        if (!response.ok) return;

        const data = await response.json();

        if (data.messages?.length) {
          setMessages(data.messages);
        }
      } catch (error) {
        console.error("Could not load chat history:", error);
      }
    }

    loadHistory();
  }, [slug]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanQuestion = question.trim();

    if (!cleanQuestion || loading) return;

    setError("");
    setQuestion("");

    setMessages((previous) => [
      ...previous,
      { role: "user", content: cleanQuestion },
    ]);

    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug,
          question: cleanQuestion,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not send your message.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: data.answer },
      ]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex h-[80vh] max-w-3xl flex-col overflow-hidden rounded-xl border bg-white shadow-sm">
      <header
        className="p-4 text-white"
        style={{ backgroundColor: primaryColor || "#2563eb" }}
      >
        <h1 className="text-lg font-semibold">{chatbotName}</h1>
        <p className="text-sm opacity-90">Ask us anything.</p>
      </header>

      <section
        className="flex-1 space-y-4 overflow-y-auto bg-gray-50 p-4"
        aria-live="polite"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${
              message.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "text-white"
                  : "border bg-white text-gray-900"
              }`}
              style={
                message.role === "user"
                  ? { backgroundColor: primaryColor || "#2563eb" }
                  : undefined
              }
            >
              {message.content}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-sm text-gray-500">
            {chatbotName} is thinking...
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </section>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t p-3">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Write your question..."
          maxLength={2000}
          disabled={loading}
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm text-gray-900"
        />

        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="rounded-lg px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
          style={{ backgroundColor: primaryColor || "#2563eb" }}
        >
          Send
        </button>
      </form>
    </main>
  );
}