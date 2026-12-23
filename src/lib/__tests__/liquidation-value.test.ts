import { liquidationDiffersFromSpot, spotMarkRao } from '../liquidation-value';

describe('liquidation value', () => {
    it('marks a holding at spot, floored', () => {
        expect(spotMarkRao(2_000_000_000n, 500_000_000n)).toBe(1_000_000_000n);
    });

    it('flags a gap above 5%', () => {
        expect(liquidationDiffersFromSpot(1000n, 949n)).toBe(true);
        expect(liquidationDiffersFromSpot(1000n, 950n)).toBe(false);
        expect(liquidationDiffersFromSpot(1000n, 1000n)).toBe(false);
    });
});
