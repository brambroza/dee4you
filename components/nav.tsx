'use client';

import { usePathname } from 'next/navigation';
import type { Audience, Inbox } from '@/lib/inbox-text';
import type { NavIconName } from './nav-icon';
import { SiteHeader } from './site-header';

/**
 * Header that marks the current section from the URL.
 * @param props links (href, label, icon, path prefixes that make it current; a prefix starting with "=" must match the whole path) and header data
 */
export function Nav({
  home,
  links,
  name,
  detail,
  avatar,
  remaining,
  badge,
  inbox,
}: {
  home: string;
  links: { href: string; label: string; icon: NavIconName; match: string[] }[];
  name: string;
  detail: string;
  avatar?: string | null;
  remaining?: number | null;
  badge?: string;
  inbox?: { audience: Audience; initial: Inbox };
}) {
  const path = usePathname();
  const items = links.map((link) => ({
    href: link.href,
    label: link.label,
    icon: link.icon,
    current: link.match.some((prefix) => (prefix === '/' ? path === '/' : prefix.startsWith('=') ? path === prefix.slice(1) : path.startsWith(prefix))),
  }));
  return <SiteHeader home={home} items={items} name={name} detail={detail} avatar={avatar} remaining={remaining} badge={badge} inbox={inbox} />;
}
