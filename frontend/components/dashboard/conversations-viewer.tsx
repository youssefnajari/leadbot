"use client";

import { useState } from "react";

type Message = {
  id: string;
  role: string;
  content: string;
  created_at: string;
};

type Conversation = {
  id: string;
  created_at: string;
  messages: Message[];
};

export default function ConversationsViewer({
  conversations,
}: {
  conversations: Conversation[];
}) {
  const [selectedId, setSelectedId] = useState<string | null>(
    conversations[0]?.id ?? null
  );

  if (conversations.length === 0) {
    return (
      <p className="text-gray-500 text-sm">
        No conversations yet.
      </p>
    );
  }

  const selected =
    conversations.find((c) => c.id === selectedId) ?? conversations[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Liste des conversations */}
      <div className="border rounded-lg divide-y max-h-96 overflow-y-auto">
        {conversations.map((conv, index) => {
          const isSelected = conv.id === selected.id;
          const firstUserMsg = conv.messages.find((m) => m.role === "user");

          return (
            <button
              key={conv.id}
              type="button"
              onClick={() => setSelectedId(conv.id)}
              className={`w-full text-left p-3 transition ${
                isSelected ? "bg-blue-50 font-medium" : "hover:bg-gray-50"
              }`}
            >
              <div className="text-sm">
                Conversation #{conversations.length - index}
              </div>
              <div className="text-xs text-gray-500 truncate mt-1">
                {firstUserMsg?.content || "No messages"}
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {new Date(conv.created_at).toLocaleString()} ·{" "}
                {conv.messages.length} msgs
              </div>
            </button>
          );
        })}
      </div>

      {/* Détail de la conversation sélectionnée */}
      <div className="md:col-span-2 border rounded-lg p-4 max-h-96 overflow-y-auto space-y-3 bg-gray-50">
        {selected.messages.length === 0 ? (
          <p className="text-sm text-gray-500">No messages in this conversation.</p>
        ) : (
          selected.messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-3 rounded-lg text-sm ${
                msg.role === "user"
                  ? "bg-blue-600 text-white ml-8"
                  : "bg-white border mr-8"
              }`}
            >
              <div className="text-xs opacity-75 mb-1 font-medium">
                {msg.role === "user" ? "Visitor" : "Chatbot"}
              </div>
              <p className="whitespace-pre-wrap">{msg.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}