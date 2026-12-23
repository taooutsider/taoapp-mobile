import { isUsdDust, taoRaoToUsd } from '../usd-dust';

describe('USD dust', () => {
    it('hides a priced holding under US$ 10 only when the toggle is on', () => {
        expect(isUsdDust(9.99, true)).toBe(true);
        expect(isUsdDust(10, true)).toBe(false);
        expect(isUsdDust(9.99, false)).toBe(false);
    });

    it('never hides what it cannot price', () => {
        expect(isUsdDust(null, true)).toBe(false);
    });

    it('converts TAO rao at the dollar rate', () => {
        expect(taoRaoToUsd(1_000_000_000n, 400)).toBe(400);
        expect(taoRaoToUsd(1_000_000_000n, null)).toBeNull();
    });
});
