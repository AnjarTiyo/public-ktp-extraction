/**
 * Post-processing utilities to correct common OCR errors
 */

import { OCR_ERROR_CORRECTIONS } from './ktp-dictionary.js';

/**
 * Fix common character confusions in NIK
 * - O → 0
 * - I/l → 1
 * - S → 5
 * - B → 8
 * - G → 6
 * - Z → 2
 */
export function correctNIK(nik: string): string {
  // Remove any non-alphanumeric characters except spaces
  let cleaned = nik.trim();

  // Apply common OCR error corrections for numbers
  const corrected = cleaned
    .replace(/O/g, '0') // Letter O to zero
    .replace(/o/g, '0') // Lowercase o to zero
    .replace(/I/g, '1') // Letter I to one
    .replace(/l/g, '1') // Lowercase L to one
    .replace(/S/g, '5') // Letter S to five
    .replace(/s/g, '5') // Lowercase s to five
    .replace(/B/g, '8') // Letter B to eight
    .replace(/G/g, '6') // Letter G to six
    .replace(/Z/g, '2') // Letter Z to two
    .replace(/z/g, '2'); // Lowercase z to two

  // Extract only digits
  const digitsOnly = corrected.replace(/[^0-9]/g, '');

  // NIK should be exactly 16 digits
  if (digitsOnly.length === 16) {
    return digitsOnly;
  }

  // Return original if we can't fix it
  return nik;
}

/**
 * Fix common OCR errors in general text
 */
export function correctCommonErrors(text: string): string {
  let processed = text;

  // Apply dictionary corrections
  for (const [error, correction] of Object.entries(OCR_ERROR_CORRECTIONS)) {
    // Case-insensitive replacement
    const regex = new RegExp(error, 'gi');
    processed = processed.replace(regex, correction);
  }

  return processed;
}

/**
 * Extract and correct NIK from OCR text
 */
export function extractAndCorrectNIK(text: string): string | null {
  // Look for NIK pattern: "NIK" followed by colon/space and 16 digits
  const nikPatterns = [
    /NIK[\s:]*([0-9OILSBGZ]{16})/i,
    /NIK[\s:]*([0-9OILSBGZ\s]{16,20})/i,
    /(?:^|\n)([0-9OILSBGZ]{16})(?:\n|$)/m,
  ];

  for (const pattern of nikPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return correctNIK(match[1]);
    }
  }

  return null;
}

/**
 * Validate NIK format
 * Format: PPKKSSDDMMYYXXXX
 * - PP: Province code (2 digits)
 * - KK: Regency code (2 digits)
 * - SS: District code (2 digits)
 * - DD: Birth date (2 digits, +40 for female)
 * - MM: Birth month (2 digits)
 * - YY: Birth year (2 digits)
 * - XXXX: Unique code (4 digits)
 */
export function validateNIK(nik: string): boolean {
  // Must be exactly 16 digits
  if (!/^\d{16}$/.test(nik)) {
    return false;
  }

  // Extract components
  const province = parseInt(nik.substring(0, 2));
  const regency = parseInt(nik.substring(2, 4));
  const district = parseInt(nik.substring(4, 6));
  const day = parseInt(nik.substring(6, 8));
  const month = parseInt(nik.substring(8, 10));
  const year = parseInt(nik.substring(10, 12));

  // Validate province code (11-94)
  if (province < 11 || province > 94) {
    return false;
  }

  // Validate regency code (01-99)
  if (regency < 1 || regency > 99) {
    return false;
  }

  // Validate district code (01-99)
  if (district < 1 || district > 99) {
    return false;
  }

  // Validate day (01-71, where 41-71 represents female)
  const actualDay = day > 40 ? day - 40 : day;
  if (actualDay < 1 || actualDay > 31) {
    return false;
  }

  // Validate month (01-12)
  if (month < 1 || month > 12) {
    return false;
  }

  // Year is valid (any 2-digit number)
  if (year < 0 || year > 99) {
    return false;
  }

  return true;
}

/**
 * Fix common spacing issues in addresses
 */
export function correctAddressSpacing(address: string): string {
  return address
    .replace(/RT\s*\/\s*RW/gi, 'RT/RW')
    .replace(/RT\s*:\s*/gi, 'RT ')
    .replace(/RW\s*:\s*/gi, 'RW ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Comprehensive post-processing for OCR text
 */
export function postProcessOCR(text: string): string {
  // Step 1: Correct common OCR errors
  let processed = correctCommonErrors(text);

  // Step 2: Fix NIK if found
  const nikMatch = processed.match(/NIK[\s:]*([0-9OILSBGZ\s]+)/i);
  if (nikMatch && nikMatch[1]) {
    const correctedNIK = correctNIK(nikMatch[1]);
    processed = processed.replace(nikMatch[1], correctedNIK);
  }

  // Step 3: Fix address spacing
  processed = correctAddressSpacing(processed);

  // Step 4: Normalize whitespace
  processed = processed.replace(/\s+/g, ' ').trim();

  return processed;
}

/**
 * Calculate text similarity (for validation)
 */
export function calculateSimilarity(text1: string, text2: string): number {
  const longer = text1.length > text2.length ? text1 : text2;
  const shorter = text1.length > text2.length ? text2 : text1;

  if (longer.length === 0) {
    return 1.0;
  }

  const distance = levenshteinDistance(longer, shorter);
  return (longer.length - distance) / longer.length;
}

/**
 * Levenshtein distance calculation
 */
function levenshteinDistance(str1: string, str2: string): number {
  const matrix: number[][] = [];

  for (let i = 0; i <= str2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= str1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= str2.length; i++) {
    for (let j = 1; j <= str1.length; j++) {
      if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1, // insertion
          matrix[i - 1][j] + 1 // deletion
        );
      }
    }
  }

  return matrix[str2.length][str1.length];
}
