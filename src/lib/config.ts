/** Site-wide constants. Everything personal that appears in more than one place lives here. */
/** Impressum details (§ 5 DDG). Add address lines here and they appear in the Impressum window; empty lines are not shown. */
export const LEGAL: { address: string[]; phone: string } = { address: [], phone: '' }

export const SITE = {
  name: 'Berkay Geyik',
  email: 'berkaygeyik16@gmail.com',
  github: 'https://github.com/berkaygeyik',
  linkedin: 'https://www.linkedin.com/in/berkay-geyik-8367551a3/',
  cvEn: '/cv/Berkay_Geyik_Resume.pdf',
  cvDe: '/cv/Berkay_Geyik_Lebenslauf.pdf',
  toxicMan: 'https://yusufketen.com/toxic-man/',
} as const
