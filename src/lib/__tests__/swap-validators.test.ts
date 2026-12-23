const TAO_APP_VALIDATOR = '5CoZxgtfhcJKX2HmkwnsN18KbaT9aih9eF3b6qVPTgAUbifj';
import {
    filterValidatorChoices,
    pickerChoices,
    pinRecommended,
    resolveRecommendedValidator,
    manualHotkeyReason,
    orderValidatorChoices,
    sortValidatorChoices,
    validatorDisplayName,
    type ValidatorChoice,
} from '../swap/validators';

const choice = (hotkey: string, totalStake: number, name = ''): ValidatorChoice => ({
    hotkey,
    name,
    totalStake,
});

describe('resolveRecommendedValidator', () => {
    const base = {
        enabled: true,
        operation: 'stake' as const,
        destinationNetuid: 5,
        recommendedHotkey: TAO_APP_VALIDATOR as string | null,
    };

    it('never resolves a hidden default validator', () => {
        expect(resolveRecommendedValidator(base)).toEqual({
            status: 'unavailable',
            reason: 'no_recommendation',
        });
    });

    it('needs no destination validator when selling', () => {
        expect(resolveRecommendedValidator({ ...base, operation: 'unstake' }).status).toBe(
            'not_required'
        );
    });

    it('needs no destination validator without a destination subnet', () => {
        expect(resolveRecommendedValidator({ ...base, destinationNetuid: null }).status).toBe(
            'not_required'
        );
    });
});

describe('sortValidatorChoices', () => {
    it('orders by stake, descending, with no pinned validator', () => {
        const sorted = sortValidatorChoices(
            [choice('big', 900), choice(TAO_APP_VALIDATOR, 1), choice('mid', 500)],
            TAO_APP_VALIDATOR
        );
        expect(sorted.map(c => c.hotkey)).toEqual(['big', 'mid', TAO_APP_VALIDATOR]);
    });

    it('does not mutate the input', () => {
        const input = [choice('a', 1), choice('b', 3)];
        sortValidatorChoices(input, TAO_APP_VALIDATOR);
        expect(input.map(c => c.hotkey)).toEqual(['a', 'b']);
    });

    it('puts an unknown amount last: it claims no size', () => {
        const sorted = sortValidatorChoices(
            [{ hotkey: 'unknown', name: '', totalStake: null }, choice('a', 1)],
            TAO_APP_VALIDATOR
        );
        expect(sorted.map(c => c.hotkey)).toEqual(['a', 'unknown']);
    });
});

describe('orderValidatorChoices', () => {
    it('orders by stake and never pins a missing validator', () => {
        expect(
            orderValidatorChoices([choice('small', 1), choice('big', 9)], TAO_APP_VALIDATOR)
        ).toEqual([choice('big', 9), choice('small', 1)]);
        expect(orderValidatorChoices([choice('small', 1), choice('big', 9)], null)).toEqual([
            choice('big', 9),
            choice('small', 1),
        ]);
    });
});

describe('pickerChoices', () => {
    it('lists its own validators the list left out, once, after the list, less the excluded', () => {
        expect(
            pickerChoices(
                [choice('a', 9), choice('b', 1)],
                [choice('b', 0, 'Bee'), choice('own', 0, 'Own'), choice('gone', 0)],
                'gone'
            )
        ).toEqual([choice('a', 9), choice('b', 1), choice('own', 0, 'Own')]);
        expect(pickerChoices([choice('a', 9)], [], 'a')).toEqual([]);
    });
});

describe('pinRecommended', () => {
    it('adds nothing: the list is only what a source listed', () => {
        expect(pinRecommended([choice('a', 1)], TAO_APP_VALIDATOR)).toEqual([choice('a', 1)]);
        expect(pinRecommended([choice('a', 1)], null)).toEqual([choice('a', 1)]);
    });
});

describe('manualHotkeyReason', () => {
    const base = { failed: false, listed: [choice('a', 1)], available: [choice('a', 1)] };

    it('names a subnet with no validators apart from one where only the source is left', () => {
        expect(manualHotkeyReason({ ...base, listed: [], available: [] })).toBe('no_validators');
        expect(manualHotkeyReason({ ...base, available: [] })).toBe('no_other_validator');
    });

    it('recommends nothing: the user names the validator', () => {
        expect(
            resolveRecommendedValidator({
                enabled: true,
                operation: 'stake',
                destinationNetuid: 5,
                recommendedHotkey: null,
            })
        ).toEqual({ status: 'unavailable', reason: 'no_recommendation' });
    });

    it('names a failed read', () => {
        expect(manualHotkeyReason({ ...base, failed: true })).toBe('load_failed');
    });

    it('waits while the list is still loading', () => {
        expect(manualHotkeyReason({ ...base, available: null })).toBeNull();
    });

    it('asks for nothing when there is a list', () => {
        expect(manualHotkeyReason(base)).toBeNull();
    });
});

describe('filterValidatorChoices', () => {
    const list = [
        { hotkey: TAO_APP_VALIDATOR, name: '', totalStake: 5_530 },
        {
            hotkey: '5Fbh5xeEbXa7ZusYUas2dmE7112ZevekcDQMWMnbX6eUG5Ue',
            name: 'Taostats',
            totalStake: 203_430,
        },
        { hotkey: '5ENsvf8JGeGtv368o12RhFdkXjCsz5WaZfMCSZrrt12oPZgv', name: '', totalStake: 12 },
    ];

    it('returns everything for an empty query', () => {
        expect(filterValidatorChoices(list, '   ')).toHaveLength(3);
    });

    it('matches the name, case-insensitively', () => {
        expect(filterValidatorChoices(list, 'taost').map(v => v.name)).toEqual(['Taostats']);
    });

    it('matches a pasted hotkey', () => {
        expect(filterValidatorChoices(list, '5ENsvf8').map(v => v.totalStake)).toEqual([12]);
    });

    it('returns nothing rather than everything when nothing matches', () => {
        expect(filterValidatorChoices(list, 'zzz')).toEqual([]);
    });
});

describe('validatorDisplayName', () => {
    it('uses the fallback the caller chose', () => {
        expect(validatorDisplayName('5Fbh', 'Taostats')).toBe('Taostats');
        expect(validatorDisplayName('5Fbh', '5Fbh…G5Ue')).toBe('5Fbh…G5Ue');
        expect(validatorDisplayName(TAO_APP_VALIDATOR, '')).toBe('');
    });

    it('trims, so an all-blank name reads as absent rather than as a space', () => {
        expect(validatorDisplayName('5Fbh', '  ')).toBe('');
    });
});
