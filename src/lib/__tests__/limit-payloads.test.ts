/**
 * The `*_limit` builders send the verified SubtensorModule signatures:
 * add_stake_limit(hotkey, netuid, amount_staked, limit_price, allow_partial)
 * remove_stake_limit(hotkey, netuid, amount_unstaked, limit_price, allow_partial)
 * remove_stake_full_limit(hotkey, netuid, limit_price)
 * swap_stake_limit(hotkey, origin_netuid, destination_netuid, alpha_amount, limit_price, allow_partial)
 * move_stake_limit(origin_hotkey, destination_hotkey, origin_netuid, destination_netuid, alpha_amount, limit_price, allow_partial)
 */
import type { TransactionMethod } from '@/src/types/wallet';
import { SubtensorWSClient } from '../subtensor-ws-client';

const HOT = '5Dcdnzwe316d2tnReWmta1PuiQMeyDJUvrRYnZoMCVtNUbr6';
const HOT2 = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const client = SubtensorWSClient.prototype as unknown as Record<
    string,
    (params: unknown) => TransactionMethod
>;
const built = (name: string, params: unknown) => client[name].call({}, params);

describe('limit extrinsic payloads', () => {
    it('builds add_stake_limit with the verified argument names', () => {
        expect(
            built('buildStakeMethod', {
                hotkey: HOT,
                netuid: 7,
                amount: '1000',
                limitPrice: '12345',
                allowPartial: true,
            })
        ).toMatchObject({
            moduleName: 'SubtensorModule',
            callName: 'add_stake_limit',
            args: {
                netuid: '7',
                amount_staked: '1000',
                limit_price: '12345',
                allow_partial: true,
            },
        });
    });

    it('builds remove_stake_limit and remove_stake_full_limit', () => {
        expect(
            built('buildUnstakeMethod', {
                hotkey: HOT,
                netuid: 8,
                amount: '50',
                limitPrice: '9',
                allowPartial: false,
            })
        ).toMatchObject({
            callName: 'remove_stake_limit',
            args: { amount_unstaked: '50', limit_price: '9', allow_partial: false },
        });
        expect(
            built('buildRemoveStakeFullLimitMethod', {
                hotkey: HOT,
                netuid: 8,
                limitPrice: '9',
            })
        ).toMatchObject({
            callName: 'remove_stake_full_limit',
            args: { netuid: '8', limit_price: '9' },
        });
    });

    it('builds swap_stake_limit and move_stake_limit', () => {
        expect(
            built('buildSwapStakeLimitMethod', {
                hotkey: HOT,
                originNetuid: 1,
                destinationNetuid: 2,
                amount: '77',
                limitPrice: '9',
                allowPartial: false,
            })
        ).toMatchObject({
            callName: 'swap_stake_limit',
            args: {
                origin_netuid: '1',
                destination_netuid: '2',
                alpha_amount: '77',
                limit_price: '9',
                allow_partial: false,
            },
        });
        expect(
            built('buildMoveStakeLimitMethod', {
                originHotkey: HOT,
                destinationHotkey: HOT2,
                originNetuid: 3,
                destinationNetuid: 4,
                amount: '88',
                limitPrice: '10',
                allowPartial: true,
            })
        ).toMatchObject({
            callName: 'move_stake_limit',
            args: {
                origin_netuid: '3',
                destination_netuid: '4',
                alpha_amount: '88',
                limit_price: '10',
                allow_partial: true,
            },
        });
    });
});
