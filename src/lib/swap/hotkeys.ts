/**
 * Which validators a trade actually leaves and lands on.
 *
 * The form holds only what the trader chose. The destination starts empty, or on
 * the trader's last explicit choice passed in as `destHotkey`. Nothing fills a
 * hidden default.
 */
import type { SwapOperation } from './types';
import { resolveRecommendedValidator, type RecommendedValidator } from './validators';

export interface ResolveSwapHotkeysInput {
    operation: SwapOperation;
    selectedNetuid: number | null;
    destinationNetuid: number | null;
    sourceHotkey: string;
    useAllPositions: boolean;
    destHotkey: string;
    useRecommendedValidator: boolean;
    eligibleSourceHotkeys: readonly string[];
    recommendedHotkey: string | null;
}

export interface ResolvedSwapHotkeys {
    sourceHotkey: string;
    destHotkey: string;
    recommended: RecommendedValidator;
    sameSubnetMove: boolean;
}

export function resolveSwapHotkeys(input: ResolveSwapHotkeysInput): ResolvedSwapHotkeys {
    const eligible = input.eligibleSourceHotkeys;
    const drawsFromOne =
        input.operation !== 'stake' && !(input.useAllPositions && eligible.length > 1);
    const picked = eligible.includes(input.sourceHotkey) ? input.sourceHotkey : '';
    const firstEligible = eligible[0] ?? '';
    const sourceHotkey = drawsFromOne ? picked || firstEligible : '';

    const sameSubnetMove =
        input.operation === 'swap' &&
        input.selectedNetuid !== null &&
        input.selectedNetuid === input.destinationNetuid;

    const recommended = resolveRecommendedValidator({
        enabled: false,
        operation: input.operation,
        destinationNetuid:
            input.operation === 'stake' ? input.selectedNetuid : input.destinationNetuid,
        excludeHotkey: sameSubnetMove ? sourceHotkey : undefined,
        recommendedHotkey: null,
    });

    const destHotkey =
        sameSubnetMove && input.destHotkey !== '' && input.destHotkey === sourceHotkey
            ? ''
            : input.destHotkey;

    return {
        sourceHotkey,
        destHotkey,
        recommended,
        sameSubnetMove,
    };
}

/**
 * Whether the trade cannot be signed until a destination validator is named.
 * Stake, swap and move all require an explicit choice.
 */
export function destinationValidatorRequired(
    operation: SwapOperation,
    _sameSubnetMove: boolean,
    destHotkey: string
): boolean {
    if (destHotkey !== '') return false;
    return operation === 'stake' || operation === 'swap';
}

export function shownValidators(args: {
    signed: { readonly hotkey: string; readonly destHotkey: string } | null;
    sourceHotkey: string;
    destHotkey: string;
    sourceOffered: boolean;
    destOffered: boolean;
}): { sourceHotkey: string; destHotkey: string; sourceShown: boolean; destShown: boolean } {
    const { signed } = args;
    if (signed === null) {
        return {
            sourceHotkey: args.sourceHotkey,
            destHotkey: args.destHotkey,
            sourceShown: args.sourceOffered,
            destShown: args.destOffered,
        };
    }
    const said = (signedHotkey: string, offered: boolean, formHotkey: string) =>
        signedHotkey !== '' && (offered || signedHotkey !== formHotkey);
    return {
        sourceHotkey: signed.hotkey,
        destHotkey: signed.destHotkey,
        sourceShown: said(signed.hotkey, args.sourceOffered, args.sourceHotkey),
        destShown: said(signed.destHotkey, args.destOffered, args.destHotkey),
    };
}
