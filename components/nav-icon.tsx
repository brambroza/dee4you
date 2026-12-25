/** Names of the menu icons. */
export type NavIconName = 'home' | 'calendar' | 'building' | 'briefcase' | 'users' | 'tag' | 'wallet' | 'receipt' | 'bell' | 'search' | 'bed' | 'more' | 'signout' | 'help' | 'phone' | 'mail' | 'chat' | 'page';

const PATHS: Record<NavIconName, string[]> = {
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V20h14V9.5', 'M10 20v-6h4v6'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  building: ['M5 21V4h10v17', 'M15 9h4v12', 'M3 21h18', 'M8.5 8h3', 'M8.5 12h3', 'M8.5 16h3'],
  briefcase: ['M3 8h18v12H3z', 'M9 8V5h6v3', 'M3 13h18'],
  users: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M2.5 20a6.5 6.5 0 0 1 13 0', 'M16 4.5a3.5 3.5 0 0 1 0 6.5', 'M18 14.5a6 6 0 0 1 3.5 5.5'],
  tag: ['M3 3h8l10 10-8 8L3 11z', 'M7.5 7.5h.01'],
  wallet: ['M3 6h16v14H3z', 'M3 6l12-3v3', 'M15 13h4'],
  receipt: ['M6 3h12v18l-3-2-3 2-3-2-3 2z', 'M9 8h6', 'M9 12h6'],
  bell: ['M6 16V11a6 6 0 0 1 12 0v5l2 2H4z', 'M10 21h4'],
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z', 'M16.5 16.5 21 21'],
  bed: ['M3 18V6', 'M3 14h18v4', 'M21 14v-2a3 3 0 0 0-3-3h-7v5', 'M7 11.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  more: ['M5 12h.01', 'M12 12h.01', 'M19 12h.01'],
  signout: ['M10 4H5v16h5', 'M15 8l4 4-4 4', 'M19 12H9'],
  help: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8', 'M12 17h.01'],
  phone: ['M5 4h4l1.5 4.5-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2L20 15v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z'],
  mail: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  chat: ['M4 5h16v11H9l-5 4z', 'M8 9h8', 'M8 12h5'],
  page: ['M6 3h9l4 4v14H6z', 'M15 3v4h4', 'M9 12h7', 'M9 16h7'],
};

/**
 * Line icon for a menu entry. Decorative: the label next to it carries the meaning.
 * @param props icon name and size in pixels
 */
export function NavIcon({ name, size = 20 }: { name: NavIconName; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      {PATHS[name].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}
