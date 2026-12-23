/**
 * The extrinsic a frozen trade will sign, named for the pre-sign review.
 * Root keeps the unguarded calls; every pool trade is a `*_limit` extrinsic.
 */
import type { SwapCallPlan } from './snapshot';

const CALL_NAMES: Record<SwapCallPlan['call'], string> = {
    addStake: 'add_stake',
    addStakeLimit: 'add_stake_limit',
    removeStake: 'remove_stake',
    removeStakeLimit: 'remove_stake_limit',
    removeStakeFullLimit: 'remove_stake_full_limit',
    swapStakeLimit: 'swap_stake_limit',
    moveStake: 'move_stake',
    moveStakeLimit: 'move_stake_limit',
};

export function extrinsicReviewRows(calls: readonly SwapCallPlan[]): {
    extrinsic: string;
    netuid: string;
    validator: string;
    amountRao: bigint | null;
    limitPriceRao: string | null;
}[] {
    return calls.map(call => {
        switch (call.call) {
            case 'addStake':
            case 'addStakeLimit':
                return {
                    extrinsic: CALL_NAMES[call.call],
                    netuid: String(call.netuid),
                    validator: call.hotkey,
                    amountRao: call.amountRao,
                    limitPriceRao: call.call === 'addStakeLimit' ? call.limitPriceRao : null,
                };
            case 'removeStake':
            case 'removeStakeLimit':
                return {
                    extrinsic: CALL_NAMES[call.call],
                    netuid: String(call.netuid),
                    validator: call.hotkey,
                    amountRao: call.amountRao,
                    limitPriceRao: call.call === 'removeStakeLimit' ? call.limitPriceRao : null,
                };
            case 'removeStakeFullLimit':
                return {
                    extrinsic: CALL_NAMES[call.call],
                    netuid: String(call.netuid),
                    validator: call.hotkey,
                    amountRao: null,
                    limitPriceRao: call.limitPriceRao,
                };
            case 'swapStakeLimit':
                return {
                    extrinsic: CALL_NAMES[call.call],
                    netuid: `${call.originNetuid} → ${call.destinationNetuid}`,
                    validator: call.hotkey,
                    amountRao: call.amountRao,
                    limitPriceRao: call.limitPriceRao,
                };
            case 'moveStake':
            case 'moveStakeLimit':
                return {
                    extrinsic: CALL_NAMES[call.call],
                    netuid: `${call.originNetuid} → ${call.destinationNetuid}`,
                    validator: call.destinationHotkey,
                    amountRao: call.amountRao,
                    limitPriceRao: call.call === 'moveStakeLimit' ? call.limitPriceRao : null,
                };
        }
    });
}

/** Minimum received from the quoted output and the slippage the limit was built from. */
export function minimumReceivedRao(quotedOutputRao: bigint, slippagePercent: number): bigint {
    if (quotedOutputRao <= 0n || !Number.isFinite(slippagePercent) || slippagePercent < 0) {
        return 0n;
    }
    const bps = BigInt(Math.round(slippagePercent * 100));
    return (quotedOutputRao * (10_000n - bps)) / 10_000n;
}
