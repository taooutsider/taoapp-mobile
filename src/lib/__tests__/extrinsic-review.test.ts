import { extrinsicReviewRows, minimumReceivedRao } from '../swap/extrinsic-review';
import type { SwapCallPlan } from '../swap/snapshot';

describe('extrinsic review', () => {
    it('names each limit call the ticket signs', () => {
        const calls: SwapCallPlan[] = [
            {
                call: 'addStakeLimit',
                hotkey: '5Hot',
                netuid: 7,
                amountRao: 1n,
                limitPriceRao: '11',
                allowPartial: false,
            },
            {
                call: 'removeStakeLimit',
                hotkey: '5Hot',
                netuid: 7,
                amountRao: 2n,
                limitPriceRao: '9',
                allowPartial: true,
            },
            {
                call: 'removeStakeFullLimit',
                hotkey: '5Hot',
                netuid: 7,
                limitPriceRao: '9',
            },
            {
                call: 'swapStakeLimit',
                hotkey: '5Hot',
                originNetuid: 1,
                destinationNetuid: 2,
                amountRao: 3n,
                limitPriceRao: '8',
                allowPartial: false,
            },
            {
                call: 'moveStakeLimit',
                originHotkey: '5A',
                destinationHotkey: '5B',
                originNetuid: 1,
                destinationNetuid: 2,
                amountRao: 4n,
                limitPriceRao: '8',
                allowPartial: false,
            },
        ];
        expect(extrinsicReviewRows(calls).map(row => row.extrinsic)).toEqual([
            'add_stake_limit',
            'remove_stake_limit',
            'remove_stake_full_limit',
            'swap_stake_limit',
            'move_stake_limit',
        ]);
    });

    it('floors minimum received by the slippage', () => {
        expect(minimumReceivedRao(1_000_000_000n, 1)).toBe(990_000_000n);
        expect(minimumReceivedRao(1_000_000_000n, 0.5)).toBe(995_000_000n);
    });
});
