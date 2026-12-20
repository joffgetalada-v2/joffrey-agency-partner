'use client';

import { useState } from 'react';

/**
 * Shows or hides a bento tile's example. Hover reveals it too on devices that
 * can hover; this button makes the same reveal work with a tap or the keyboard.
 */
export function TileToggle({ controls, title }: { controls: string; title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      type="button"
      className="tile-toggle"
      aria-expanded={open}
      aria-controls={controls}
      onClick={(e) => {
        const next = !open;
        setOpen(next);
        e.currentTarget.closest('.tile')?.setAttribute('data-open', String(next));
      }}
    >
      <span className="tile-toggle-icon" aria-hidden="true" />
      {open ? 'Hide example' : 'Example'}
      <span className="sr-only">: {title}</span>
    </button>
  );
}
