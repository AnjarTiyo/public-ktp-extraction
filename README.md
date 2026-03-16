# Helper Services - KTP OCR Service

Backend service built with Hono + TypeScript + Bun for extracting structured data from Indonesian KTP (ID Card) images.

## Features

- **OCR Processing**: Uses TesseractJS with advanced image preprocessing for higher accuracy
  - Grayscale conversion
  - Contrast normalization
  - Image sharpening
  - Intelligent resizing
- **AI Parsing**: Uses DeepSeek LLM to parse and structure OCR output
- **Type-safe**: Built with TypeScript for type safety
- **Fast**: Powered by Hono framework and Bun runtime
- **Token Tracking**: Monitor LLM API usage and costs

## Prerequisites

- Bun 1.0+ (https://bun.sh)
- DeepSeek API Key

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   bun install
   ```

3. Create `.env` file:
   ```bash
   cp .env.example .env
   ```

4. Add your DeepSeek API key to `.env`:
   ```
   DEEPSEEK_API_KEY=your_api_key_here
   PORT=3000
   GROQ_API_KEY=your_api_key_here //if use GROQ inference
   ```

## Usage

### Development

```bash
bun run dev
```

### Build

```bash
bun run build
```

### Production

```bash
bun start
```

## API Endpoints

### POST /upload-ktp

Upload a KTP image and extract structured data.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: Form data with field name `file` containing the image

**Example using curl:**

```bash
curl -X POST http://localhost:3000/upload-ktp \
  -F "file=@/path/to/ktp-image.jpg"
```

**Response:**

```json
{
  "success": true,
  "data": {
    "data": {
      "nik": "1234567890123456",
      "fullName": "JOHN DOE",
      "job": "KARYAWAN SWASTA",
      "address": "JL. CONTOH NO. 123 RT 001/RW 002",
      "kelurahan": "KELURAHAN MENTENG",
      "kecamatan": "KECAMATAN MENTENG",
      "kabupaten": "JAKARTA PUSAT",
      "province": "DKI JAKARTA"
    },
    "tokenUsage": {
      "promptTokens": 450,
      "completionTokens": 120,
      "totalTokens": 570
    }
  }
}
```

**Error Response:**

```json
{
  "success": false,
  "error": "Error message here"
}
```

### GET /health

Health check endpoint.

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-11-26T10:00:00.000Z"
}
```

## Project Structure

```
src/
  ├── app.ts              # Main application entry point
  ├── routes/
  │   └── ktp.ts         # KTP upload endpoint handler
  ├── utils/
  │   ├── ocr.ts         # TesseractJS OCR wrapper
  │   └── llm.ts         # DeepSeek LLM wrapper
  └── types.ts           # TypeScript type definitions
```

## Technology Stack

- **Bun**: Fast JavaScript runtime and package manager
- **Hono**: Lightweight and fast web framework
- **TypeScript**: Type-safe JavaScript
- **TesseractJS**: OCR engine for text extraction (with tessdata_best)
- **Sharp**: High-performance image preprocessing
- **OpenAI SDK**: For DeepSeek API integration

## Error Handling

The service includes error handling for:
- Missing or invalid files
- Non-image uploads
- OCR processing failures (with automatic fallback to original image)
- LLM parsing failures

## Performance

- Image preprocessing: ~200-400ms
- OCR extraction: ~2-3 seconds (using tessdata_best for accuracy)
- LLM parsing: ~1-2 seconds
- **Total processing time**: ~3-6 seconds per KTP

## Advanced Features

### OCR Preprocessing
All uploaded images are automatically preprocessed to improve OCR accuracy:
- Converted to grayscale
- Contrast normalized
- Sharpened for better text recognition
- Resized to optimal dimensions (max 2500px)

See [OCR_PREPROCESSING.md](OCR_PREPROCESSING.md) for technical details.

### Token Usage Tracking
Monitor LLM costs with detailed token usage in every response:
```json
"tokenUsage": {
  "promptTokens": 450,
  "completionTokens": 120,
  "totalTokens": 570
}
```

See [TOKEN_USAGE.md](TOKEN_USAGE.md) for cost analysis.

## License

MIT
