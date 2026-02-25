export function normalizePhone(input: string): string {
  return (input ?? "").replace(/\D/g, "");
}

export function last4Digits(phoneNormalized: string): string {
  return phoneNormalized.slice(-4);
}

export function maskPhone(phoneNormalized: string): string {
  if (phoneNormalized.length < 7) return phoneNormalized;
  return `${phoneNormalized.slice(0, 3)}-${phoneNormalized.slice(3, 7)}-${phoneNormalized.slice(7)}`;
}
