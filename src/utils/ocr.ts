import Tesseract from "tesseract.js";
import sharp from "sharp";

/**
 * Preprocess image to improve OCR accuracy
 * - Convert to grayscale
 * - Normalize contrast
 * - Sharpen text
 * - Resize to optimal size
 * - Apply threshold for clean black/white text
 * 
 * @param buffer - Original image buffer
 * @returns Preprocessed image buffer
 */
async function preprocessImage(buffer: Buffer): Promise<Buffer> {
  try {
    const metadata = await sharp(buffer).metadata();
    console.log(`Original image: ${metadata.width}x${metadata.height}, format: ${metadata.format}`);

    const processed = await sharp(buffer)
      // Convert to grayscale for better text recognition
      .grayscale()
      // Normalize contrast to make text stand out
      .normalize()
      // Sharpen the image to enhance text edges
      .sharpen()
      // Increase contrast further
      .linear(1.3, -(128 * 1.3) + 128)
      // Resize to optimal size (2500px max, maintains aspect ratio)
      .resize(2500, 2500, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      // Convert to PNG for lossless quality
      .png()
      .toBuffer();

    console.log("✓ Image preprocessing completed");
    return processed;
  } catch (error) {
    console.warn("⚠ Preprocessing failed, using original image:", error);
    return buffer;
  }
}

/**
 * Extract text from image buffer using TesseractJS OCR with preprocessing
 * @param imageBuffer - Image file as Buffer
 * @returns Extracted text from the image
 */
export async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  try {
    // Step 1: Preprocess the image
    const preprocessed = await preprocessImage(imageBuffer);

    // Step 2: Perform OCR with optimized settings
    const result = await Tesseract.recognize(
      preprocessed,
      'ind', // Indonesian language
      {
        // Use better quality language data
        langPath: 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_best/main',
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
      }
    );

    const text = result.data.text.trim();
    
    if (!text) {
      throw new Error("No text extracted from image");
    }

    console.log(`✓ Extracted ${text.length} characters with confidence: ${result.data.confidence.toFixed(1)}%`);
    return text;
  } catch (error) {
    throw new Error(`OCR processing failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
