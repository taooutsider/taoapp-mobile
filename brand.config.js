/**
 * Tao Outsider identity. `app.config.js` reads this at build time; the app reads
 * `src/config/brand.ts`, which must stay in lockstep with these values.
 */
const optionalEnv = name => process.env[name]?.trim() || undefined;

const APP_NAME = 'Tao Outsider';
const APP_SLUG = 'tao-outsider';
const APP_SCHEME = 'tao-outsider';
const APP_BUNDLE_ID = optionalEnv('APP_BUNDLE_ID') || 'com.taooutsider.app.dev';
const APP_ANDROID_PACKAGE = optionalEnv('APP_ANDROID_PACKAGE') || 'com.taooutsider.app.dev';
const APP_LINK_DOMAIN = 'app.taooutsider.com';
const APP_LINK_PATH = '/wc';
const LEGAL_ORIGIN = `https://${APP_LINK_DOMAIN}`;
const ENABLE_APPLE_WATCH = optionalEnv('ENABLE_APPLE_WATCH') || 'false';
const ENABLE_WALLETCONNECT = optionalEnv('ENABLE_WALLETCONNECT') || 'false';
const ENABLE_SAVANT = optionalEnv('ENABLE_SAVANT') || 'false';

if (!['true', 'false'].includes(ENABLE_APPLE_WATCH)) {
    throw new Error('ENABLE_APPLE_WATCH must be true or false.');
}
if (!['true', 'false'].includes(ENABLE_WALLETCONNECT)) {
    throw new Error('ENABLE_WALLETCONNECT must be true or false.');
}
if (!['true', 'false'].includes(ENABLE_SAVANT)) {
    throw new Error('ENABLE_SAVANT must be true or false.');
}

module.exports = {
    APP_NAME,
    APP_SLUG,
    APP_SCHEME,
    APP_BUNDLE_ID,
    APP_ANDROID_PACKAGE,
    APP_LINK_DOMAIN,
    APP_LINK_PATH,
    LEGAL_ORIGIN,
    ENABLE_APPLE_WATCH: ENABLE_APPLE_WATCH === 'true',
    ENABLE_WALLETCONNECT: ENABLE_WALLETCONNECT === 'true',
    ENABLE_SAVANT: ENABLE_SAVANT === 'true',
    SPLASH_BACKGROUND: '#050507',
    ICON_BACKGROUND: '#050507',
};
