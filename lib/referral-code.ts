export function generateReferralCode(): string {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 10)
}
