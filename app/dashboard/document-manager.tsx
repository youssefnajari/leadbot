
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/utils/supabase/client";

import {
  processUploadedDocument,
} from "./document-actions";

import {
  deleteDocument,
} from "./document-actions";

type Document = {
  id: string;
  file_name: string;
  status: string;
  created_at: string;
};

export default function DocumentManager({
  businessId,
  documents,
}: {
  businessId: string;
  documents: Document[];
}) {
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  async function uploadDocument(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setMessage("");

    const allowedExtensions = ["pdf", "docx", "txt"];

    const extension = file.name
      .split(".")
      .pop()
      ?.toLowerCase();

    if (!extension || !allowedExtensions.includes(extension)) {
      setMessage("Only PDF, DOCX and TXT files are supported.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024 || file.size === 0) {
      setMessage("File must be between 1 byte and 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      setMessage("Uploading document...");

      const supabase = createClient();

      const safeName = file.name.replace(
        /[^a-zA-Z0-9._-]/g,
        "_"
      );

      const storagePath =
        `${businessId}/${crypto.randomUUID()}-${safeName}`;

      // Upload original file directly to Storage
      const { error: uploadError } = await supabase
        .storage
        .from("business-documents")
        .upload(storagePath, file, {
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      setMessage("Processing document with Gemini...");

      // Process document on the server
      const result = await processUploadedDocument(
        storagePath,
        file.name,
        file.size,
        file.type
      );

      if (result.error) {
        // Remove uploaded file if processing failed
        await supabase.storage
          .from("business-documents")
          .remove([storagePath]);

        throw new Error(result.error);
      }

      setMessage("Document uploaded and processed successfully!");

      router.refresh();

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Upload failed"
      );
    } finally {
      event.target.value = "";
    }
  }

  function handleDelete(documentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this document?"
    );

    if (!confirmed) return;

    startTransition(async () => {
      const result = await deleteDocument(documentId);

      setMessage(
        result.error ?? "Document deleted successfully!"
      );

      router.refresh();
    });
  }

  return (
    <section className="border rounded-xl p-6 my-8">

      <h2 className="text-xl font-semibold mb-2">
        Knowledge Base Documents
      </h2>

      <p className="text-gray-600 mb-5">
        Upload documents that your chatbot will use
        to answer business questions.
      </p>

      <div className="border-2 border-dashed rounded-xl p-8 text-center">

        <input
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={uploadDocument}
          disabled={isPending}
          className="block w-full"
        />

        <p className="text-sm text-gray-500 mt-3">
          PDF, DOCX or TXT — Maximum 5 MB per file.
        </p>

      </div>

      {message && (
        <p className="mt-4 text-sm" aria-live="polite">
          {message}
        </p>
      )}

      <h3 className="font-semibold mt-8 mb-4">
        Uploaded Documents ({documents.length}/10)
      </h3>

      {documents.length === 0 ? (
        <p className="text-gray-500">
          You haven't uploaded any documents yet.
        </p>
      ) : (

        <div className="space-y-3">

          {documents.map((document) => (

            <div
              key={document.id}
              className="border rounded-lg p-4 flex flex-wrap justify-between items-center gap-3"
            >

              <div>
                <p className="font-medium break-all">
                  {document.file_name}
                </p>

                <p className="text-sm text-gray-500">
                  Status: {document.status}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(document.id)}
                disabled={isPending}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>

            </div>

          ))}

        </div>
      )}

    </section>
  );
}
