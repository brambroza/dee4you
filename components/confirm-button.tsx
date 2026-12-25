'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

/**
 * Submit button for an action that cannot be undone: asks before sending.
 * @param props question to ask, button text and optional class and label
 */
export function ConfirmButton({
  message,
  children,
  className = 'btn-danger',
  label,
}: {
  message: string;
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={className}
      aria-label={label}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {pending ? 'กำลังดำเนินการ…' : children}
    </button>
  );
}
