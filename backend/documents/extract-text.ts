
import pdf from "pdf-parse";
import mammoth from "mammoth";

export async function extractText(
  buffer: Buffer,
  fileName: string
): Promise<string> {

  const extension = fileName
    .split(".")
    .pop()
    ?.toLowerCase();

  let extractedText = "";

  if (extension === "pdf") {
    const result = await pdf(buffer);
    extractedText = result.text;
  }

  else if (extension === "docx") {
    const result = await mammoth.extractRawText({
      buffer,
    });

    extractedText = result.value;
  }

  else if (extension === "txt") {
    extractedText = buffer.toString("utf-8");
  }

  else {
    throw new Error("Unsupported document format");
  }

  // Remove unnecessary spaces and empty lines
  extractedText = extractedText
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!extractedText) {
    throw new Error(
      "No readable text found in this document"
    );
  }

  return extractedText;
}
