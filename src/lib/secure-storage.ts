/**
 * Secure Storage Utility
 *
 * Wallet seeds, private keys, auth tokens and other secrets live only in
 * expo-secure-store (iOS Keychain / Android Keystore). There is no AsyncStorage
 * fallback: if the Keychain is unavailable the write fails closed.
 *
 * Callers still pass a legacy `fallbackKey` so leftover plaintext copies from
 * older builds can be deleted. Reads never consult AsyncStorage for a secret.
 */

export class SecureStorageUnavailableError extends Error {
    constructor(cause?: unknown) {
        super(
            'Secure storage is unavailable. Wallet secrets cannot be stored on this device. Nothing was saved.'
        );
        this.name = 'SecureStorageUnavailableError';
        if (cause !== undefined) {
            (this as Error & { cause?: unknown }).cause = cause;
        }
    }
}

function loadSecureStore(): typeof import('expo-secure-store') {
    try {
        return require('expo-secure-store') as typeof import('expo-secure-store');
    } catch (error) {
        throw new SecureStorageUnavailableError(error);
    }
}

async function purgeLegacyPlaintext(fallbackKey: string): Promise<void> {
    try {
        const AsyncStorage = (
            require('@react-native-async-storage/async-storage') as typeof import('@react-native-async-storage/async-storage')
        ).default;
        await AsyncStorage.removeItem(fallbackKey);
    } catch {
        // Best-effort cleanup of a leftover plaintext copy. The Keychain write
        // already succeeded or failed on its own.
    }
}

/**
 * Store a secret in the Keychain / Keystore.
 *
 * @param secureKey   - Key for SecureStore
 * @param fallbackKey - Legacy AsyncStorage key, deleted after a successful write
 * @param value       - String value to store
 */
export async function secureSetItem(
    secureKey: string,
    fallbackKey: string,
    value: string
): Promise<void> {
    const SecureStore = loadSecureStore();
    try {
        await SecureStore.setItemAsync(secureKey, value, {
            keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
        });
    } catch (error) {
        throw new SecureStorageUnavailableError(error);
    }
    await purgeLegacyPlaintext(fallbackKey);
}

/**
 * Read a secret from the Keychain / Keystore. Never falls back to AsyncStorage.
 *
 * @param secureKey   - Key for SecureStore
 * @param fallbackKey - Unused for reads; kept so call sites stay stable
 * @returns The stored string, or null if not found
 */
export async function secureGetItem(
    secureKey: string,
    _fallbackKey: string
): Promise<string | null> {
    const SecureStore = loadSecureStore();
    try {
        return await SecureStore.getItemAsync(secureKey);
    } catch (error) {
        throw new SecureStorageUnavailableError(error);
    }
}

/**
 * Delete a secret from the Keychain / Keystore and any leftover plaintext copy.
 *
 * @param secureKey   - Key for SecureStore
 * @param fallbackKey - Legacy AsyncStorage key
 */
export async function secureRemoveItem(secureKey: string, fallbackKey: string): Promise<void> {
    await purgeLegacyPlaintext(fallbackKey);
    const SecureStore = loadSecureStore();
    try {
        await SecureStore.deleteItemAsync(secureKey);
    } catch (error) {
        throw new SecureStorageUnavailableError(error);
    }
}
