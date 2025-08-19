import { getDialCodeFromCountryCode } from '@/constants/countries';

export const getFullName = (
  firstName: string | null | undefined,
  lastName: string | null | undefined,
) => {
  return `${firstName || ''} ${lastName || ''}`.trim();
};

export const enumToLabel = (str?: string | null) => {
  if (!str) return '';
  return str
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase());
};

export const getFullPhoneNumber = (
  countryCode: string,
  phoneNumber: string,
) => {
  return `${getDialCodeFromCountryCode(countryCode)}${phoneNumber}`.replace(
    /[^\d]/g,
    '',
  );
};

export const generatePermalink = (str: string) => {
  return str
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-'); // Replace multiple hyphens with a single hyphen
};

/**
 * Compares two strings and returns true if they are the same
 * @description This function will return true if both strings are falsey or if they are the same
 * @param str1 - The first string to compare
 * @param str2 - The second string to compare
 * @returns true if the strings are the same, false otherwise
 */
export const compareString = (
  str1: string | null | undefined,
  str2: string | null | undefined,
) => {
  if (!str1 && !str2) return true;
  return str1 === str2;
};

export const formatRankChange = (change: number) => {
  if (change > 0) return `${change} ↑`;
  if (change < 0) return `${Math.abs(change)} ↓`;
  return '0';
};

export function cleanDomain(domain: string): string {
  if (!domain) return domain;

  return domain
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '');
}
