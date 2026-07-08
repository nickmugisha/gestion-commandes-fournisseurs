import React, { useState } from 'react';
import './AuthPages.css';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api/api';
import AGCLogo from './AGCLogo';
import AppIcon from './AppIcon';

function SignupPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', adresse: '', password: '', confirmPassword: '' });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      setSuccess('');
      const res = await authAPI.register(form);
      setSuccess(res.message || 'Compte créé. Attendez la validation administrateur.');
      setForm({ nom: '', prenom: '', email: '', adresse: '', password: '', confirmPassword: '' });
    } catch (err) {
      setError(err.message || 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <span className="auth-blob one" />
      <span className="auth-blob two" />
      <span className="auth-blob three" />

      <form className="auth-card wide" onSubmit={handleSignup}>
        <div className="auth-logo-wrap"><AGCLogo variant="dark" compact /></div>
        <h1 className="auth-title">Créer un compte</h1>
        <p className="auth-subtitle">Votre compte sera validé par l’administrateur avant accès.</p>
        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <div className="auth-grid">
          <div className="auth-group">
            <label><AppIcon name="user" /> Nom</label>
            <div className="auth-input-wrap"><input value={form.nom} onChange={(e) => update('nom', e.target.value)} placeholder="Nom" /></div>
          </div>
          <div className="auth-group">
            <label><AppIcon name="user" /> Prénom</label>
            <div className="auth-input-wrap"><input value={form.prenom} onChange={(e) => update('prenom', e.target.value)} placeholder="Prénom" /></div>
          </div>
        </div>

        <div className="auth-group">
          <label><AppIcon name="email" /> Email</label>
          <div className="auth-input-wrap"><AppIcon name="email" className="auth-field-icon" /><input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="email@agc.com" /></div>
        </div>
        <div className="auth-group">
          <label><AppIcon name="location" /> Adresse</label>
          <div className="auth-input-wrap"><AppIcon name="location" className="auth-field-icon" /><input value={form.adresse} onChange={(e) => update('adresse', e.target.value)} placeholder="Bujumbura" /></div>
        </div>
        <div className="auth-grid">
          <div className="auth-group">
            <label><AppIcon name="lock" /> Mot de passe</label>
            <div className="auth-input-wrap"><input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => update('password', e.target.value)} placeholder="Mot de passe" /></div>
          </div>
          <div className="auth-group">
            <label><AppIcon name="shield" /> Confirmation</label>
            <div className="auth-input-wrap"><input type={showPassword ? 'text' : 'password'} value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} placeholder="Confirmer" /></div>
          </div>
        </div>
        <button type="button" className="auth-toggle" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Masquer les mots de passe' : 'Voir les mots de passe'}</button>
        <button className="auth-btn" disabled={loading}>{loading ? 'Création...' : 'Créer mon compte'}</button>
        <p className="auth-switch">Déjà un compte ? <button type="button" onClick={() => navigate('/login')}>Se connecter</button></p>
      </form>
    </div>
  );
}

export default SignupPage;
