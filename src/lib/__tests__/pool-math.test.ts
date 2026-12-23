import { quoteAlphaForTao, quoteTaoForAlpha, poolSpotPriceRao } from '../swap/pool-math';

const POOL = { taoInRao: 1_000_000_000_000n, alphaInRao: 2_000_000_000_000n };

describe('pool-math fallback', () => {
    it('quotes a TAO buy with the fee taken from the input', () => {
        const quote = quoteTaoForAlpha(POOL, 1_000_000_000n, 500_000n);
        expect(quote).not.toBeNull();
        expect(quote!.feeRao).toBe(500_000n);
        const net = 1_000_000_000n - 500_000n;
        expect(quote!.outputRao).toBe((POOL.alphaInRao * net) / (POOL.taoInRao + net));
    });

    it('quotes an alpha sale with the fee taken from the TAO output', () => {
        const quote = quoteAlphaForTao(POOL, 1_000_000_000n, 500_000n);
        expect(quote).not.toBeNull();
        const gross = (POOL.taoInRao * 1_000_000_000n) / (POOL.alphaInRao + 1_000_000_000n);
        expect(quote!.outputRao).toBe(gross - 500_000n);
        expect(quote!.feeRao).toBe(500_000n);
    });

    it('returns the pool spot as TAO rao per whole alpha', () => {
        expect(poolSpotPriceRao(POOL)).toBe(500_000_000n);
    });

    it('refuses an empty pool or a zero amount', () => {
        expect(quoteTaoForAlpha({ taoInRao: 0n, alphaInRao: 1n }, 1n, 0n)).toBeNull();
        expect(quoteAlphaForTao(POOL, 0n, 0n)).toBeNull();
    });
});
