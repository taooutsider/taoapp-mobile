/**
 * Tao Outsider identity for the running app. Build-time copies of these values
 * live in `brand.config.js` so Expo can read them without TypeScript.
 */
export const BRAND = {
    name: 'Tao Outsider',
    slug: 'tao-outsider',
    scheme: 'tao-outsider',
    bundleId: 'com.taooutsider.app.dev',
    domain: 'app.taooutsider.com',
    origin: 'https://app.taooutsider.com',
    legal: {
        terms: 'https://app.taooutsider.com/terms',
        privacy: 'https://app.taooutsider.com/privacy',
        support: 'https://app.taooutsider.com/support',
    },
    social: {
        web: 'https://taooutsider.com',
        x: 'https://x.com/taooutsider',
    },
    palette: {
        obsidian: '#050507',
        obsidianRaised: '#0E0E11',
        graphite: '#1E1E23',
        platinum: '#F4F4F7',
        silver: '#C0C0C8',
        titanium: '#8F8F99',
    },
} as const;

export const APP_NAME = BRAND.name;
