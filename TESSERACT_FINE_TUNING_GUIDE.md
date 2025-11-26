# Fine-Tuning Tesseract for KTP Recognition

## Table of Contents
1. [Overview](#overview)
2. [Quick Wins (No Training Required)](#quick-wins-no-training-required)
3. [Fine-Tuning Existing Model](#fine-tuning-existing-model)
4. [Training From Scratch](#training-from-scratch)
5. [Using Custom Models](#using-custom-models)
6. [Troubleshooting](#troubleshooting)

---

## Overview

### What is Fine-Tuning?

Fine-tuning means taking an existing trained model (`ind.traineddata`) and training it further with KTP-specific data to improve accuracy on Indonesian ID cards.

### Why Fine-Tune for KTP?

- ✅ Better recognition of KTP-specific terms (NIK, RT/RW, etc.)
- ✅ Improved accuracy for Indonesian place names
- ✅ Better handling of KTP layout and formatting
- ✅ Reduced common OCR errors (0/O, 1/I, S/5)

### Approaches Comparison

| Method | Difficulty | Time | Accuracy Gain | Recommended |
|--------|-----------|------|---------------|-------------|
| Character Whitelist | Easy | 5 min | +5-10% | ✅ Start here |
| Custom Dictionary | Medium | 1 hour | +10-15% | ✅ Recommended |
| Fine-Tuning | Hard | 8-24 hours | +15-25% | For production |
| Train From Scratch | Expert | 2-7 days | +20-30% | Advanced users |

---

## Quick Wins (No Training Required)

### 1. Character Whitelist

Limit Tesseract to only characters found on KTP cards.

```typescript
// src/utils/ocr-config.ts
export const KTP_CHARACTER_WHITELIST = 
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +  // Uppercase letters
  'abcdefghijklmnopqrstuvwxyz' +  // Lowercase letters
  '0123456789' +                  // Numbers
  ' .,:/-';                       // Special characters on KTP

// Usage in ocr.ts
const result = await Tesseract.recognize(image, 'ind', {
  tessedit_char_whitelist: KTP_CHARACTER_WHITELIST,
});
```

**Benefit**: Prevents misreading characters that don't exist on KTP (e.g., @, #, $, %, etc.)

### 2. Custom KTP Dictionary

Create a list of words commonly found on KTP.

```typescript
// src/utils/ktp-dictionary.ts
export const KTP_DICTIONARY = [
  // KTP Headers/Labels
  'PROVINSI', 'KABUPATEN', 'KOTA', 'NIK', 'Nama', 'Tempat', 'Tgl', 'Lahir',
  'Jenis', 'Kelamin', 'Gol', 'Darah', 'Alamat', 'RT', 'RW', 'Kel', 'Desa',
  'Kecamatan', 'Agama', 'Status', 'Perkawinan', 'Pekerjaan', 
  'Kewarganegaraan', 'Berlaku', 'Hingga', 'SEUMUR', 'HIDUP',
  
  // Gender
  'LAKI-LAKI', 'PEREMPUAN', 'LAKI', 'LAKI-', '-LAKI',
  
  // Religion
  'ISLAM', 'KRISTEN', 'KATOLIK', 'HINDU', 'BUDDHA', 'KHONGHUCU',
  
  // Marital Status
  'BELUM', 'KAWIN', 'CERAI', 'HIDUP', 'MATI',
  
  // Common Occupations
  'BELUM', 'BEKERJA', 'MENGURUS', 'RUMAH', 'TANGGA', 'PELAJAR',
  'MAHASISWA', 'KARYAWAN', 'SWASTA', 'WIRASWASTA', 'WIRAUSAHA',
  'PEDAGANG', 'PETANI', 'NELAYAN', 'PNS', 'TNI', 'POLRI',
  'PENSIUNAN', 'GURU', 'DOSEN', 'DOKTER', 'BIDAN', 'PERAWAT',
  
  // Nationality
  'WNI', 'WNA', 'INDONESIA',
  
  // Indonesian Provinces (34 provinces)
  'ACEH', 'SUMATERA', 'UTARA', 'SELATAN', 'BARAT', 'TENGAH', 'TIMUR',
  'RIAU', 'KEPULAUAN', 'JAMBI', 'BENGKULU', 'LAMPUNG', 'BANGKA', 'BELITUNG',
  'JAKARTA', 'DKI', 'JAWA', 'BANTEN', 'YOGYAKARTA', 'DIY',
  'BALI', 'NUSA', 'TENGGARA', 'NTB', 'NTT',
  'KALIMANTAN', 'KALBAR', 'KALTENG', 'KALSEL', 'KALTIM', 'KALTARA',
  'SULAWESI', 'SULUT', 'SULTENG', 'SULSEL', 'SULTRA', 'GORONTALO', 'SULBAR',
  'MALUKU', 'PAPUA', 'PAPBAR', 'MALUT',
  
  // Common Cities
  'BANDUNG', 'SURABAYA', 'MEDAN', 'SEMARANG', 'MAKASSAR', 'PALEMBANG',
  'TANGERANG', 'DEPOK', 'BEKASI', 'BOGOR', 'BATAM', 'PEKANBARU',
  
  // Common Districts/Areas
  'MENTENG', 'KEBAYORAN', 'CILANDAK', 'TEBET', 'KEMANG', 'SENAYAN',
];

// Save dictionary to file
export function createDictionaryFile() {
  const fs = require('fs');
  fs.writeFileSync('./tessdata/ktp.user-words', KTP_DICTIONARY.join('\n'));
}
```

### 3. Post-Processing Error Correction

Fix common OCR mistakes programmatically.

```typescript
// src/utils/ocr-post-process.ts

/**
 * Common OCR errors and their corrections
 */
const OCR_ERROR_CORRECTIONS: Record<string, string> = {
  // Common character confusions
  'N1K': 'NIK',
  'NAma': 'Nama',
  'A1amat': 'Alamat',
  'Lahir': 'Lahir',
  'Jenis': 'Jenis',
  'Ke1amin': 'Kelamin',
  'Go1': 'Gol',
  
  // Numbers confused with letters
  'WN1': 'WNI',
  '0arah': 'Darah',
  'Status': 'Status',
  'Kecarnatan': 'Kecamatan',
  
  // Gender
  'LAKI-LAK1': 'LAKI-LAKI',
  'PEREMPUAN': 'PEREMPUAN',
  'IAKI-LAKI': 'LAKI-LAKI',
  
  // Common words
  'KAB0PATEN': 'KABUPATEN',
  'WIRA5WASTA': 'WIRASWASTA',
  'MAHASI5WA': 'MAHASISWA',
  'PEIAJAR': 'PELAJAR',
  'PENGUN3URAN': 'PENGURUSAN',
  
  // Places
  'JAWA': 'JAWA',
  'SUMATERA': 'SUMATERA',
  'KALIMANTAN': 'KALIMANTAN',
  'SUIAWESI': 'SULAWESI',
};

/**
 * NIK validation and correction
 */
function correctNIK(nik: string): string {
  // Remove non-digits
  let cleaned = nik.replace(/[^0-9]/g, '');
  
  // NIK should be exactly 16 digits
  if (cleaned.length === 16) {
    return cleaned;
  }
  
  // Try to fix common OCR errors in NIK
  let fixed = nik
    .replace(/O/g, '0')  // O -> 0
    .replace(/I/g, '1')  // I -> 1
    .replace(/l/g, '1')  // l -> 1
    .replace(/S/g, '5')  // S -> 5
    .replace(/B/g, '8')  // B -> 8
    .replace(/G/g, '6')  // G -> 6
    .replace(/Z/g, '2'); // Z -> 2
  
  cleaned = fixed.replace(/[^0-9]/g, '');
  
  return cleaned.length === 16 ? cleaned : nik;
}

/**
 * Post-process OCR text to fix common errors
 */
export function postProcessOCR(text: string): string {
  let processed = text;
  
  // Apply corrections
  for (const [error, correction] of Object.entries(OCR_ERROR_CORRECTIONS)) {
    processed = processed.replace(new RegExp(error, 'g'), correction);
  }
  
  // Fix NIK specifically
  const nikMatch = processed.match(/NIK[:\s]*([0-9OILSBGZ]{16})/i);
  if (nikMatch && nikMatch[1]) {
    const correctedNIK = correctNIK(nikMatch[1]);
    processed = processed.replace(nikMatch[1], correctedNIK);
  }
  
  return processed;
}
```

---

## Fine-Tuning Existing Model

### Prerequisites

```bash
# System requirements
- Ubuntu 20.04+ (or WSL2 on Windows)
- 8GB RAM minimum
- 20GB free disk space
- Python 3.8+

# Install dependencies
sudo apt-get update
sudo apt-get install -y \
  tesseract-ocr \
  libtesseract-dev \
  libleptonica-dev \
  pkg-config \
  libpng-dev \
  libjpeg-dev \
  libtiff-dev \
  zlib1g-dev \
  git \
  make \
  g++
```

### Step 1: Install Tesstrain

```bash
# Clone tesstrain repository
git clone https://github.com/tesseract-ocr/tesstrain.git
cd tesstrain

# Install Python dependencies
pip3 install -r requirements.txt
```

### Step 2: Prepare Training Data

#### Directory Structure

```
tesstrain/
└── data/
    └── ktp-ground-truth/
        ├── ktp_001.png
        ├── ktp_001.gt.txt
        ├── ktp_002.png
        ├── ktp_002.gt.txt
        ├── ktp_003.png
        ├── ktp_003.gt.txt
        └── ... (minimum 50 samples, 200+ recommended)
```

#### Ground Truth Format

Each `.gt.txt` file must contain the **exact text** from the corresponding image:

```text
# Example: ktp_001.gt.txt
PROVINSI DKI JAKARTA
KOTA JAKARTA SELATAN

NIK : 3174012801950001

Nama : BUDI SANTOSO
Tempat/Tgl Lahir : JAKARTA, 28-01-1995
Jenis Kelamin : LAKI-LAKI  Gol. Darah : O
Alamat : JL. KEMANG RAYA NO. 123
    RT/RW : 005/002
    Kel/Desa : BANGKA
    Kecamatan : MAMPANG PRAPATAN
Agama : ISLAM
Status Perkawinan : BELUM KAWIN
Pekerjaan : KARYAWAN SWASTA
Kewarganegaraan : WNI
Berlaku Hingga : SEUMUR HIDUP
```

**Important Rules:**
- ✅ Exact spacing and line breaks
- ✅ Exact punctuation
- ✅ Exact capitalization
- ✅ Include all visible text
- ❌ No additional comments or labels

#### Creating Ground Truth Files

**Option A: Manual Transcription** (Most Accurate)
```bash
# Open image and type exactly what you see
nano data/ktp-ground-truth/ktp_001.gt.txt
```

**Option B: Use Existing OCR + Manual Correction**
```bash
# Generate initial transcription
tesseract ktp_001.png stdout -l ind > ktp_001.gt.txt

# Manually correct errors
nano ktp_001.gt.txt
```

**Option C: Use Annotation Tool**
```bash
# Install VGG Image Annotator (VIA)
# Or use: https://github.com/opencv/cvat
```

### Step 3: Download Base Model

```bash
# Download Indonesian base model (tessdata_best)
cd tesstrain
mkdir -p usr/share/tessdata

wget https://github.com/tesseract-ocr/tessdata_best/raw/main/ind.traineddata \
  -O usr/share/tessdata/ind.traineddata
```

### Step 4: Fine-Tune the Model

```bash
# Fine-tune from Indonesian model
make training \
  MODEL_NAME=ktp_indonesia \
  START_MODEL=ind \
  TESSDATA=usr/share/tessdata \
  GROUND_TRUTH_DIR=data/ktp-ground-truth \
  MAX_ITERATIONS=10000 \
  EPOCHS=100 \
  LEARNING_RATE=0.0001

# This will take 8-24 hours depending on:
# - Number of training samples
# - Hardware (CPU/GPU)
# - Iterations and epochs
```

### Step 5: Generate Trained Data File

```bash
# Create the .traineddata file
make traineddata MODEL_NAME=ktp_indonesia

# Output will be in:
# data/ktp_indonesia.traineddata
```

### Step 6: Test the Model

```bash
# Test with a sample KTP image
tesseract test_ktp.jpg stdout \
  -l ktp_indonesia \
  --tessdata-dir data

# Compare with original model
tesseract test_ktp.jpg stdout \
  -l ind \
  --tessdata-dir usr/share/tessdata
```

### Step 7: Evaluate Accuracy

```bash
# Run evaluation on test set
make evaluation \
  MODEL_NAME=ktp_indonesia \
  GROUND_TRUTH_DIR=data/ktp-test-set

# Check Character Error Rate (CER)
# Good: CER < 2%
# Excellent: CER < 1%
```

---

## Training From Scratch

### When to Train From Scratch?

- You have 1000+ labeled KTP images
- You want maximum customization
- You need to support unusual KTP formats
- Fine-tuning doesn't give desired results

### Process Overview

```bash
# 1. Prepare training data (same as fine-tuning)
# 2. Generate font samples
make training \
  MODEL_NAME=ktp_scratch \
  TESSDATA=usr/share/tessdata \
  GROUND_TRUTH_DIR=data/ktp-ground-truth \
  MAX_ITERATIONS=50000

# Note: No START_MODEL parameter = train from scratch
# Training time: 2-7 days
```

### Advanced Configuration

```bash
# Create training config file
cat > training_config.txt << EOF
# Network architecture
net_spec=[1,36,0,1 Ct3,3,16 Mp3,3 Lfys48 Lfx96 Lrx96 Lfx192 O1c\`echo $num_classes\`]

# Learning parameters
learning_rate=0.0001
momentum=0.9
adam_beta=0.999

# Training parameters
max_iterations=50000
debug_interval=1000
target_error_rate=0.01
EOF

# Use custom config
make training \
  MODEL_NAME=ktp_custom \
  START_MODEL=ind \
  CONFIG_FILE=training_config.txt
```

---

## Using Custom Models

### Option 1: Local Model Path

```typescript
// src/utils/ocr.ts
const result = await Tesseract.recognize(
  image,
  'ktp_indonesia', // Your custom model name
  {
    langPath: './tessdata_custom', // Path to your .traineddata file
  }
);
```

### Option 2: Host on CDN

```bash
# Upload to your server/CDN
aws s3 cp ktp_indonesia.traineddata \
  s3://your-bucket/tessdata/

# Use in code
const result = await Tesseract.recognize(
  image,
  'ktp_indonesia',
  {
    langPath: 'https://your-cdn.com/tessdata',
  }
);
```

### Option 3: Bundle with Application

```bash
# Copy to public directory
cp ktp_indonesia.traineddata public/tessdata/

# Update build configuration
# package.json
{
  "files": [
    "public/tessdata/*.traineddata"
  ]
}
```

---

## Optimization Tips

### 1. Combine Multiple Models

```typescript
// Use both Indonesian and custom KTP model
const result = await Tesseract.recognize(
  image,
  'ind+ktp_indonesia', // Combine models
  {
    langPath: './tessdata_custom',
  }
);
```

### 2. Model Ensemble

```typescript
// Run multiple models and compare results
const results = await Promise.all([
  Tesseract.recognize(image, 'ind'),
  Tesseract.recognize(image, 'ktp_indonesia'),
]);

// Choose result with higher confidence
const bestResult = results.reduce((best, current) =>
  current.data.confidence > best.data.confidence ? current : best
);
```

### 3. Incremental Training

```bash
# Add new training data and retrain
make training \
  MODEL_NAME=ktp_indonesia_v2 \
  START_MODEL=ktp_indonesia \  # Start from previous version
  GROUND_TRUTH_DIR=data/ktp-new-samples
```

---

## Troubleshooting

### Low Accuracy After Training

**Problem**: CER > 5%

**Solutions**:
1. ✅ Check ground truth files for errors
2. ✅ Increase training samples (need 200+ minimum)
3. ✅ Reduce learning rate (0.0001 → 0.00001)
4. ✅ Increase iterations (10000 → 50000)
5. ✅ Improve image preprocessing

### Training Takes Too Long

**Problem**: Training stuck or very slow

**Solutions**:
1. ✅ Reduce MAX_ITERATIONS
2. ✅ Use fewer training samples initially
3. ✅ Use GPU acceleration (if available)
4. ✅ Start with fine-tuning instead of training from scratch

### Model File Too Large

**Problem**: `.traineddata` file > 100MB

**Solutions**:
1. ✅ Use compact network architecture
2. ✅ Reduce character set (use whitelist)
3. ✅ Compress with `gzip`
4. ✅ Use tessdata_fast as base instead of tessdata_best

### Poor Performance on Specific Fields

**Problem**: NIK recognition is poor, but names are good

**Solutions**:
1. ✅ Add more NIK-specific training data
2. ✅ Use character whitelist for numbers: `0123456789`
3. ✅ Train separate model for numeric fields
4. ✅ Implement post-processing for NIK validation

---

## Benchmarking

### Testing Framework

```typescript
// src/utils/benchmark.ts
import { extractTextFromImage } from './ocr';
import { readFile } from 'fs/promises';

interface BenchmarkResult {
  image: string;
  extractedText: string;
  expectedText: string;
  accuracy: number;
  confidence: number;
  processingTime: number;
}

async function benchmarkModel(
  testImages: string[],
  groundTruthFiles: string[]
): Promise<BenchmarkResult[]> {
  const results: BenchmarkResult[] = [];
  
  for (let i = 0; i < testImages.length; i++) {
    const startTime = Date.now();
    
    const buffer = await readFile(testImages[i]);
    const extracted = await extractTextFromImage(buffer);
    const expected = await readFile(groundTruthFiles[i], 'utf-8');
    
    const accuracy = calculateAccuracy(extracted, expected);
    const processingTime = Date.now() - startTime;
    
    results.push({
      image: testImages[i],
      extractedText: extracted,
      expectedText: expected,
      accuracy,
      confidence: 0, // From OCR result
      processingTime,
    });
  }
  
  return results;
}

function calculateAccuracy(extracted: string, expected: string): number {
  // Levenshtein distance or Character Error Rate
  const distance = levenshteinDistance(extracted, expected);
  return 1 - (distance / Math.max(extracted.length, expected.length));
}
```

---

## Resources

### Official Documentation
- [Tesseract Training Documentation](https://tesseract-ocr.github.io/tessdoc/Training-Tesseract.html)
- [Tesstrain Repository](https://github.com/tesseract-ocr/tesstrain)
- [Tessdata Best Models](https://github.com/tesseract-ocr/tessdata_best)

### Tools
- [VGG Image Annotator (VIA)](https://www.robots.ox.ac.uk/~vgg/software/via/)
- [CVAT - Computer Vision Annotation Tool](https://github.com/opencv/cvat)
- [Label Studio](https://labelstud.io/)

### Communities
- [Tesseract Forum](https://groups.google.com/g/tesseract-ocr)
- [Stack Overflow - Tesseract](https://stackoverflow.com/questions/tagged/tesseract)
- [GitHub Issues](https://github.com/tesseract-ocr/tesseract/issues)

---

## Quick Start Checklist

### For Quick Improvements (Today)
- [ ] Implement character whitelist
- [ ] Create KTP dictionary
- [ ] Add post-processing corrections
- [ ] Test on sample KTP images

### For Fine-Tuning (This Week)
- [ ] Collect 50+ KTP images
- [ ] Create ground truth files
- [ ] Set up tesstrain environment
- [ ] Run fine-tuning process
- [ ] Test and evaluate results

### For Production (This Month)
- [ ] Collect 200+ diverse KTP samples
- [ ] Create comprehensive test set
- [ ] Fine-tune and optimize model
- [ ] Benchmark against baseline
- [ ] Deploy custom model
- [ ] Monitor accuracy in production

---

## Expected Results

| Approach | Setup Time | Accuracy Improvement | Maintenance |
|----------|-----------|---------------------|-------------|
| Character Whitelist | 10 min | +5-10% | None |
| Custom Dictionary | 1 hour | +10-15% | Update occasionally |
| Fine-Tuning | 1-2 days | +15-25% | Retrain quarterly |
| Train From Scratch | 1 week | +20-30% | Retrain monthly |

**Recommendation**: Start with character whitelist and dictionary (quick wins), then proceed to fine-tuning if you need higher accuracy.

---

## Next Steps

1. Implement quick wins first (see section above)
2. Collect KTP training data while using quick wins
3. Set up training environment when you have 50+ samples
4. Fine-tune the model
5. Deploy and monitor performance
6. Continuously improve with more training data

Good luck with your fine-tuning! 🚀
