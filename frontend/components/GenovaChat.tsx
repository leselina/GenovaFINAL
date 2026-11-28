
"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type GenovaChatProps = {
  vepData: Record<string, unknown>;
  clinvarData: Record<string, unknown>;
};

export default function GenovaChat({
  vepData,
  clinvarData,
}: GenovaChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage() {
    const question = input.trim();

    if (!question || loading) return;

    const conversation: Message[] = [
      ...messages,
      { role: "user", content: question },
    ];

    setMessages(conversation);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/explore/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vep_data: vepData,
          clinvar_data: clinvarData,
          conversation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Genova could not respond.");
      }

      setMessages([
        ...conversation,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border p-5">
      <h2 className="mb-2 text-xl font-semibold">Chat with Genova</h2>
      <p className="mb-4 text-sm text-gray-500">
        Ask follow-up questions about your genetic variant and its annotations.
      </p>

      <div className="mb-4 max-h-96 space-y-4 overflow-y-auto">
        {messages.length === 0 && (
          <p className="text-sm text-gray-500">
            Try asking: "Can you explain the biological consequence of this variant?"
          </p>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`rounded-lg p-3 ${
              message.role === "user"
                ? "ml-8 bg-blue-100 text-gray-900"
                : "mr-8 bg-gray-100 text-gray-900"
            }`}
          >
            <p className="mb-1 text-xs font-semibold">
              {message.role === "user" ? "You" : "Genova"}
            </p>
            <p className="whitespace-pre-wrap text-sm">
              {message.content}
            </p>
          </div>
        ))}

        {loading && (
          <p className="text-sm text-gray-500">Genova is thinking...</p>
        )}
      </div>

      {error && (
        <p className="mb-3 text-sm text-red-600">{error}</p>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void sendMessage();
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask Genova a question..."
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm"
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </section>
  );
}
