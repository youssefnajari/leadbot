
"use server";

import { createClient } from "@/backend/supabase/server";
import { extractText } from "@/backend/documents/extract-text";
import { chunkText } from "@/backend/documents/chunk-text";
import { generateEmbedding } from "@/backend/documents/embeddings";
import { revalidatePath } from "next/cache";

const BUCKET = "business-documents";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain",
};

export async function processUploadedDocument(
  storagePath: string,
  fileName: string,
  fileSize: number,
  mimeType: string
) {
  const supabase = await createClient();

  // 1. Authenticate owner
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    return { error: "Authentication required" };
  }

  // 2. Get owner's business
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) {
    return { error: "Business not found" };
  }

  // 3. Validate storage path
  if (!storagePath.startsWith(`${business.id}/`)) {
    return { error: "Invalid document path" };
  }

  // 4. Validate file
  const extension = fileName
    .split(".")
    .pop()
    ?.toLowerCase();

  if (
    !extension ||
    !(extension in ALLOWED_TYPES) ||
    ALLOWED_TYPES[extension] !== mimeType ||
    fileSize <= 0 ||
    fileSize > MAX_FILE_SIZE
  ) {
    return { error: "Invalid file type or size" };
  }

  // 5. Check document count
  const { count, error: countError } = await supabase
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("business_id", business.id);

  if (countError) {
    return { error: "Could not check document limit" };
  }

  if ((count ?? 0) >= 10) {
    return { error: "Maximum 10 documents allowed" };
  }

  // 6. Create database record
  const { data: document, error: insertError } =
    await supabase
      .from("documents")
      .insert({
        business_id: business.id,
        file_name: fileName,
        file_path: storagePath,
        status: "processing",
      })
      .select("id")
      .single();

  if (insertError || !document) {
    return { error: "Could not create document record" };
  }

  try {
    // 7. Download original file from private Storage
    const { data: file, error: downloadError } =
      await supabase.storage
        .from(BUCKET)
        .download(storagePath);

    if (downloadError || !file) {
      throw new Error("Could not download uploaded file");
    }

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    // 8. Extract text
    const text = await extractText(
      buffer,
      fileName
    );

    // 9. Divide text into chunks
    const chunks = chunkText(text, 500, 50);

    if (chunks.length === 0) {
      throw new Error("No text chunks generated");
    }

    // 10. Generate embeddings and save chunks
    // Process in small batches to limit request size.
    const BATCH_SIZE = 10;

    for (
      let i = 0;
      i < chunks.length;
      i += BATCH_SIZE
    ) {
      const batch = chunks.slice(
        i,
        i + BATCH_SIZE
      );

      const rows = [];

      for (const content of batch) {
        const embedding = await generateEmbedding(
          content
        );

        rows.push({
          document_id: document.id,
          business_id: business.id,
          content,
          embedding,
        });
      }

      const { error: chunkError } = await supabase
        .from("document_chunks")
        .insert(rows);

      if (chunkError) {
        throw new Error(
          "Could not save document chunks: " +
          chunkError.message
        );
      }
    }

    // 11. Mark document as ready
    const { error: updateError } = await supabase
      .from("documents")
      .update({ status: "ready" })
      .eq("id", document.id)
      .eq("business_id", business.id);

    if (updateError) {
      throw new Error("Could not update document status");
    }

    revalidatePath("/dashboard");

    return {
      success: true,
      message: "Document processed successfully",
    };

  } catch (error) {
    console.error("Document processing error:", error);

    // Mark failed
    await supabase
      .from("documents")
      .update({ status: "failed" })
      .eq("id", document.id)
      .eq("business_id", business.id);

    // Remove incomplete chunks
    await supabase
      .from("document_chunks")
      .delete()
      .eq("document_id", document.id)
      .eq("business_id", business.id);

    return {
      error:
        error instanceof Error
          ? error.message
          : "Document processing failed",
    };
  }
}

export async function deleteDocument(
  documentId: string
) {
  const supabase = await createClient();

  // Verify authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email_confirmed_at) {
    return { error: "Authentication required" };
  }

  // Find the owner's business
  const { data: business } = await supabase
    .from("businesses")
    .select("id")
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!business) {
    return { error: "Business not found" };
  }

  // Find only a document belonging to this business
  const { data: document, error: findError } =
    await supabase
      .from("documents")
      .select("id, file_path")
      .eq("id", documentId)
      .eq("business_id", business.id)
      .single();

  if (findError || !document) {
    return { error: "Document not found" };
  }

  // Delete original file from Storage
  const { error: storageError } = await supabase
    .storage
    .from("business-documents")
    .remove([document.file_path]);

  if (storageError) {
    return { error: "Could not delete original file" };
  }

  // Delete associated chunks
  const { error: chunksError } = await supabase
    .from("document_chunks")
    .delete()
    .eq("document_id", document.id)
    .eq("business_id", business.id);

  if (chunksError) {
    return { error: "Could not delete document chunks" };
  }

  // Delete document record
  const { error: deleteError } = await supabase
    .from("documents")
    .delete()
    .eq("id", document.id)
    .eq("business_id", business.id);

  if (deleteError) {
    return { error: "Could not delete document record" };
  }

  revalidatePath("/dashboard");

  return { success: true };
}
