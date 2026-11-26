
"use client";

import { useState } from "react";
import { createClient } from "@/frontend/supabase/client";

export default function VisitorAuth({
  businessId,
  slug,
}: {
  businessId: string;
  slug: string;
}) {
  const [mode, setMode] = useState<"register" | "login">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setMessage("");

    const supabase = createClient();

    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/chat/${slug}`)}`,
            data: {
              account_type: "visitor",
              business_id: businessId,
            },
          },
        });

        if (error) throw error;

        setMessage(
          "Registration successful! Check your email to verify your account."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) throw error;

        window.location.href = `/chat/${slug}`;
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Authentication failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md w-full mx-auto border rounded-2xl p-6 shadow-sm">

      <h2 className="text-2xl font-semibold mb-2">
        {mode === "register" ? "Create your account" : "Welcome back"}
      </h2>

      <p className="text-gray-500 mb-6">
        {mode === "register"
          ? "Register to start chatting."
          : "Log in to continue your conversation."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block mb-2">
            Email
          </label>

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block mb-2">
            Password
          </label>

          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3"
            placeholder="At least 8 characters"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg p-3 text-white bg-blue-600 disabled:opacity-50"
        >
          {loading
            ? "Please wait..."
            : mode === "register"
              ? "Register"
              : "Log in"}
        </button>

      </form>

      {message && (
        <p className="mt-4 text-sm" aria-live="polite">
          {message}
        </p>
      )}

      <button
        type="button"
        onClick={() => {
          setMode(mode === "register" ? "login" : "register");
          setMessage("");
        }}
        className="mt-6 text-blue-600 hover:underline"
      >
        {mode === "register"
          ? "Already have an account? Log in"
          : "Don't have an account? Register"}
      </button>

    </div>
  );
}
