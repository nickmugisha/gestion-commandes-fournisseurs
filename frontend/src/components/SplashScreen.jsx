import React from 'react';
import './SplashScreen.css';

function SplashScreen() {
  return (
    <div className="splash-screen">
      <div className="splash-center">
        <h1 className="splash-title">AGC</h1>
        <p className="splash-subtitle">Gestion intelligente des opérations</p>
      </div>

      <div className="splash-progress-wrap">
        <div className="splash-progress-bar" />
      </div>
    </div>
  );
}

export default SplashScreen;