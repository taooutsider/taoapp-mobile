/**
 * Trader guardrails on price impact and estimated loss.
 *
 * Impact is advisory — the limit price is the execution guard — but a large impact
 * or a large dollar gap against spot has to be seen, and a severe one has to be
 * confirmed, before the review can freeze.
 */

export const IMPACT_WARN_PERCENT = 2;
export const IMPACT_CONFIRM_PERCENT = 5;
export const LOSS_CONFIRM_USD = 100;

export type ImpactGuardLevel = 'none' | 'warn' | 'confirm';

export interface ImpactGuard {
    readonly level: ImpactGuardLevel;
    readonly impactPercent: number | null;
    readonly lossUsd: number | null;
}

export function impactGuard(args: {
    impactPercent: number | null;
    /** Spot mark-to-market minus quoted output, in USD. Null when USD cannot be priced. */
    lossUsd: number | null;
}): ImpactGuard {
    const impact = args.impactPercent;
    const loss = args.lossUsd;
    const impactConfirm = impact !== null && Math.abs(impact) > IMPACT_CONFIRM_PERCENT;
    const lossConfirm = loss !== null && loss > LOSS_CONFIRM_USD;
    if (impactConfirm || lossConfirm) {
        return { level: 'confirm', impactPercent: impact, lossUsd: loss };
    }
    if (impact !== null && Math.abs(impact) > IMPACT_WARN_PERCENT) {
        return { level: 'warn', impactPercent: impact, lossUsd: loss };
    }
    return { level: 'none', impactPercent: impact, lossUsd: loss };
}

/** Combined impact of a route: the worse of the two legs, ignoring a missing figure. */
export function combinedImpactPercent(
    sourcePercent: number | null | undefined,
    destPercent: number | null | undefined
): number | null {
    const values = [sourcePercent, destPercent].filter(
        (value): value is number => value !== null && value !== undefined && Number.isFinite(value)
    );
    if (values.length === 0) return null;
    return values.reduce((worst, value) => (Math.abs(value) > Math.abs(worst) ? value : worst));
}

/**
 * Dollar gap between the spot mark and the quoted fill. Estimates round to nearest
 * only at the display edge; this comparison uses the exact rao figures.
 */
export function estimatedLossUsd(args: {
    spotOutputRao: bigint;
    quotedOutputRao: bigint;
    outputIsTao: boolean;
    taoUsd: number | null;
    outputPriceRao: bigint | null;
}): number | null {
    if (args.taoUsd === null || !(args.taoUsd > 0)) return null;
    if (args.quotedOutputRao <= 0n || args.spotOutputRao <= args.quotedOutputRao) return 0;
    const gapRao = args.spotOutputRao - args.quotedOutputRao;
    const taoRao = args.outputIsTao
        ? gapRao
        : args.outputPriceRao && args.outputPriceRao > 0n
          ? (gapRao * args.outputPriceRao) / 1_000_000_000n
          : null;
    if (taoRao === null) return null;
    return (Number(taoRao) / 1e9) * args.taoUsd;
}
