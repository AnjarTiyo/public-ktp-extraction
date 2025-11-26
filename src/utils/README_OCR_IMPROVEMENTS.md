# Quick OCR Improvements - Ready to Use

This directory contains ready-to-use utilities for improving OCR accuracy without training a custom model.

## Files

1. **`ktp-dictionary.ts`** - KTP-specific dictionary and error corrections
2. **`ocr-post-process.ts`** - Post-processing utilities to fix OCR errors
3. **`ocr.ts`** - Main OCR function with preprocessing (already implemented)

## Usage

### Option 1: Add Post-Processing (Recommended)

Update your `src/utils/ocr.ts` to use post-processing:

```typescript
import { postProcessOCR } from './ocr-post-process.js';

export async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  // ... existing OCR code ...
  
  const text = result.data.text.trim();
  
  // Add post-processing
  const processedText = postProcessOCR(text);
  
  return processedText;
}
```

### Option 2: Add Character Whitelist

Update `src/utils/ocr.ts` to limit characters:

```typescript
import { KTP_CHARACTER_WHITELIST } from './ktp-dictionary.js';

const result = await Tesseract.recognize(
  preprocessed,
  'ind',
  {
    langPath: 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_best/main',
    // Add this line:
    tessedit_char_whitelist: KTP_CHARACTER_WHITELIST,
    logger: (m) => {
      if (m.status === 'recognizing text') {
        console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
      }
    },
  }
);
```

### Option 3: Use Both (Best Results)

Combine preprocessing, character whitelist, and post-processing:

```typescript
import sharp from "sharp";
import Tesseract from "tesseract.js";
import { KTP_CHARACTER_WHITELIST } from './ktp-dictionary.js';
import { postProcessOCR } from './ocr-post-process.js';

async function preprocessImage(buffer: Buffer): Promise<Buffer> {
  // ... existing preprocessing code ...
}

export async function extractTextFromImage(imageBuffer: Buffer): Promise<string> {
  const preprocessed = await preprocessImage(imageBuffer);

  const result = await Tesseract.recognize(
    preprocessed,
    'ind',
    {
      langPath: 'https://raw.githubusercontent.com/tesseract-ocr/tessdata_best/main',
      tessedit_char_whitelist: KTP_CHARACTER_WHITELIST, // ← Add this
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    }
  );

  const text = result.data.text.trim();
  const processedText = postProcessOCR(text); // ← Add this

  console.log(`✓ Extracted ${processedText.length} characters with confidence: ${result.data.confidence.toFixed(1)}%`);
  return processedText;
}
```

## Utilities Available

### NIK Correction
```typescript
import { correctNIK, validateNIK } from './ocr-post-process.js';

const rawNIK = "317401280I950001"; // OCR mistake: I instead of 1
const correctedNIK = correctNIK(rawNIK);
console.log(correctedNIK); // "3174012801950001"

const isValid = validateNIK(correctedNIK);
console.log(isValid); // true
```

### Text Correction
```typescript
import { correctCommonErrors } from './ocr-post-process.js';

const rawText = "KARYAWAN SW ASTA"; // OCR error
const corrected = correctCommonErrors(rawText);
console.log(corrected); // "KARYAWAN SWASTA"
```

### Full Post-Processing
```typescript
import { postProcessOCR } from './ocr-post-process.js';

const ocrText = `
N1K: 317401280I950001
NAma: BUDI SANTOSO
Pekerjaan: KARYAWAN SW ASTA
`;

const processed = postProcessOCR(ocrText);
console.log(processed);
// NIK: 3174012801950001
// Nama: BUDI SANTOSO
// Pekerjaan: KARYAWAN SWASTA
```

## Expected Improvements

| Feature | Accuracy Gain | Implementation Time |
|---------|---------------|---------------------|
| Character Whitelist | +5-10% | 2 minutes |
| Post-Processing | +10-15% | 5 minutes |
| Both Combined | +15-20% | 10 minutes |

## Testing

Test with a sample KTP image:

```bash
# Start server
bun run dev

# Test upload
curl -X POST http://localhost:3000/upload-ktp \
  -F "file=@test-ktp.jpg"
```

## Next Steps

1. ✅ Implement character whitelist (quick win)
2. ✅ Add post-processing (better accuracy)
3. Test with real KTP images
4. Collect metrics on improvements
5. When ready: Follow full fine-tuning guide in `TESSERACT_FINE_TUNING_GUIDE.md`

## Troubleshooting

### Character whitelist causes errors
Remove or modify the whitelist to include missing characters.

### Post-processing removes valid text
Check `OCR_ERROR_CORRECTIONS` in `ktp-dictionary.ts` and adjust.

### NIK still incorrect
The NIK validation in `ocr-post-process.ts` may need tuning for edge cases.

## Contributing

Add more common errors to `ktp-dictionary.ts`:
- `OCR_ERROR_CORRECTIONS` - Add pattern → correction mappings
- `KTP_DICTIONARY` - Add commonly used words on KTP
- `KTP_CHARACTER_WHITELIST` - Adjust if needed

---

**Ready to improve accuracy?** Start with Option 1 (post-processing) for immediate gains!
