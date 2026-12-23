/**
 * Hide dust under US$ 10. Unpriced holdings stay visible: what cannot be valued
 * is not a small amount.
 */
export const USD_DUST_THRESHOLD = 10;

export function isUsdDust(usdWorth: number | null, hideDust: boolean): boolean {
    if (!hideDust) return false;
    if (usdWorth === null || !Number.isFinite(usdWorth)) return false;
    return usdWorth < USD_DUST_THRESHOLD;
}

export function taoRaoToUsd(taoRao: bigint, taoUsd: number | null): number | null {
    if (taoUsd === null || !(taoUsd > 0) || !Number.isFinite(taoUsd)) return null;
    return (Number(taoRao) / 1e9) * taoUsd;
}
