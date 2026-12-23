import { MAX_TAO_FEE_RESERVE_RAO, maxTaoInputRao } from '../swap/max-reserve';

const TAO = 1_000_000_000n;

describe('maxTaoInputRao', () => {
    it('keeps 0.1 τ free when the fee is smaller', () => {
        expect(MAX_TAO_FEE_RESERVE_RAO).toBe(100_000_000n);
        expect(maxTaoInputRao(10n * TAO, 1_000_000n)).toBe(10n * TAO - 100_000_000n);
    });

    it('keeps the priced fee when it is larger than 0.1 τ', () => {
        expect(maxTaoInputRao(10n * TAO, 200_000_000n)).toBe(10n * TAO - 200_000_000n);
    });

    it('still reserves 0.1 τ when the fee is unknown', () => {
        expect(maxTaoInputRao(10n * TAO, null)).toBe(10n * TAO - 100_000_000n);
    });

    it('never returns a negative', () => {
        expect(maxTaoInputRao(50_000_000n, 1n)).toBe(0n);
    });
});
