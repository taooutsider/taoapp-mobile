/**
 * Cleartext transport exists so a developer can point the app at a plain ws:// Subtensor
 * endpoint. It must never ship to production as an app-wide App Transport Security opt-out.
 */

const loadAppConfig = (appEnv: string) => {
    const previousAppEnv = process.env.APP_ENV;
    jest.resetModules();
    process.env.APP_ENV = appEnv;
    try {
        return require('@/app.config.js')({ config: {} });
    } finally {
        if (previousAppEnv === undefined) delete process.env.APP_ENV;
        else process.env.APP_ENV = previousAppEnv;
    }
};

describe('app transport security', () => {
    it('keeps ATS on in production and allows only local-network cleartext', () => {
        const config = loadAppConfig('production');

        expect(config.ios.infoPlist.NSAppTransportSecurity).toEqual({
            NSAllowsLocalNetworking: true,
        });
        expect(config.android.usesCleartextTraffic).toBe(false);
    });

    it.each(['development', 'preview'])(
        'keeps ATS on for %s builds and allows only local-network cleartext',
        appEnv => {
            const config = loadAppConfig(appEnv);

            expect(config.ios.infoPlist.NSAppTransportSecurity).toEqual({
                NSAllowsLocalNetworking: true,
            });
            expect(
                config.ios.infoPlist.NSAppTransportSecurity.NSAllowsArbitraryLoads
            ).toBeUndefined();
            expect(config.android.usesCleartextTraffic).toBe(true);
        }
    );
});
