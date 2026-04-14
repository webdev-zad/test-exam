export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-PH', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(date));
}

export function formatShortDate(date: Date | string): string {
  return new Intl.DateTimeFormat('en-PH', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date));
}

export function calculateAge(birthDate: Date | string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function getAgeGroup(age: number): string {
  if (age < 1) return 'Infant';
  if (age <= 12) return 'Child';
  if (age <= 17) return 'Youth';
  if (age <= 59) return 'Adult';
  return 'Senior Citizen';
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export function generateBarangayCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'BRGY-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export function numberToWords(num: number): string {
  if (num === 0) return 'zero';
  const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

  function convert(n: number): string {
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
    if (n < 1000) return ones[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + convert(n % 100) : '');
    if (n < 1000000) return convert(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + convert(n % 1000) : '');
    return convert(Math.floor(n / 1000000)) + ' million' + (n % 1000000 ? ' ' + convert(n % 1000000) : '');
  }

  const pesos = Math.floor(num);
  const centavos = Math.round((num - pesos) * 100);
  let result = convert(pesos) + ' pesos';
  if (centavos > 0) result += ' and ' + convert(centavos) + ' centavos';
  return result.charAt(0).toUpperCase() + result.slice(1);
}

export const PUROKS = ['Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5', 'Purok 6', 'Purok 7'];

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  CLEARANCE: 'Barangay Clearance',
  RESIDENCY: 'Certificate of Residency',
  INDIGENCY: 'Certificate of Indigency',
  GOOD_MORAL: 'Certificate of Good Moral Character',
  BUSINESS_PERMIT_ENDORSEMENT: 'Business Permit Endorsement',
  COHABITATION: 'Certificate of Cohabitation',
  GUARDIANSHIP: 'Certificate of Guardianship',
};

export const DOCUMENT_TYPE_PREFIX: Record<string, string> = {
  CLEARANCE: 'CLR',
  RESIDENCY: 'RES',
  INDIGENCY: 'IND',
  GOOD_MORAL: 'GMC',
  BUSINESS_PERMIT_ENDORSEMENT: 'BPE',
  COHABITATION: 'COH',
  GUARDIANSHIP: 'GRD',
};

export const COMMON_PURPOSES = [
  'Employment',
  'School Requirement',
  'Business Permit Application',
  'Bank Requirement',
  'Travel Requirement',
  'Government ID Application',
  'Legal Purposes',
  'Loan Application',
  'Scholarship Application',
  'Other',
];
