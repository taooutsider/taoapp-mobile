/**
 * MAX on a TAO buy leaves 0.1 τ free so the fee can still be paid if the estimate
 * moves before the extrinsic lands. The reserve is the larger of that floor and
 * the fee the ticket already priced.
 */
import { RAO_PER_TAO } from './amount';

export const MAX_TAO_FEE_RESERVE_RAO = RAO_PER_TAO / 10n;

export function maxTaoInputRao(spendableRao: bigint, feeRao: bigint | null): bigint {
    const reserved =
        feeRao !== null && feeRao > MAX_TAO_FEE_RESERVE_RAO ? feeRao : MAX_TAO_FEE_RESERVE_RAO;
    return spendableRao > reserved ? spendableRao - reserved : 0n;
}
