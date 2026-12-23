/**
 * Where a network's data comes from, and the validator its swaps recommend. Every reader
 * asks here: a hook through the network context, code outside React through the active
 * client. Nothing else in the app decides either.
 */
import { isFinneyGenesis, type TaoNetworkProfile } from '@/src/config/tao-network';
import { servesBackend } from '@/src/backendless/features';
import { getActiveSubtensorClientBoundaryState } from '@/src/lib/subtensor-client-owner';

export { servesBackend };

/**
 * Where the active network's data comes from, for code that cannot read the network
 * context: the backend, the chain, or — before the network is known — neither yet.
 */
export function activeNetworkDataSource(): 'backend' | 'chain' | null {
    const capabilities = getActiveSubtensorClientBoundaryState().profile?.capabilities;
    if (capabilities === undefined) return null;
    return servesBackend(capabilities) ? 'backend' : 'chain';
}

/**
 * No validator is recommended. The trader names one; the last explicit choice may
 * be restored from local preferences, never a hardcoded hotkey.
 */
export function recommendedValidatorFor(
    _profile: Pick<TaoNetworkProfile, 'expectedGenesisHash'>
): string | null {
    return null;
}

export type DevAccountsVerdict = 'shown' | 'hidden' | 'pending';

interface DevAccountsInput {
    readonly developerMode: boolean;
    readonly verifiedGenesisHash: string | null;
}

/**
 * What becomes of the dev accounts (`src/lib/dev-accounts.ts`): shown in Developer mode on a
 * chain verified not to be Finney's. Their keys are public, so a node of one's own that is a
 * copy of Finney hides them as Finney does. A chain not yet verified gives no verdict: it is
 * pending, and they stay out of sight without being let go.
 */
export function devAccountsVerdict(input: DevAccountsInput): DevAccountsVerdict {
    if (!input.developerMode) return 'hidden';
    if (input.verifiedGenesisHash === null) return 'pending';
    return isFinneyGenesis(input.verifiedGenesisHash) ? 'hidden' : 'shown';
}

/** Whether the dev accounts are shown now: a pending verdict does not show them. */
export function devAccountsShown(input: DevAccountsInput): boolean {
    return devAccountsVerdict(input) === 'shown';
}
