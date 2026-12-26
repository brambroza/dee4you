'use client';

/**
 * Buttons that tick or clear a set of checkboxes inside the same form.
 * @param props name of the checkboxes, and optionally the value of `data-pick` that "tick" is limited to, with its label
 */
export function CheckAll({ name, pick, pickLabel }: { name: string; pick?: string; pickLabel?: string }) {
  /**
   * Set the checkboxes of the form the button is in.
   * @param button the button that was pressed
   * @param test decides the new state of each checkbox
   */
  const set = (button: HTMLButtonElement, test: (box: HTMLInputElement) => boolean): void => {
    for (const box of button.form?.querySelectorAll<HTMLInputElement>(`input[type=checkbox][name="${name}"]`) ?? []) box.checked = test(box);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {pick ? (
        <button type="button" className="btn-outline h-9 px-3 text-sm" onClick={(event) => set(event.currentTarget, (box) => box.dataset.pick === pick)}>
          {pickLabel}
        </button>
      ) : null}
      <button type="button" className="btn-outline h-9 px-3 text-sm" onClick={(event) => set(event.currentTarget, () => true)}>
        เลือกทั้งหมด
      </button>
      <button type="button" className="btn-outline h-9 px-3 text-sm" onClick={(event) => set(event.currentTarget, () => false)}>
        ไม่เลือก
      </button>
    </div>
  );
}
