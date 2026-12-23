import { applySubnetScannerTab } from '../subnet-scanner';
import type { SubnetScreenerItem } from '@/src/types/api';

const item = (netuid: number, extra: Partial<SubnetScreenerItem> = {}): SubnetScreenerItem =>
    ({
        netuid,
        subnet_name: `SN${netuid}`,
        tao_in: 0,
        emission_pct: 0,
        price_1d_pct_change: 0,
        ...extra,
    }) as SubnetScreenerItem;

describe('subnet scanner tabs', () => {
    const rows = [
        item(1, { tao_in: 10, emission_pct: 1, price_1d_pct_change: 5 }),
        item(2, { tao_in: 30, emission_pct: 3, price_1d_pct_change: -1 }),
        item(3, { tao_in: 20, emission_pct: 2, price_1d_pct_change: 9 }),
    ];

    it('keeps favorites only', () => {
        expect(applySubnetScannerTab(rows, 'favorites', [2]).map(row => row.netuid)).toEqual([2]);
    });

    it('sorts by liquidity, emission, and 24h change', () => {
        expect(applySubnetScannerTab(rows, 'liquidity', []).map(row => row.netuid)).toEqual([
            2, 3, 1,
        ]);
        expect(applySubnetScannerTab(rows, 'emission', []).map(row => row.netuid)).toEqual([
            2, 3, 1,
        ]);
        expect(applySubnetScannerTab(rows, 'change24h', []).map(row => row.netuid)).toEqual([
            3, 1, 2,
        ]);
    });
});
