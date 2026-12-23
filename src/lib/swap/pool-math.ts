/**
 * Local constant-product fallback when SwapRuntimeApi oscillates or is unreachable.
 *
 * The chain's own quote is always preferred. This exists so a dropped RPC does not
 * blank the ticket: the same `tao_in / alpha_in` pool the runtime trades against,
 * with the last observed fee withheld from the input. Amounts stay in rao.
 */
import { RAO_PER_TAO } from './amount';

export interface PoolReserves {
    readonly taoInRao: bigint;
    readonly alphaInRao: bigint;
}

export interface PoolQuote {
    readonly outputRao: bigint;
    readonly feeRao: bigint;
}

/** Fee withheld from the input, in rao. Zero when the fee is unknown. */
function afterFee(amountRao: bigint, feeRao: bigint): bigint {
    return amountRao > feeRao ? amountRao - feeRao : 0n;
}

/**
 * TAO in, alpha out. `feeRao` is the pool fee on this buy, taken from the TAO input
 * before the constant-product fill — the same side `sim_swap_tao_for_alpha` reports
 * as `tao_fee`.
 */
export function quoteTaoForAlpha(
    reserves: PoolReserves,
    taoRao: bigint,
    feeRao: bigint
): PoolQuote | null {
    if (reserves.taoInRao <= 0n || reserves.alphaInRao <= 0n || taoRao <= 0n) return null;
    const net = afterFee(taoRao, feeRao);
    if (net <= 0n) return null;
    const outputRao = (reserves.alphaInRao * net) / (reserves.taoInRao + net);
    if (outputRao <= 0n) return null;
    return { outputRao, feeRao: taoRao - net };
}

/**
 * Alpha in, TAO out. The fee is taken from the TAO output, matching
 * `sim_swap_alpha_for_tao`'s `tao_fee`.
 */
export function quoteAlphaForTao(
    reserves: PoolReserves,
    alphaRao: bigint,
    feeRao: bigint
): PoolQuote | null {
    if (reserves.taoInRao <= 0n || reserves.alphaInRao <= 0n || alphaRao <= 0n) return null;
    const gross = (reserves.taoInRao * alphaRao) / (reserves.alphaInRao + alphaRao);
    if (gross <= 0n) return null;
    const outputRao = afterFee(gross, feeRao);
    if (outputRao <= 0n) return null;
    return { outputRao, feeRao: gross - outputRao };
}

/** Spot price: TAO rao per whole alpha, floored. */
export function poolSpotPriceRao(reserves: PoolReserves): bigint | null {
    if (reserves.taoInRao <= 0n || reserves.alphaInRao <= 0n) return null;
    return (reserves.taoInRao * RAO_PER_TAO) / reserves.alphaInRao;
}
