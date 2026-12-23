import { createPreferenceStore } from '@/src/lib/preference-store';
import { getData, storeData } from '@/src/lib/storage';

export const HIDE_USD_DUST_KEY = 'hide_usd_dust_v1';

export const hideUsdDustStore = createPreferenceStore<boolean>({
    read: async () => {
        const stored = await getData<unknown>(HIDE_USD_DUST_KEY);
        return typeof stored === 'boolean' ? stored : null;
    },
    write: value => storeData(HIDE_USD_DUST_KEY, value),
    fallback: false,
});
