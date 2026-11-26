"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { saveChatbotImage } from "@/backend/actions/business";
import { createClient } from "@/frontend/supabase/client";

const CHATBOT_IMAGE_BUCKET = "chatbot-images";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Props = {
  businessId: string;
  imageUrl: string | null;
};

export default function ChatbotImageUpload({
  businessId,
  imageUrl,
}: Props) {
  const [currentImageUrl, setCurrentImageUrl] = useState(imageUrl);
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  async function handleUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const extension = IMAGE_EXTENSIONS[file.type];
    if (!extension) {
      setMessage("Choose a JPG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
      setMessage("The image must be between 1 byte and 2 MB.");
      event.target.value = "";
      return;
    }

    const supabase = createClient();
    const uploadPath = `${businessId}/${crypto.randomUUID()}.${extension}`;
    let uploaded = false;
    let saved = false;

    setIsUploading(true);
    setMessage("Uploading image...");

    try {
      const { error: uploadError } = await supabase.storage
        .from(CHATBOT_IMAGE_BUCKET)
        .upload(uploadPath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      uploaded = true;
      const result = await saveChatbotImage(uploadPath);

      if ("error" in result) {
        throw new Error(result.error);
      }

      saved = true;
      setCurrentImageUrl(result.imageUrl);
      setMessage("Chatbot image updated.");
      router.refresh();
    } catch (error) {
      if (uploaded && !saved) {
        const { error: cleanupError } = await supabase.storage
          .from(CHATBOT_IMAGE_BUCKET)
          .remove([uploadPath]);

        if (cleanupError) {
          console.error("Could not remove failed chatbot image upload:", cleanupError);
        }
      }

      setMessage(
        error instanceof Error ? error.message : "Could not upload the image.",
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className="mt-5 border-t border-zinc-200/80 pt-5">
      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
        Chatbot image
      </label>

      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full overflow-hidden border border-zinc-200 bg-zinc-100 shrink-0">
          {currentImageUrl ? (
            <img
              src={currentImageUrl}
              alt="Current chatbot image"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleUpload}
            disabled={isUploading}
            aria-label="Upload chatbot image"
            className="block w-full text-xs text-zinc-600 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-100 file:px-3 file:py-2 file:text-xs file:font-medium file:text-zinc-700 hover:file:bg-zinc-200 disabled:opacity-50"
          />
          <p className="text-[11px] text-zinc-400 mt-1.5">
            JPG, PNG or WebP, up to 2 MB.
          </p>
        </div>
      </div>

      {message && (
        <p className="text-xs text-zinc-500 mt-3" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
