import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, onClose, title, size = 'md', children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Light-dismiss fallback when clicking backdrop outside the dialog rect
  const handleBackdropPointerDown = (e) => {
    const dialog = dialogRef.current;
    if (!dialog || e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const clickedOutside =
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom;
    if (clickedOutside) {
      onClose?.();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={`crave-dialog ${size === 'lg' ? 'crave-dialog-lg' : ''}`}
      aria-labelledby={titleId}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose?.();
      }}
      onPointerDown={handleBackdropPointerDown}
    >
      <div className="crave-dialog-header">
        <h1 id={titleId}>{title}</h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onClose?.()}
          aria-label="Close dialog"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="crave-dialog-body">{children}</div>
    </dialog>
  );
}
