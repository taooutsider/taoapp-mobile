/**
 * Real liquidation value per subnet: `sim_swap_alpha_for_tao` of the whole holding.
 * A mark is published only when it differs from the spot mark by more than 5%.
 */
import { useContext, useEffect, useState } from 'react';
import { SubtensorContext } from '@/src/contexts/SubtensorContext';
import { liquidationDiffersFromSpot, spotMarkRao } from '@/src/lib/liquidation-value';
import { formatRaoFixedDown } from '@/src/lib/swap/amount';

export function useLiquidationMarks(
    holdings: readonly { netuid: number; alphaRao: bigint }[],
    pricesRao: Readonly<Record<string, bigint>>,
    enabled: boolean
): Readonly<Record<number, string>> {
    const subtensor = useContext(SubtensorContext);
    const [marks, setMarks] = useState<Record<number, string>>({});

    useEffect(() => {
        if (!enabled || !subtensor || holdings.length === 0) {
            setMarks({});
            return;
        }
        let cancelled = false;
        const timer = setTimeout(() => {
            void (async () => {
                const next: Record<number, string> = {};
                for (const holding of holdings) {
                    if (holding.netuid === 0 || holding.alphaRao <= 0n) continue;
                    const price = pricesRao[String(holding.netuid)];
                    if (!price) continue;
                    try {
                        const sold = await subtensor.simSwapAlphaForTao(
                            holding.netuid,
                            holding.alphaRao
                        );
                        const spot = spotMarkRao(holding.alphaRao, price);
                        if (liquidationDiffersFromSpot(spot, sold)) {
                            next[holding.netuid] = `If sold now ${formatRaoFixedDown(sold, 4)} τ`;
                        }
                    } catch {
                        // A failed simulation leaves the spot mark; it is not a zero sale.
                    }
                }
                if (!cancelled) setMarks(next);
            })();
        }, 250);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [enabled, holdings, pricesRao, subtensor]);

    return marks;
}
