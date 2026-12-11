export function passesLuhn(value) {
  const digits = String(value).replace(/\D/g, '');
  if (!/^\d{15,16}$/.test(digits)) return false;
  let sum = 0;
  for (let index = digits.length - 1, position = 0; index >= 0; index -= 1, position += 1) {
    let digit = Number(digits[index]);
    if (position % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export const CARD_RULES = {
  cardName: (value) => {
    if (!value.trim()) return 'Cardholder name is required.';
    if (value.trim().length < 3) return 'Enter full name as on card.';
    return '';
  },
  cardNumber: (value) => passesLuhn(value) ? '' : 'Enter a valid 15 or 16-digit card number.',
  expiry: (value, now = new Date()) => {
    const match = value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!match) return 'Enter expiry as MM/YY.';
    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) return 'Card has expired.';
    return '';
  },
  cvv: (value) => !value ? 'CVV is required.' : /^\d{3,4}$/.test(value) ? '' : 'Enter a 3 or 4-digit CVV.',
};

export const UPI_RULES = {
  upiId: (value) => !value.trim() ? 'UPI ID is required.' : /^[\w.-]{2,}@[\w.-]{2,}$/.test(value.trim()) ? '' : 'Enter a valid UPI ID (e.g. name@upi).',
};
