import {
    destinationValidatorRequired,
    resolveSwapHotkeys,
    shownValidators,
    type ResolveSwapHotkeysInput,
} from '../swap/hotkeys';

const OTHER = '5Other';
const THIRD = '5Third';
const FORMER_DEFAULT = '5CoZxgtfhcJKX2HmkwnsN18KbaT9aih9eF3b6qVPTgAUbifj';

const base: ResolveSwapHotkeysInput = {
    operation: 'swap',
    selectedNetuid: 5,
    destinationNetuid: 9,
    sourceHotkey: '',
    useAllPositions: false,
    destHotkey: '',
    useRecommendedValidator: false,
    eligibleSourceHotkeys: [OTHER],
    recommendedHotkey: null,
};

describe('resolveSwapHotkeys', () => {
    it('leaves a cross-subnet swap destination empty until the trader names one', () => {
        const resolved = resolveSwapHotkeys(base);
        expect(resolved.sourceHotkey).toBe(OTHER);
        expect(resolved.destHotkey).toBe('');
        expect(resolved.sameSubnetMove).toBe(false);
        expect(resolved.recommended).toEqual({
            status: 'unavailable',
            reason: 'no_recommendation',
        });
    });

    it('starts on the first eligible position', () => {
        const source = (eligibleSourceHotkeys: string[]) =>
            resolveSwapHotkeys({ ...base, eligibleSourceHotkeys }).sourceHotkey;
        expect(source([THIRD])).toBe(THIRD);
        expect(source([THIRD, OTHER])).toBe(THIRD);
        expect(source([FORMER_DEFAULT, OTHER, THIRD])).toBe(FORMER_DEFAULT);
        expect(source([])).toBe('');
    });

    it('keeps a hand-picked position while the account still holds it', () => {
        const picked = (sourceHotkey: string) =>
            resolveSwapHotkeys({
                ...base,
                eligibleSourceHotkeys: [FORMER_DEFAULT, OTHER],
                sourceHotkey,
            }).sourceHotkey;
        expect(picked(FORMER_DEFAULT)).toBe(FORMER_DEFAULT);
        expect(picked(THIRD)).toBe(FORMER_DEFAULT);
    });

    it('names no single source when the sale draws from every position', () => {
        const all = (eligibleSourceHotkeys: string[]) =>
            resolveSwapHotkeys({
                ...base,
                useAllPositions: true,
                eligibleSourceHotkeys,
                sourceHotkey: OTHER,
            }).sourceHotkey;
        expect(all([THIRD, OTHER])).toBe('');
        expect(all([THIRD])).toBe(THIRD);
    });

    it('never names a source position for a stake', () => {
        const resolved = resolveSwapHotkeys({
            ...base,
            operation: 'stake',
            destinationNetuid: null,
            sourceHotkey: OTHER,
        });
        expect(resolved.sourceHotkey).toBe('');
        expect(resolved.destHotkey).toBe('');
    });

    it('uses the hand-picked destination', () => {
        const resolved = resolveSwapHotkeys({ ...base, destHotkey: THIRD });
        expect(resolved.destHotkey).toBe(THIRD);
    });

    it('clears a same-subnet destination that matches the source', () => {
        const resolved = resolveSwapHotkeys({
            ...base,
            destinationNetuid: 5,
            eligibleSourceHotkeys: [OTHER],
            destHotkey: OTHER,
        });
        expect(resolved.sameSubnetMove).toBe(true);
        expect(resolved.destHotkey).toBe('');
    });

    it('names no destination for a sale', () => {
        const resolved = resolveSwapHotkeys({
            ...base,
            operation: 'unstake',
            destinationNetuid: null,
        });
        expect(resolved.destHotkey).toBe('');
        expect(resolved.recommended.status).toBe('not_required');
    });
});

describe('destinationValidatorRequired', () => {
    it('requires one for a stake and for a swap', () => {
        expect(destinationValidatorRequired('stake', false, '')).toBe(true);
        expect(destinationValidatorRequired('swap', true, '')).toBe(true);
        expect(destinationValidatorRequired('swap', false, '')).toBe(true);
    });

    it('is satisfied once a validator is named', () => {
        expect(destinationValidatorRequired('stake', false, OTHER)).toBe(false);
        expect(destinationValidatorRequired('swap', true, OTHER)).toBe(false);
    });

    it('never applies to a sale', () => {
        expect(destinationValidatorRequired('unstake', false, '')).toBe(false);
    });
});

describe('shownValidators', () => {
    const live = {
        sourceHotkey: OTHER,
        destHotkey: THIRD,
        sourceOffered: true,
        destOffered: false,
    };

    it('names the form’s own validators when no flight holds it', () => {
        expect(shownValidators({ ...live, signed: null })).toEqual({
            sourceHotkey: OTHER,
            destHotkey: THIRD,
            sourceShown: true,
            destShown: false,
        });
    });

    it('names the signed trade over a flight', () => {
        expect(shownValidators({ ...live, signed: { hotkey: OTHER, destHotkey: THIRD } })).toEqual({
            sourceHotkey: OTHER,
            destHotkey: THIRD,
            sourceShown: true,
            destShown: false,
        });
    });
});
