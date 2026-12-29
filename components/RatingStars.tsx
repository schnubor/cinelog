'use client';

import styles from './RatingStars.module.css';

interface RatingProps {
  value: number;
  onChange: (value: number) => void;
}

export function Rating({ value, onChange }: RatingProps) {
  return (
    <div className={styles.inputGroup}>
      <input
        type="range"
        min="1"
        max="10"
        step="0.1"
        value={value || 1}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`${styles.slider} ${value === 0 ? styles.sliderInactive : ''}`}
      />
      <span className={`${styles.display} ${value === 0 ? styles.displayInactive : ''}`}>
        {value > 0 ? value.toFixed(1) : '—'}
      </span>
    </div>
  );
}
