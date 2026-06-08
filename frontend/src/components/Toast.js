import React, { useEffect } from 'react';

const ICONS = {
  success: '✓',
  error: '✕',
  info: '→',
};

/**
 * Toast: displays a temporary notification message.
 * Props:
 *   message  – string
 *   type     – 'success' | 'error' | 'info'
 *   onDone   – called after the toast's duration expires
 *   duration – ms (default 3000)
 */
export default function Toast({ message, type = 'info', onDone, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(onDone, duration);
    return () => clearTimeout(timer);
  }, [onDone, duration]);

  return (
    <div className={`toast toast-${type}`}>
      <span>{ICONS[type]}</span>
      {message}
    </div>
  );
}
