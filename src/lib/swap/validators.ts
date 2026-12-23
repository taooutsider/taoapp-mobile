/**
 * Which validator a swap stakes to.
 *
 * The form never names a validator on the trader's behalf. The picker lists every
 * validator the chain or backend reports; the destination starts empty, or on the
 * trader's own last explicit choice.
 */
import { matchesQuery } from '@/src/lib/text-search';
import type { SwapOperation } from './types';

export interface ValidatorChoice {
    readonly hotkey: string;
    readonly name: string;
    /**
     * What the validator holds on the subnet being staked to. Null when the amount is not
     * known: a row with no figure is honest, a zero would not be.
     */
    readonly totalStake: number | null;
}

export type RecommendedValidator =
    | { status: 'not_required' }
    | { status: 'resolved'; hotkey: string; label: string }
    | { status: 'unavailable'; reason: 'source_is_recommended' }
    | { status: 'unavailable'; reason: 'no_recommendation' };

/**
 * Resolve the destination validator.
 *
 * There is no recommended hotkey. Staking and swapping wait for the trader to name one.
 */
export function resolveRecommendedValidator(args: {
    enabled: boolean;
    operation: SwapOperation;
    destinationNetuid: number | null;
    excludeHotkey?: string;
    recommendedHotkey: string | null;
}): RecommendedValidator {
    if (args.operation === 'unstake' || args.destinationNetuid === null) {
        return { status: 'not_required' };
    }
    return { status: 'unavailable', reason: 'no_recommendation' };
}

/**
 * Stake alone orders the list. No validator is pinned first.
 */
export function sortValidatorChoices(
    candidates: readonly ValidatorChoice[],
    _recommendedHotkey: string | null
): ValidatorChoice[] {
    return candidates.slice().sort((a, b) => {
        return (b.totalStake ?? -Infinity) - (a.totalStake ?? -Infinity);
    });
}

/**
 * What the picker offers: the list as read, then those it must list whatever the list holds
 * (each once), less the one excluded.
 */
export function pickerChoices(
    listed: readonly ValidatorChoice[],
    alsoList: readonly ValidatorChoice[],
    excludeHotkey: string | undefined
): ValidatorChoice[] {
    const seen = new Set(listed.map(choice => choice.hotkey));
    const extra = alsoList.filter(choice => !seen.has(choice.hotkey));
    return [...listed, ...extra].filter(choice => choice.hotkey !== excludeHotkey);
}

/**
 * Nothing is pinned into the list. A validator appears only when a source listed it
 * or the caller asked for it via `alsoList`.
 */
export function pinRecommended(
    candidates: readonly ValidatorChoice[],
    _recommendedHotkey: string | null
): ValidatorChoice[] {
    return [...candidates];
}

/**
 * A validator list as the picker shows it: ordered by stake.
 */
export function orderValidatorChoices(
    candidates: readonly ValidatorChoice[],
    recommendedHotkey: string | null
): ValidatorChoice[] {
    return sortValidatorChoices(pinRecommended(candidates, recommendedHotkey), recommendedHotkey);
}

export type ManualHotkeyReason = 'load_failed' | 'no_validators' | 'no_other_validator';

export function manualHotkeyReason(args: {
    failed: boolean;
    listed: readonly ValidatorChoice[] | null;
    available: readonly ValidatorChoice[] | null;
}): ManualHotkeyReason | null {
    if (args.failed) return 'load_failed';
    if (args.listed !== null && args.listed.length === 0) return 'no_validators';
    if (args.available !== null && args.available.length === 0) return 'no_other_validator';
    return null;
}

export function filterValidatorChoices(
    candidates: readonly ValidatorChoice[],
    query: string
): ValidatorChoice[] {
    return candidates.filter(candidate =>
        matchesQuery(
            query,
            validatorDisplayName(candidate.hotkey, candidate.name),
            candidate.hotkey
        )
    );
}

/**
 * How a validator is named wherever it is shown. The directory name wins; a missing
 * name falls back to whatever the caller can offer.
 */
export function validatorDisplayName(_hotkey: string, fallback: string): string {
    return fallback.trim();
}
