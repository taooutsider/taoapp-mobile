/**
 * Real liquidation value: what `sim_swap_alpha_for_tao` would pay if the holding
 * were sold now. Shown when that figure differs from the spot mark by more than 5%.
 */
export const LIQUIDATION_GAP_PERCENT = 5;

export function liquidationDiffersFromSpot(spotRao: bigint, liquidationRao: bigint): boolean {
    if (spotRao <= 0n || liquidationRao < 0n) return false;
    const gap = spotRao > liquidationRao ? spotRao - liquidationRao : liquidationRao - spotRao;
    return gap * 100n > spotRao * BigInt(LIQUIDATION_GAP_PERCENT);
}

/** Spot mark of an alpha holding, floored — a holding's worth never reads more than is held. */
export function spotMarkRao(alphaRao: bigint, priceRao: bigint): bigint {
    if (alphaRao <= 0n || priceRao <= 0n) return 0n;
    return (alphaRao * priceRao) / 1_000_000_000n;
}
