'use client';

/**
 * Button that opens the browser's print dialog.
 * @param props button text
 */
export function PrintButton({ children }: { children: string }) {
  return (
    <button type="button" className="btn-outline print:hidden" onClick={() => window.print()}>
      {children}
    </button>
  );
}
