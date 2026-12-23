/**
 * SwapRuntimeApi simulation result, as `opentensor/subtensor` `main` encodes it.
 *
 * Live Finney and Testnet both return 48 bytes: six little-endian u64s
 * (`tao_amount`, `alpha_amount`, `tao_fee`, `alpha_fee`, `tao_slippage`, `alpha_slippage`).
 * Older runtimes returned the first four fields only (32 bytes). Trailing bytes of a
 * 48-byte payload still decode under the 4-field type, but the extra fields are the
 * chain's own slippage figures and must be kept when they are present.
 */
import { hexToU8a } from '@polkadot/util';
import { TypeRegistry } from '@polkadot/types';

export const SIM_SWAP_RESULT_V1 =
    '{"taoAmount": "u64", "alphaAmount": "u64", "taoFee": "u64", "alphaFee": "u64"}';
export const SIM_SWAP_RESULT_V2 =
    '{"taoAmount": "u64", "alphaAmount": "u64", "taoFee": "u64", "alphaFee": "u64", "taoSlippage": "u64", "alphaSlippage": "u64"}';

export interface SimSwapResult {
    readonly taoAmount: bigint;
    readonly alphaAmount: bigint;
    readonly taoFee: bigint;
    readonly alphaFee: bigint;
    readonly taoSlippage: bigint;
    readonly alphaSlippage: bigint;
}

const registry = new TypeRegistry();

function field(decoded: unknown, key: string): bigint {
    const value = (decoded as { get(name: string): { toBigInt(): bigint } | undefined }).get(key);
    return value ? value.toBigInt() : 0n;
}

/** Decode a `state_call` hex payload. Empty or short data is a failed simulation, never a zero quote. */
export function decodeSimSwapResult(resultHex: string | null | undefined): SimSwapResult {
    if (!resultHex || resultHex === '0x') {
        throw new Error('SwapRuntimeApi simulation returned no data');
    }
    const bytes = hexToU8a(resultHex);
    if (bytes.length !== 32 && bytes.length !== 48) {
        throw new Error(`SwapRuntimeApi simulation returned ${bytes.length} bytes`);
    }
    const decoded = registry.createType(
        bytes.length === 48 ? SIM_SWAP_RESULT_V2 : SIM_SWAP_RESULT_V1,
        bytes
    );
    return {
        taoAmount: field(decoded, 'taoAmount'),
        alphaAmount: field(decoded, 'alphaAmount'),
        taoFee: field(decoded, 'taoFee'),
        alphaFee: field(decoded, 'alphaFee'),
        taoSlippage: bytes.length === 48 ? field(decoded, 'taoSlippage') : 0n,
        alphaSlippage: bytes.length === 48 ? field(decoded, 'alphaSlippage') : 0n,
    };
}
