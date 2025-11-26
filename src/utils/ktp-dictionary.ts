/**
 * KTP-specific dictionary and configurations for improved OCR accuracy
 */

/**
 * Character whitelist - only characters found on KTP cards
 */
export const KTP_CHARACTER_WHITELIST =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +
  'abcdefghijklmnopqrstuvwxyz' +
  '0123456789' +
  ' .,:/-()';

/**
 * Common words and phrases found on Indonesian KTP cards
 */
export const KTP_DICTIONARY = [
  // KTP Headers/Labels
  'PROVINSI',
  'KABUPATEN',
  'KOTA',
  'NIK',
  'Nama',
  'Tempat',
  'Tgl',
  'Lahir',
  'Jenis',
  'Kelamin',
  'Gol',
  'Darah',
  'Alamat',
  'RT',
  'RW',
  'Kel',
  'Desa',
  'Kelurahan',
  'Kecamatan',
  'Agama',
  'Status',
  'Perkawinan',
  'Pekerjaan',
  'Kewarganegaraan',
  'Berlaku',
  'Hingga',
  'SEUMUR',
  'HIDUP',
  'REPUBLIK',
  'INDONESIA',

  // Gender
  'LAKI-LAKI',
  'LAKI',
  'PEREMPUAN',

  // Blood Type
  'A',
  'B',
  'AB',
  'O',

  // Religion
  'ISLAM',
  'KRISTEN',
  'KATOLIK',
  'HINDU',
  'BUDDHA',
  'KONGHUCU',
  'KHONGHUCU',

  // Marital Status
  'BELUM',
  'KAWIN',
  'CERAI',
  'HIDUP',
  'MATI',

  // Common Occupations
  'BELUM BEKERJA',
  'MENGURUS RUMAH TANGGA',
  'PELAJAR',
  'MAHASISWA',
  'KARYAWAN SWASTA',
  'WIRASWASTA',
  'WIRAUSAHA',
  'PEDAGANG',
  'PETANI',
  'NELAYAN',
  'PNS',
  'TNI',
  'POLRI',
  'PENSIUNAN',
  'GURU',
  'DOSEN',
  'DOKTER',
  'BIDAN',
  'PERAWAT',
  'PEGAWAI',
  'HONORER',
  'BURUH',
  'TANI',

  // Nationality
  'WNI',
  'WNA',

  // Indonesian Provinces (34 provinces)
  'ACEH',
  'SUMATERA UTARA',
  'SUMATERA BARAT',
  'SUMATERA SELATAN',
  'RIAU',
  'KEPULAUAN RIAU',
  'JAMBI',
  'BENGKULU',
  'LAMPUNG',
  'BANGKA BELITUNG',
  'DKI JAKARTA',
  'JAWA BARAT',
  'JAWA TENGAH',
  'JAWA TIMUR',
  'BANTEN',
  'YOGYAKARTA',
  'BALI',
  'NUSA TENGGARA BARAT',
  'NUSA TENGGARA TIMUR',
  'KALIMANTAN BARAT',
  'KALIMANTAN TENGAH',
  'KALIMANTAN SELATAN',
  'KALIMANTAN TIMUR',
  'KALIMANTAN UTARA',
  'SULAWESI UTARA',
  'SULAWESI TENGAH',
  'SULAWESI SELATAN',
  'SULAWESI TENGGARA',
  'GORONTALO',
  'SULAWESI BARAT',
  'MALUKU',
  'MALUKU UTARA',
  'PAPUA',
  'PAPUA BARAT',

  // Common abbreviations
  'DKI',
  'DIY',
  'NTB',
  'NTT',
  'KALBAR',
  'KALTENG',
  'KALSEL',
  'KALTIM',
  'KALTARA',
  'SULUT',
  'SULTENG',
  'SULSEL',
  'SULTRA',
  'SULBAR',
  'MALUT',
  'PAPBAR',

  // Major Cities
  'JAKARTA',
  'BANDUNG',
  'SURABAYA',
  'MEDAN',
  'SEMARANG',
  'MAKASSAR',
  'PALEMBANG',
  'TANGERANG',
  'DEPOK',
  'BEKASI',
  'BOGOR',
  'BATAM',
  'PEKANBARU',
  'PADANG',
  'MALANG',
  'DENPASAR',
  'BALIKPAPAN',
  'SAMARINDA',
  'BANJARMASIN',
  'PONTIANAK',
  'MANADO',
  'YOGYAKARTA',
];

/**
 * Common OCR errors and their corrections
 */
export const OCR_ERROR_CORRECTIONS: Record<string, string> = {
  // Headers
  'N1K': 'NIK',
  'NAma': 'Nama',
  'A1amat': 'Alamat',
  'Tempat': 'Tempat',
  'Lahir': 'Lahir',
  'Jenis': 'Jenis',
  'Ke1amin': 'Kelamin',
  'Go1': 'Gol',
  '0arah': 'Darah',

  // Gender
  'LAKI-LAK1': 'LAKI-LAKI',
  'IAKI-LAKI': 'LAKI-LAKI',
  'LAK1-LAKI': 'LAKI-LAKI',
  'PEREMPUAN': 'PEREMPUAN',
  'PEREMPUAH': 'PEREMPUAN',

  // Common words
  'KAB0PATEN': 'KABUPATEN',
  'KECAMATAN': 'KECAMATAN',
  'KELURAHAH': 'KELURAHAN',
  'WIRA5WASTA': 'WIRASWASTA',
  'MAHASI5WA': 'MAHASISWA',
  'PEIAJAR': 'PELAJAR',
  'KARYAWAN': 'KARYAWAN',
  'SW ASTA': 'SWASTA',

  // Nationality
  'WN1': 'WNI',
  'WNl': 'WNI',

  // Places
  'JAWA': 'JAWA',
  'SUMATERA': 'SUMATERA',
  'KALIMANTAN': 'KALIMANTAN',
  'SUIAWESI': 'SULAWESI',
  'SULAVVESI': 'SULAWESI',

  // Common
  'SEUMUR': 'SEUMUR',
  'H1DUP': 'HIDUP',
  'HIDUP': 'HIDUP',
  'BERLAKU': 'BERLAKU',
  'H1NGGA': 'HINGGA',
};
