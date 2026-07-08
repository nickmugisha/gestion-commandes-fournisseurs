import React, { useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { authAPI } from '../api/api';
import { PageHeader, useStoredUser } from './PageTools';
import AppIcon from './AppIcon';

function RL_Parametres() {
  const storedUser = useStoredUser();

  const [profile, setProfile] = useState({
    nom: storedUser?.nom || '',
    prenom: storedUser?.prenom || '',
    email: storedUser?.email || '',
    adresse: storedUser?.adresse || '',
    avatar: storedUser?.avatar || '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const updateProfileField = (field, value) => {
    setProfile((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updatePasswordField = (field, value) => {
    setPasswords((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Veuillez choisir une image valide.');
      return;
    }

    if (file.size > 900 * 1024) {
      setError('Image trop grande. Choisissez une image de moins de 900 KB.');
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      updateProfileField('avatar', reader.result);
      setError('');
    };

    reader.readAsDataURL(file);
  };

  const removeAvatar = () => {
    updateProfileField('avatar', '');
  };

  const saveProfile = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setMessage('');

      const res = await authAPI.updateProfile(profile);
      const updatedUser = res.data.user;

      localStorage.setItem('agc_user', JSON.stringify(updatedUser));

      setMessage(res.message || 'Profil modifié avec succès');
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setMessage('');

      const res = await authAPI.changePassword(passwords);

      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      });

      setMessage(res.message || 'Mot de passe modifié avec succès');
    } catch (err) {
      setError(err.message || 'Erreur lors du changement de mot de passe');
    }
  };

  return (
    <div className="app-layout">
      <RLSidebar active="parametres" />

      <main className="app-main">
        <div className="page-shell">
          <PageHeader
            kicker="Système"
            title="Paramètres du profil"
            subtitle="Gérez vos informations personnelles, votre photo et votre sécurité."
            user={{ ...storedUser, ...profile }}
            fallback="Responsable Logistique"
          />

          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice success">{message}</div>}

          <div className="settings-grid">
            <section className="panel">
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Photo de profil</h3>
                  <p className="panel-subtitle">
                    Ajoutez une photo qui apparaîtra dans votre espace utilisateur.
                  </p>
                </div>
              </div>

              <div className="avatar-settings">
                <div className="profile-avatar-large">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="Profil" />
                  ) : (
                    <span>
                      {(profile.prenom?.[0] || 'R')}
                      {(profile.nom?.[0] || 'L')}
                    </span>
                  )}
                </div>

                <div className="avatar-actions">
                  <label className="btn">
                    <AppIcon name="upload" /> Choisir une photo
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleAvatarChange}
                    />
                  </label>

                  {profile.avatar && (
                    <button className="btn secondary" onClick={removeAvatar}>
                      <AppIcon name="delete" /> Retirer
                    </button>
                  )}

                  <p className="helper-text">
                    Format conseillé: carré, moins de 900 KB.
                  </p>
                </div>
              </div>
            </section>

            <form className="panel" onSubmit={saveProfile}>
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Informations personnelles</h3>
                  <p className="panel-subtitle">
                    Ces informations identifient votre compte dans AGC.
                  </p>
                </div>
              </div>

              <div className="form-grid two">
                <div className="form-group">
                  <label>Nom</label>
                  <input
                    className="form-input"
                    value={profile.nom}
                    onChange={(e) => updateProfileField('nom', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Prénom</label>
                  <input
                    className="form-input"
                    value={profile.prenom}
                    onChange={(e) => updateProfileField('prenom', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    className="form-input"
                    type="email"
                    value={profile.email}
                    onChange={(e) => updateProfileField('email', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Adresse</label>
                  <input
                    className="form-input"
                    value={profile.adresse}
                    onChange={(e) => updateProfileField('adresse', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button className="btn" type="submit">
                  <AppIcon name="save" /> Enregistrer le profil
                </button>
              </div>
            </form>

            <form className="panel" onSubmit={savePassword}>
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Sécurité</h3>
                  <p className="panel-subtitle">
                    Changez votre mot de passe régulièrement.
                  </p>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Mot de passe actuel</label>
                  <input
                    className="form-input"
                    type="password"
                    value={passwords.currentPassword}
                    onChange={(e) =>
                      updatePasswordField('currentPassword', e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Nouveau mot de passe</label>
                  <input
                    className="form-input"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) =>
                      updatePasswordField('newPassword', e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Confirmer nouveau mot de passe</label>
                  <input
                    className="form-input"
                    type="password"
                    value={passwords.confirmNewPassword}
                    onChange={(e) =>
                      updatePasswordField('confirmNewPassword', e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="form-actions">
                <button className="btn" type="submit">
                  <AppIcon name="lock" /> Changer mot de passe
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default RL_Parametres;