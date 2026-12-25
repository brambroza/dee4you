'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

/**
 * Submit button that disables itself while its form is being sent.
 * @param props content, style class, optional form field name/value and accessible label
 */
export function SubmitButton({
  children,
  className = 'btn',
  name,
  value,
  label,
}: {
  children: ReactNode;
  className?: string;
  name?: string;
  value?: string;
  label?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} name={name} value={value} aria-busy={pending} aria-label={label}>
      {pending ? 'กำลังส่ง…' : children}
    </button>
  );
}
