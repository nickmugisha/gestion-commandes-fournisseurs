import React, { useState } from 'react';
import './AuthPages.css';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api/api';
import AGCLogo from './AGCLogo';
import AppIcon from './AppIcon';

function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ email: '', password: '' });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      const res = await authAPI.login(form);
      const user = res.data.user;
      localStorage.setItem('agc_token', res.data.token);
      localStorage.setItem('agc_user', JSON.stringify(user));
      navigate(user.role === 'responsable_logistique' ? '/rl/dashboard' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <span className="auth-blob one" />
      <span className="auth-blob two" />
      <span className="auth-blob three" />

      <form className="auth-card" onSubmit={handleLogin}>
        <div className="auth-logo-wrap"><AGCLogo variant="dark" compact /></div>
        <h1 className="auth-title">Connexion</h1>
        <p className="auth-subtitle">Accédez à votre espace AGC selon votre rôle.</p>
        {error && <div className="auth-error">{error}</div>}

        <div className="auth-group">
          <label><AppIcon name="email" /> Email</label>
          <div className="auth-input-wrap">
            <AppIcon name="email" className="auth-field-icon" />
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="email@agc.com" autoComplete="email" />
          </div>
        </div>

        <div className="auth-group">
          <label><AppIcon name="lock" /> Mot de passe</label>
          <div className="auth-input-wrap">
            <AppIcon name="lock" className="auth-field-icon" />
            <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Votre mot de passe" autoComplete="current-password" />
            <button type="button" className="auth-toggle" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Masquer' : 'Voir'}</button>
          </div>
        </div>

        <button className="auth-btn" disabled={loading}>{loading ? 'Connexion...' : 'Se connecter'}</button>
        <p className="auth-switch">Pas encore de compte ? <button type="button" onClick={() => navigate('/signup')}>Créer un compte</button></p>
      </form>
    </div>
  );
}

export default LoginPage;
