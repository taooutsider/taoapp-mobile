import { combinedImpactPercent, estimatedLossUsd, impactGuard } from '../swap/impact-guard';

describe('impactGuard', () => {
    it('is quiet at or below 2%', () => {
        expect(impactGuard({ impactPercent: 2, lossUsd: 10 }).level).toBe('none');
        expect(impactGuard({ impactPercent: 0.4, lossUsd: 0 }).level).toBe('none');
    });

    it('warns above 2% and confirms above 5%', () => {
        expect(impactGuard({ impactPercent: 2.01, lossUsd: 0 }).level).toBe('warn');
        expect(impactGuard({ impactPercent: 5, lossUsd: 0 }).level).toBe('warn');
        expect(impactGuard({ impactPercent: 5.01, lossUsd: 0 }).level).toBe('confirm');
    });

    it('confirms when estimated loss exceeds US$ 100 even if impact is small', () => {
        expect(impactGuard({ impactPercent: 0.5, lossUsd: 100.01 }).level).toBe('confirm');
        expect(impactGuard({ impactPercent: 0.5, lossUsd: 100 }).level).toBe('none');
    });
});

describe('combinedImpactPercent', () => {
    it('takes the worse leg', () => {
        expect(combinedImpactPercent(1.2, 3.4)).toBe(3.4);
        expect(combinedImpactPercent(null, 1)).toBe(1);
        expect(combinedImpactPercent(null, null)).toBeNull();
    });
});

describe('estimatedLossUsd', () => {
    it('prices a TAO gap at the dollar rate', () => {
        expect(
            estimatedLossUsd({
                spotOutputRao: 2_000_000_000n,
                quotedOutputRao: 1_000_000_000n,
                outputIsTao: true,
                taoUsd: 400,
                outputPriceRao: null,
            })
        ).toBe(400);
    });
});
