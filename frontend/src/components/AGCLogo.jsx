import React from 'react';
import AppIcon from './AppIcon';
import './AGCLogo.css';

function AGCLogo({ variant = 'light', compact = false, subtitle = 'GESTION DE COMMANDES' }) {
  return (
    <div className={`agc-logo agc-logo-${variant} ${compact ? 'compact' : ''}`}>
      <div className="agc-logo-mark">
        <span className="agc-logo-orbit" />
        <AppIcon name="truck" className="agc-logo-icon" />
      </div>
      <div className="agc-logo-text">
        <strong>AGC</strong>
        {!compact && <span>{subtitle}</span>}
      </div>
    </div>
  );
}

export default AGCLogo;
