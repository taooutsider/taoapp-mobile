import type { IconName } from '@/src/icons';
import { BRAND } from '@/src/config/brand';

export interface AboutLink {
    label: string;
    icon: IconName;
    url: string;
    accessibilityLabel: string;
}

/** The legal documents: the About screen lists them, and Welcome asks to accept them. */
export const LEGAL_LINKS = {
    terms: BRAND.legal.terms,
    privacy: BRAND.legal.privacy,
    support: BRAND.legal.support,
} as const;

/** Single source of truth for the links shown on the About screen in both app modes. */
export const ABOUT_LINKS: readonly AboutLink[] = [
    {
        label: 'Tao Outsider',
        icon: 'website',
        url: BRAND.social.web,
        accessibilityLabel: 'Open Tao Outsider',
    },
    {
        label: 'X (Twitter)',
        icon: 'x',
        url: BRAND.social.x,
        accessibilityLabel: 'Open X account',
    },
    {
        label: 'Terms of Service',
        icon: 'document',
        url: LEGAL_LINKS.terms,
        accessibilityLabel: 'View Terms of Service',
    },
    {
        label: 'Privacy Policy',
        icon: 'document',
        url: LEGAL_LINKS.privacy,
        accessibilityLabel: 'View Privacy Policy',
    },
    {
        label: 'Support',
        icon: 'feedback',
        url: LEGAL_LINKS.support,
        accessibilityLabel: 'Open support',
    },
] as const;

export const ABOUT_DESCRIPTION =
    'Tao Outsider is an independent Bittensor wallet — track subnets, manage your TAO, and stake to a validator you choose.';
