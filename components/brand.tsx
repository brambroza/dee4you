/** Name of the product, read out where the logo is shown. */
export const BRAND_NAME = 'Hotel Fleet Card';

/** Company that runs the service, in Thai. */
export const COMPANY_NAME_TH = 'บริษัท โฮเทล ฟลีท การ์ด จำกัด';

/** Company that runs the service, in English. */
export const COMPANY_NAME_EN = 'HOTEL FLEET CARD COMPANY LIMITED';

/**
 * The Hotel Fleet Card logo of the old site, on a transparent background.
 * With `compact` only the square mark is shown from medium up to extra-large
 * screens, where a long menu needs the room.
 * @param props compact switch and optional extra classes
 */
export function Brand({ compact = false, className = '' }: { compact?: boolean; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center ${className}`}>
      {/* Plain images: small static files, sized here so the layout does not shift. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo.png" alt={BRAND_NAME} width={112} height={36} className={`h-9 w-auto ${compact ? 'md:hidden xl:block' : ''}`} />
      {compact ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/mark.png" alt={BRAND_NAME} width={36} height={36} className="hidden size-9 md:block xl:hidden" />
      ) : null}
    </span>
  );
}
