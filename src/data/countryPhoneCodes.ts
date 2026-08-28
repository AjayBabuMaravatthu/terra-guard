import { CountryPhoneConfig } from '../types';

export const COUNTRY_PHONE_CODES: CountryPhoneConfig[] = [
  { code: 'IN', dialCode: '+91', name: 'India', flag: '🇮🇳', sampleFormat: '98765 43210' },
  { code: 'US', dialCode: '+1', name: 'United States & Canada', flag: '🇺🇸', sampleFormat: '(555) 019-2834' },
  { code: 'CH', dialCode: '+41', name: 'Switzerland', flag: '🇨🇭', sampleFormat: '79 123 45 67' },
  { code: 'JP', dialCode: '+81', name: 'Japan', flag: '🇯🇵', sampleFormat: '90-1234-5678' },
  { code: 'PE', dialCode: '+51', name: 'Peru', flag: '🇵🇪', sampleFormat: '987 654 321' },
  { code: 'CL', dialCode: '+56', name: 'Chile', flag: '🇨🇱', sampleFormat: '9 1234 5678' },
  { code: 'CO', dialCode: '+57', name: 'Colombia', flag: '🇨🇴', sampleFormat: '300 123 4567' },
  { code: 'NP', dialCode: '+977', name: 'Nepal', flag: '🇳🇵', sampleFormat: '984-1234567' },
  { code: 'BT', dialCode: '+975', name: 'Bhutan', flag: '🇧🇹', sampleFormat: '17 123 456' },
  { code: 'GB', dialCode: '+44', name: 'United Kingdom', flag: '🇬🇧', sampleFormat: '7911 123456' },
  { code: 'AU', dialCode: '+61', name: 'Australia', flag: '🇦🇺', sampleFormat: '412 345 678' },
  { code: 'UG', dialCode: '+256', name: 'Uganda', flag: '🇺🇬', sampleFormat: '772 123456' },
  { code: 'KE', dialCode: '+254', name: 'Kenya', flag: '🇰🇪', sampleFormat: '712 345678' },
  { code: 'DE', dialCode: '+49', name: 'Germany', flag: '🇩🇪', sampleFormat: '151 23456789' },
  { code: 'FR', dialCode: '+33', name: 'France', flag: '🇫🇷', sampleFormat: '6 12 34 56 78' },
  { code: 'IT', dialCode: '+39', name: 'Italy', flag: '🇮🇹', sampleFormat: '320 123 4567' },
  { code: 'AT', dialCode: '+43', name: 'Austria', flag: '🇦🇹', sampleFormat: '664 1234567' },
  { code: 'ID', dialCode: '+62', name: 'Indonesia', flag: '🇮🇩', sampleFormat: '812-3456-7890' },
  { code: 'PH', dialCode: '+63', name: 'Philippines', flag: '🇵🇭', sampleFormat: '917 123 4567' },
  { code: 'NZ', dialCode: '+64', name: 'New Zealand', flag: '🇳🇿', sampleFormat: '21 123 4567' },
  { code: 'MX', dialCode: '+52', name: 'Mexico', flag: '🇲🇽', sampleFormat: '55 1234 5678' },
  { code: 'BR', dialCode: '+55', name: 'Brazil', flag: '🇧🇷', sampleFormat: '11 98765-4321' },
  { code: 'ZA', dialCode: '+27', name: 'South Africa', flag: '🇿🇦', sampleFormat: '82 123 4567' },
  { code: 'CN', dialCode: '+86', name: 'China', flag: '🇨🇳', sampleFormat: '138 0013 8000' },
  { code: 'KR', dialCode: '+82', name: 'South Korea', flag: '🇰🇷', sampleFormat: '10-1234-5678' },
  { code: 'AE', dialCode: '+971', name: 'United Arab Emirates', flag: '🇦🇪', sampleFormat: '50 123 4567' },
  { code: 'SA', dialCode: '+966', name: 'Saudi Arabia', flag: '🇸🇦', sampleFormat: '50 123 4567' },
  { code: 'SG', dialCode: '+65', name: 'Singapore', flag: '🇸🇬', sampleFormat: '9123 4567' },
  { code: 'PK', dialCode: '+92', name: 'Pakistan', flag: '🇵🇰', sampleFormat: '300 1234567' },
  { code: 'BD', dialCode: '+880', name: 'Bangladesh', flag: '🇧🇩', sampleFormat: '1712-345678' }
];

export const DEFAULT_USER: {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  country: string;
  countryFlag: string;
  role: 'CITIZEN' | 'FIRST_RESPONDER' | 'DISASTER_COMMANDER' | 'SHELTER_COORDINATOR';
  organization: string;
  isVerified: boolean;
  createdAt: string;
} = {
  id: 'USER-IND-9102',
  username: 'col_rajesh_verma',
  fullName: 'Col. Rajesh Verma',
  email: 'r.verma@sdma.gov.in',
  phoneCountryCode: '+91',
  phoneNumber: '98450 12890',
  country: 'India',
  countryFlag: '🇮🇳',
  role: 'DISASTER_COMMANDER',
  organization: 'State Disaster Management Authority (SDMA) Sikkim & NDRF',
  isVerified: true,
  createdAt: '2026-01-15'
};
