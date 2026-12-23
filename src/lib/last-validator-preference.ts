/**
 * The trader's own last explicit validator choice. Never a product default: an
 * empty value means the picker starts unselected and signing waits for a choice.
 */
import { createPreferenceStore } from '@/src/lib/preference-store';
import { getData, storeData } from '@/src/lib/storage';

const LAST_VALIDATOR_STORAGE_KEY = 'last_selected_validator_hotkey';

export const lastValidatorStore = createPreferenceStore<string>({
    read: async () => {
        const stored = await getData<unknown>(LAST_VALIDATOR_STORAGE_KEY);
        return typeof stored === 'string' && stored.trim() !== '' ? stored : null;
    },
    write: value => storeData(LAST_VALIDATOR_STORAGE_KEY, value),
    fallback: '',
});
