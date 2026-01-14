import { Hono } from "hono";
import type { ApiResponse, KtpResponse } from "../types.js";
import { extractTextFromImage } from "../utils/ocr.js";
import { parseKtpData } from "../utils/llm-groq.js";

const ktp = new Hono();

/**
 * POST /upload-ktp
 * Upload KTP image and extract structured data
 */
ktp.post("/upload-ktp", async (c) => {
  try {
    // Parse multipart form data
    const body = await c.req.parseBody();
    const file = body["file"];

    // Validate file exists
    if (!file) {
      const response: ApiResponse = {
        success: false,
        error: "No file provided. Please upload a file with field name 'file'.",
      };
      return c.json(response, 400);
    }

    // Validate file is a File/Blob
    if (!(file instanceof File)) {
      const response: ApiResponse = {
        success: false,
        error: "Invalid file format.",
      };
      return c.json(response, 400);
    }

    // Validate file is an image
    if (!file.type.startsWith("image/")) {
      const response: ApiResponse = {
        success: false,
        error: "File must be an image (JPEG, PNG, etc.).",
      };
      return c.json(response, 400);
    }

    console.log(`Processing KTP image: ${file.name} (${file.size} bytes)`);

    // Convert File/Blob to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Step 1: Extract text using OCR
    console.log("Extracting text via OCR...");
    const ocrText = await extractTextFromImage(buffer);
    console.log("OCR completed. Extracted text length:", ocrText.length);

    // Step 2: Parse OCR text using LLM
    console.log("Parsing KTP data via LLM...");
    const ktpResponse = await parseKtpData(ocrText);
    console.log("Parsing completed.");
    console.log(`Token usage - Prompt: ${ktpResponse.tokenUsage.promptTokens}, Completion: ${ktpResponse.tokenUsage.completionTokens}, Total: ${ktpResponse.tokenUsage.totalTokens}`);

    // Return success response
    const response: ApiResponse<KtpResponse> = {
      success: true,
      content: ktpResponse,
    };
    return c.json(response, 200);

  } catch (error) {
    console.error("Error processing KTP:", error);
    
    const response: ApiResponse = {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
    return c.json(response, 500);
  }
});

export default ktp;
