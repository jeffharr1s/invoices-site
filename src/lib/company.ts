/**
 * Issuer details shown on invoice letterheads. Override via env in production.
 */
export const company = {
  name: process.env.APP_COMPANY_NAME ?? 'Your Company',
  email: process.env.APP_COMPANY_EMAIL ?? '',
  address: process.env.APP_COMPANY_ADDRESS ?? '',
}
