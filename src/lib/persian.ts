import { format, formatDistanceToNow } from "date-fns";

// ============================================
// Number Formatting
// ============================================

export function formatNumber(num: number): string {
  return num.toLocaleString("en-US");
}

// Backward-compatible aliases
export const toPersianDigits = (value: string | number): string => String(value);
export const toEnglishDigits = (value: string): string => value;
export const formatPersianNumber = formatNumber;
export const toPersianNumber = formatNumber;

// ============================================
// Date Formatting
// ============================================

export function formatPersianDate(date: Date | number): string {
  return format(date, "MMMM d, yyyy");
}

export function formatPersianDateTime(date: Date | number): string {
  return format(date, "MMMM d, yyyy 'at' HH:mm");
}

export function formatRelativeTime(date: Date | number): string {
  return formatDistanceToNow(date, { addSuffix: true });
}

// ============================================
// Phone Number
// ============================================

const PHONE_REGEX = /^\+?[\d\s\-()]{7,15}$/;

export function validateIranianMobile(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-()]/g, "");
  return PHONE_REGEX.test(cleaned);
}

export function formatIranianMobile(phone: string): string {
  const cleaned = phone.replace(/[\s\-()]/g, "");
  return cleaned;
}

// ============================================
// Card Number (generic)
// ============================================

export function validateBankCard(card: string): boolean {
  const cleaned = card.replace(/[\s-]/g, "");
  if (!/^\d{13,19}$/.test(cleaned)) return false;

  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i]);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
}

export function formatBankCard(card: string): string {
  const cleaned = card.replace(/[\s-]/g, "");
  const groups = cleaned.match(/.{1,4}/g);
  if (!groups) return card;
  return groups.join(" ");
}
