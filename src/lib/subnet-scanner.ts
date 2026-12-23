/**
 * Subnets scanner tabs: Favorites, Liquidity (TAO in pool), Emission, 24h change.
 * Search by name or netuid stays with `searchSubnets`; this only ranks and filters.
 */
import type { SubnetScreenerItem } from '@/src/types/api';

export type SubnetScannerTab = 'all' | 'favorites' | 'liquidity' | 'emission' | 'change24h';

export const SUBNET_SCANNER_TABS: readonly { key: SubnetScannerTab; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'favorites', label: 'Favorites' },
    { key: 'liquidity', label: 'Liquidity' },
    { key: 'emission', label: 'Emission' },
    { key: 'change24h', label: '24h change' },
];

export function applySubnetScannerTab(
    items: readonly SubnetScreenerItem[],
    tab: SubnetScannerTab,
    favorites: readonly number[]
): SubnetScreenerItem[] {
    const list = [...items];
    if (tab === 'favorites') {
        const set = new Set(favorites);
        return list.filter(item => set.has(item.netuid));
    }
    if (tab === 'liquidity') {
        return list.sort((a, b) => (b.tao_in ?? 0) - (a.tao_in ?? 0));
    }
    if (tab === 'emission') {
        return list.sort((a, b) => (b.emission_pct ?? 0) - (a.emission_pct ?? 0));
    }
    if (tab === 'change24h') {
        return list.sort((a, b) => (b.price_1d_pct_change ?? 0) - (a.price_1d_pct_change ?? 0));
    }
    return list;
}
