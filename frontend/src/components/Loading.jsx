import React from 'react';

export default function Loading({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'cards') {
    return (
      <div className="card-grid-3" aria-busy="true" aria-label={message}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="restaurant-card" aria-hidden="true">
            <div className="skeleton" style={{ aspectRatio: '16 / 10', borderRadius: 0 }} />
            <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div className="skeleton" style={{ height: 12, width: '35%' }} />
              <div className="skeleton" style={{ height: 22, width: '70%' }} />
              <div className="skeleton" style={{ height: 14, width: '100%' }} />
              <div className="skeleton" style={{ height: 14, width: '80%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'menu') {
    return (
      <div className="menu-items-grid" aria-busy="true" aria-label={message}>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="food-card food-card-horizontal" aria-hidden="true">
            <div className="skeleton" style={{ width: 148, minHeight: 128, borderRadius: 0 }} />
            <div style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div className="skeleton" style={{ height: 18, width: '50%' }} />
              <div className="skeleton" style={{ height: 13, width: '90%' }} />
              <div className="skeleton" style={{ height: 20, width: '25%', marginTop: 'auto' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="loading-center" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
