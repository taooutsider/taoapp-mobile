/**
 * Expo build configuration. Expo CLI loads standard .env files; keep local values in
 * .env.local and configure your own EAS environment for cloud builds.
 * Values under `extra` are bundled into the client and are NOT secrets. Never put
 * signing credentials, SENTRY_AUTH_TOKEN, or privileged server keys there.
 */

const brand = require('./brand.config.js');

const optionalEnv = name => process.env[name]?.trim() || undefined;

// Environment detection
const APP_ENV = optionalEnv('APP_ENV') || 'development';
const TAO_NETWORK = optionalEnv('TAO_NETWORK') || 'finney';
const APP_ATTEST_ENVIRONMENT =
    optionalEnv('APP_ATTEST_ENVIRONMENT') ||
    (APP_ENV === 'development' ? 'development' : 'production');

if (!['development', 'preview', 'production'].includes(APP_ENV)) {
    throw new Error('APP_ENV must be development, preview, or production.');
}

if (!['finney', 'testnet'].includes(TAO_NETWORK)) {
    throw new Error(`TAO_NETWORK must be one of: finney, testnet. Received: ${TAO_NETWORK}`);
}

if (!['development', 'production'].includes(APP_ATTEST_ENVIRONMENT)) {
    throw new Error('APP_ATTEST_ENVIRONMENT must be development or production.');
}

// Cloud services belong to the deployer. A clone neither reports to the upstream Sentry
// project nor downloads upstream over-the-air updates. Updates require both your own EAS
// project and an explicit opt-in; merely enabling push notifications must not enable OTA.
const EAS_PROJECT_ID = optionalEnv('EAS_PROJECT_ID');
const EAS_UPDATE_ENABLED = optionalEnv('EAS_UPDATE_ENABLED') || 'false';
if (EAS_PROJECT_ID && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(EAS_PROJECT_ID)) {
    throw new Error('EAS_PROJECT_ID must be your Expo project UUID.');
}
if (!['true', 'false'].includes(EAS_UPDATE_ENABLED)) {
    throw new Error('EAS_UPDATE_ENABLED must be true or false.');
}
if (EAS_UPDATE_ENABLED === 'true' && !EAS_PROJECT_ID) {
    throw new Error('EAS_UPDATE_ENABLED=true requires your own EAS_PROJECT_ID.');
}

const SENTRY_ORG = optionalEnv('SENTRY_ORG');
const SENTRY_PROJECT = optionalEnv('SENTRY_PROJECT');
if (Boolean(SENTRY_ORG) !== Boolean(SENTRY_PROJECT)) {
    throw new Error('Set both SENTRY_ORG and SENTRY_PROJECT to enable Sentry build uploads.');
}

// App Transport Security stays on in every build. Local-network RPC is reached through
// the local-networking exception; there is no NSAllowsArbitraryLoads bypass.
const allowsLocalCleartext = APP_ENV !== 'production';

const APP_LINK_DOMAIN = brand.APP_LINK_DOMAIN;
const APP_LINK_PATH = brand.APP_LINK_PATH;
const iosAppLinkDomains =
    APP_ENV === 'production'
        ? [`applinks:${APP_LINK_DOMAIN}`]
        : [`applinks:${APP_LINK_DOMAIN}`, `applinks:${APP_LINK_DOMAIN}?mode=developer`];

const watchBundleId = `${brand.APP_BUNDLE_ID}.watchkitapp`;

module.exports = ({ config }) => ({
    ...config,
    name: brand.APP_NAME,
    slug: brand.APP_SLUG,
    scheme: brand.APP_SCHEME,
    owner: optionalEnv('EXPO_OWNER'),
    version: '1.0.0',
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: {
        backgroundColor: brand.SPLASH_BACKGROUND,
    },
    plugins: [
        'expo-font',
        'expo-sharing',
        [
            'expo-splash-screen',
            {
                image: './assets/splash-icon.png',
                backgroundColor: brand.SPLASH_BACKGROUND,
                imageWidth: 180,
                resizeMode: 'contain',
            },
        ],
        ...(SENTRY_ORG && SENTRY_PROJECT
            ? [['@sentry/react-native', { organization: SENTRY_ORG, project: SENTRY_PROJECT }]]
            : []),
        [
            'expo-notifications',
            {
                icon: './assets/notification-icon.png',
                color: brand.SPLASH_BACKGROUND,
                defaultChannel: 'push',
            },
        ],
        [
            'expo-local-authentication',
            {
                faceIDPermission: `Allow ${brand.APP_NAME} to use Face ID to unlock the app.`,
            },
        ],
        [
            'expo-secure-store',
            {
                faceIDPermission: `Allow ${brand.APP_NAME} to use Face ID to unlock the app.`,
            },
        ],
        './plugins/withAndroidIconAliases',
        [
            'expo-alternate-app-icons',
            [
                {
                    name: 'Dev',
                    ios: './assets/icon-dev.png',
                    android: {
                        foregroundImage: './assets/icon-dev-android-foreground.png',
                        backgroundColor: brand.ICON_BACKGROUND,
                    },
                },
            ],
        ],
        ...(brand.ENABLE_APPLE_WATCH ? ['./plugins/withAppleWatch'] : []),
        './plugins/withMinSdk',
        './plugins/withSentryPrivacy',
        [
            'react-native-ble-plx',
            {
                neverForLocation: true,
                isBackgroundEnabled: false,
                bluetoothAlwaysPermission: `Allow ${brand.APP_NAME} to connect to your Ledger over Bluetooth.`,
            },
        ],
        [
            'expo-camera',
            {
                cameraPermission: `Allow ${brand.APP_NAME} to use the camera to scan QR codes, such as addresses and wallet backups.`,
                microphonePermission: false,
                recordAudioAndroid: false,
            },
        ],
    ],
    ios: {
        supportsTablet: true,
        ...(optionalEnv('APPLE_TEAM_ID') ? { appleTeamId: optionalEnv('APPLE_TEAM_ID') } : {}),
        bundleIdentifier: brand.APP_BUNDLE_ID,
        entitlements: {
            'com.apple.developer.devicecheck.appattest-environment': APP_ATTEST_ENVIRONMENT,
        },
        associatedDomains: iosAppLinkDomains,
        buildNumber: optionalEnv('IOS_BUILD_NUMBER') || '1',
        infoPlist: {
            ITSAppUsesNonExemptEncryption: false,
            RCTAsyncStorageExcludeFromBackup: true,
            UIBackgroundModes: ['remote-notification'],
            NSAppTransportSecurity: { NSAllowsLocalNetworking: true },
            NSFaceIDUsageDescription: `Allow ${brand.APP_NAME} to use Face ID to unlock the app.`,
            NSLocalNetworkUsageDescription: `Allow ${brand.APP_NAME} to connect to a custom Subtensor RPC on your local network.`,
        },
    },
    android: {
        adaptiveIcon: {
            foregroundImage: './assets/icon.png',
            backgroundColor: brand.ICON_BACKGROUND,
        },
        package: brand.APP_ANDROID_PACKAGE,
        ...(optionalEnv('GOOGLE_SERVICES_JSON')
            ? { googleServicesFile: optionalEnv('GOOGLE_SERVICES_JSON') }
            : {}),
        allowBackup: false,
        usesCleartextTraffic: allowsLocalCleartext,
        blockedPermissions: [
            'android.permission.READ_MEDIA_IMAGES',
            'android.permission.READ_EXTERNAL_STORAGE',
        ],
        intentFilters: [
            {
                action: 'VIEW',
                data: [{ scheme: brand.APP_SCHEME }],
                category: ['BROWSABLE', 'DEFAULT'],
            },
            {
                action: 'VIEW',
                autoVerify: true,
                data: [{ scheme: 'https', host: APP_LINK_DOMAIN, pathPrefix: APP_LINK_PATH }],
                category: ['BROWSABLE', 'DEFAULT'],
            },
        ],
    },
    web: {
        favicon: './assets/favicon.png',
    },
    extra: {
        appEnv: APP_ENV,
        taoNetwork: TAO_NETWORK,
        apiBaseUrl: optionalEnv('API_BASE_URL') || 'http://localhost:8000',
        notificationsApiUrl: optionalEnv('NOTIFICATIONS_API_URL') || '',
        taoApiKey: optionalEnv('TAO_API_KEY') || '',
        mcpServerUrl: optionalEnv('MCP_SERVER_URL') || 'http://localhost:8080',
        walletConnectProjectId: optionalEnv('WALLETCONNECT_PROJECT_ID') || '',
        sentryDsn: optionalEnv('SENTRY_DSN') || '',
        enableAppleWatch: brand.ENABLE_APPLE_WATCH,
        enableWalletConnect: brand.ENABLE_WALLETCONNECT,
        enableSavant: brand.ENABLE_SAVANT,
        eas: {
            ...(EAS_PROJECT_ID ? { projectId: EAS_PROJECT_ID } : {}),
            build: {
                experimental: {
                    ios: {
                        appExtensions: brand.ENABLE_APPLE_WATCH
                            ? [
                                  {
                                      targetName: 'TAOapp Watch App',
                                      bundleIdentifier: watchBundleId,
                                      parentBundleIdentifier: brand.APP_BUNDLE_ID,
                                      entitlements: {
                                          'com.apple.security.application-groups': [
                                              `group.${watchBundleId}`,
                                          ],
                                      },
                                  },
                                  {
                                      targetName: 'TAOapp Watch Widgets',
                                      bundleIdentifier: `${watchBundleId}.widgets`,
                                      parentBundleIdentifier: watchBundleId,
                                      entitlements: {
                                          'com.apple.security.application-groups': [
                                              `group.${watchBundleId}`,
                                          ],
                                      },
                                  },
                              ]
                            : [],
                    },
                },
            },
        },
    },
    runtimeVersion: {
        policy: 'fingerprint',
    },
    updates:
        EAS_UPDATE_ENABLED === 'true'
            ? { enabled: true, url: `https://u.expo.dev/${EAS_PROJECT_ID}` }
            : { enabled: false },
});
