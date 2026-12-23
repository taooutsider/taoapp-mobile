import { TypeRegistry } from '@polkadot/types';
import { u8aToHex } from '@polkadot/util';
import {
    decodeSimSwapResult,
    SIM_SWAP_RESULT_V1,
    SIM_SWAP_RESULT_V2,
} from '../swap/sim-swap-result';

const registry = new TypeRegistry();

describe('decodeSimSwapResult', () => {
    it('reads the six-field live Finney/Testnet payload', () => {
        const encoded = registry
            .createType(SIM_SWAP_RESULT_V2, {
                taoAmount: 999_496_453n,
                alphaAmount: 202_372_230_967n,
                taoFee: 503_547n,
                alphaFee: 0n,
                taoSlippage: 0n,
                alphaSlippage: 112_148_738n,
            })
            .toU8a();
        expect(encoded.length).toBe(48);
        expect(decodeSimSwapResult(u8aToHex(encoded))).toEqual({
            taoAmount: 999_496_453n,
            alphaAmount: 202_372_230_967n,
            taoFee: 503_547n,
            alphaFee: 0n,
            taoSlippage: 0n,
            alphaSlippage: 112_148_738n,
        });
    });

    it('still reads a four-field legacy payload', () => {
        const encoded = registry
            .createType(SIM_SWAP_RESULT_V1, {
                taoAmount: 10n,
                alphaAmount: 20n,
                taoFee: 1n,
                alphaFee: 2n,
            })
            .toU8a();
        expect(encoded.length).toBe(32);
        expect(decodeSimSwapResult(u8aToHex(encoded))).toMatchObject({
            taoAmount: 10n,
            alphaAmount: 20n,
            taoFee: 1n,
            alphaFee: 2n,
            taoSlippage: 0n,
            alphaSlippage: 0n,
        });
    });

    it('fails closed on empty data', () => {
        expect(() => decodeSimSwapResult('0x')).toThrow(/no data/);
        expect(() => decodeSimSwapResult(null)).toThrow(/no data/);
    });
});
