'use client';

import { useEffect, useRef } from 'react';
import styles from './TrailerDialog.module.css';

interface TrailerDialogProps {
  /** YouTube video id */
  videoKey: string;
  title: string;
  onClose: () => void;
}

export function TrailerDialog({ videoKey, title, onClose }: TrailerDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Unmount right away, so the video stops with the click. close() returns the focus.
  const close = () => {
    ref.current?.close();
    onClose();
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-label={`Trailer for ${title}`}
      onClose={onClose}
      // The video fills the dialog, so a click on the element itself is outside it
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <button className={styles.close} onClick={close}>
        Close
      </button>
      <div className={styles.video}>
        <iframe
          src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
          title={`Trailer for ${title}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </dialog>
  );
}
