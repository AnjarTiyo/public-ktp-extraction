# Test KTP Upload API

## Using curl

```bash
# Upload a KTP image
curl -X POST http://localhost:3000/upload-ktp \
  -F "file=@./path/to/your/ktp-image.jpg" \
  | jq '.'
```

## Using JavaScript/Fetch

```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const response = await fetch('http://localhost:3000/upload-ktp', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log(result);
```

## Using Bun

```typescript
const file = Bun.file("./path/to/ktp-image.jpg");
const formData = new FormData();
formData.append("file", file);

const response = await fetch("http://localhost:3000/upload-ktp", {
  method: "POST",
  body: formData,
});

const result = await response.json();
console.log(result);
```

## Expected Response

### Success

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

### Error - No file provided

```json
{
  "success": false,
  "error": "No file provided. Please upload a file with field name 'file'."
}
```

### Error - Invalid file type

```json
{
  "success": false,
  "error": "File must be an image (JPEG, PNG, etc.)."
}
```

### Error - Processing failed

```json
{
  "success": false,
  "error": "OCR processing failed: [error details]"
}
```
