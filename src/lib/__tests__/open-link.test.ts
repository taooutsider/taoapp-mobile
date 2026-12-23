import { Linking } from 'react-native';
import type { ColorPalette } from '@/src/theme';
import { openLink } from '../open-link';

const mockOpenBrowser = jest.fn();
const mockNativeAvailable = jest.fn();
jest.mock('expo-modules-core', () => ({
    requireOptionalNativeModule: (...args: unknown[]) => mockNativeAvailable(...args),
}));
jest.mock('react-native', () => ({ Linking: { openURL: jest.fn() } }));

// Distinct palettes pin that the caller's current colors reach the browser unchanged.
const palettes = [
    { accent: { primary: '#b39aff' }, background: { primary: '#101014' } },
    { accent: { primary: '#6545af' }, background: { primary: '#fafafa' } },
] as ColorPalette[];

beforeEach(() => {
    jest.resetAllMocks();
    jest.resetModules();
    mockNativeAvailable.mockReturnValue({});
    jest.doMock('expo-web-browser', () => ({
        openBrowserAsync: mockOpenBrowser,
        WebBrowserPresentationStyle: { PAGE_SHEET: 'pageSheet' },
        WebBrowserResultType: { LOCKED: 'locked' },
    }));
    mockOpenBrowser.mockResolvedValue({ type: 'dismiss' });
    jest.mocked(Linking.openURL).mockResolvedValue(undefined);
});

describe.each(palettes)('with palette %j', colors => {
    it.each([
        'https://taooutsider.com/subnets/1?active_tab=holders',
        'https://www.taooutsider.com',
        'https://app.taooutsider.com/terms',
        'https://app.taooutsider.com/privacy',
        'https://TAOOUTSIDER.COM/path#section',
    ])('opens our page in-app: %s', async url => {
        await openLink(url, colors);
        expect(mockOpenBrowser).toHaveBeenCalledWith(new URL(url).href, {
            controlsColor: colors.accent.primary,
            toolbarColor: colors.background.primary,
            presentationStyle: 'pageSheet',
        });
        expect(Linking.openURL).not.toHaveBeenCalled();
    });
});

it.each([
    'https://taooutsider.com.evil.com',
    'https://eviltaooutsider.com',
    'http://taooutsider.com',
    'http://www.taooutsider.com',
    'https://other.example',
    'https://taooutsider.com@evil.com',
    'https://user@taooutsider.com',
    'https://user:password@app.taooutsider.com',
    'https://x.com/taooutsider',
    'https://subnet.example/about',
    'mailto:hello@taooutsider.com',
    'discord://channel/123',
    'tao-outsider://wallet',
    'not a URL',
])('keeps the system handler for %s', async url => {
    await openLink(url, palettes[0]);
    expect(Linking.openURL).toHaveBeenCalledTimes(1);
    expect(Linking.openURL).toHaveBeenCalledWith(url);
    expect(mockOpenBrowser).not.toHaveBeenCalled();
});

it('falls back once when opening the in-app browser rejects', async () => {
    mockOpenBrowser.mockRejectedValue(new Error('Browser unavailable'));
    await openLink('https://taooutsider.com', palettes[0]);
    expect(Linking.openURL).toHaveBeenCalledTimes(1);
    expect(Linking.openURL).toHaveBeenCalledWith('https://taooutsider.com');
});

it('does not load the browser package when the native module is absent', async () => {
    mockNativeAvailable.mockReturnValue(null);
    const loaded = jest.fn();
    jest.resetModules();
    jest.doMock('expo-web-browser', () => {
        loaded();
        throw new Error('Cannot find native module ExpoWebBrowser');
    });
    try {
        const { openLink: openWithoutNativeModule } = require('../open-link');
        const { Linking: nativeLinking } = require('react-native');
        await openWithoutNativeModule('https://app.taooutsider.com/terms', palettes[0]);
        expect(nativeLinking.openURL).toHaveBeenCalledWith('https://app.taooutsider.com/terms');
        expect(loaded).not.toHaveBeenCalled();
    } finally {
        jest.dontMock('expo-web-browser');
        jest.resetModules();
    }
});

it.each(['locked', 'cancel', 'dismiss', 'opened'])('does not fall back after %s', async type => {
    mockOpenBrowser.mockResolvedValue({ type });
    await openLink('https://taooutsider.com', palettes[0]);
    expect(Linking.openURL).not.toHaveBeenCalled();
});

it.each(['https://taooutsider.com', 'https://x.com/latentholdings'])(
    'leaves final errors to the caller for %s',
    async url => {
        mockOpenBrowser.mockRejectedValue(new Error('Browser unavailable'));
        const error = new Error('System handler failed');
        jest.mocked(Linking.openURL).mockRejectedValue(error);
        await expect(openLink(url, palettes[0])).rejects.toBe(error);
        expect(Linking.openURL).toHaveBeenCalledTimes(1);
    }
);

it('passes the canonical URL to the native parser', async () => {
    const url = 'https://taooutsider.com\\@evil.com';
    await openLink(url, palettes[0]);
    expect(mockOpenBrowser.mock.calls[0][0]).toBe(new URL(url).href);
    expect(new URL(mockOpenBrowser.mock.calls[0][0]).hostname).toBe('taooutsider.com');
});
