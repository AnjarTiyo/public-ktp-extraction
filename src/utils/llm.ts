import OpenAI from "openai";
import type { KtpData, KtpResponse } from "../types.js";

const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

const LLM_PROMPT = `You are an expert extraction algorithm for Indonesian KTP (ID Card).
Only extract relevant information from the text.
If you do not know the value of an attribute asked to extract, you may omit the attribute's value.

Extract the following fields in clean JSON:

1. nik: 16-digit National Identity Number (Nomor Induk Kependudukan)
2. fullName: Complete name of the ID card holder as shown on the KTP
3. birthDate: Date of birth in DD-MM-YYYY format (often labeled as "Tempat/Tgl Lahir" or "Lahir"). Extract only the date portion, not the place of birth. Convert to DD-MM-YYYY format if needed.
4. job: Occupation of the card holder. Standardize to common Indonesian job names (e.g., "KARYAWAN SWASTA", "WIRASWASTA", "PNS", "PELAJAR/MAHASISWA", "PEGAWAI SWASTA", etc.)
5. province: Name of the Province in Indonesia. Ensure the province matches correctly with the kabupaten data
6. kabupaten: Name of the Kabupaten/Kota in Indonesia. Verify and correct to match real Kabupaten/Kota names, referring to official administrative divisions based on province data
7. kecamatan: Name of the Kecamatan in Indonesia. Verify and correct to match real Kecamatan names, referring to kabupaten data. If you feel kecamatan name is not present, look for the closest matching valid kecamatan name based on the kabupaten data
8. kelurahan: Name of the Kelurahan in Indonesia (often mentioned as 'Kel/Desa'). Verify and correct to match real Kelurahan names, refer to kecamatan data and select only valid ones. If you feel kelurahan name is not present, look for the closest matching valid kelurahan name based on the kecamatan data
9. address: Street address including RT/RW but WITHOUT kelurahan, kecamatan, or city information


Important rules:
- Fix common OCR errors (0/O, 1/I, 8/B, S/5, G/6)
- Ensure NIK is exactly 16 digits
- Standardize job names to common Indonesian occupations
- Verify that kelurahan, kabupaten, and province are real locations in Indonesia and are geographically consistent
- For address field, only include street name, number, RT/RW - exclude kelurahan and above
- Return ONLY valid JSON, no explanation or additional text

Example output format:
{
  "nik": "1234567890123456",
  "fullName": "NAMA LENGKAP",
  "birthDate": "01-01-1990",
  "job": "KARYAWAN SWASTA",
  "address": "JL. CONTOH NO. 123 RT 001/RW 002",
  "kelurahan": "KELURAHAN MENTENG",
  "kecamatan": "KECAMATAN MENTENG",
  "kabupaten": "JAKARTA PUSAT",
  "province": "DKI JAKARTA"
}`;

/**
 * Parse OCR text into structured KTP data using DeepSeek LLM
 * @param ocrText - Raw text extracted from OCR
 * @returns Structured KTP data with token usage information
 */
export async function parseKtpData(ocrText: string): Promise<KtpResponse> {
  try {
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: LLM_PROMPT,
        },
        {
          role: "user",
          content: ocrText,
        },
      ],
      temperature: 0.1,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No response from LLM");
    }

    const parsed = JSON.parse(content) as KtpData;
    
    // Validate the response has all required fields
    const requiredFields: (keyof KtpData)[] = [
      'nik', 
      'fullName',
      'birthDate',
      'job', 
      'address', 
      'kelurahan',
      'kecamatan',
      'kabupaten', 
      'province'
    ];

    const result: KtpData = {} as KtpData;
    for (const field of requiredFields) {
      result[field] = parsed[field] || "";
    }

    // Extract token usage information
    const tokenUsage = {
      promptTokens: completion.usage?.prompt_tokens || 0,
      completionTokens: completion.usage?.completion_tokens || 0,
      totalTokens: completion.usage?.total_tokens || 0,
    };

    return {
      data: result,
      tokenUsage,
    };
  } catch (error) {
    throw new Error(`LLM parsing failed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
