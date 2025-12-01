export interface KtpData {
  nik: string;
  fullName: string;
  birthDate: string;
  job: string;
  address: string;
  kelurahan: string;
  kecamatan: string;
  kabupaten: string;
  province: string;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface KtpResponse {
  data: KtpData;
  tokenUsage: TokenUsage;
}

export interface ApiResponse<T = any> {
  success: boolean;
  content?: T;
  error?: string;
}
