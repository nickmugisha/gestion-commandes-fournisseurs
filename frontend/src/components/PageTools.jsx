import React from 'react';
import AppIcon from './AppIcon';

export const useStoredUser = () => {
  try {
    const raw = localStorage.getItem('agc_user');
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
};

export const money = (value) => {
  const amount = Number(value || 0);

  return `${amount.toLocaleString('fr-FR')} FBU`;
};

export const stockBadgeType = (item) => {
  const quantity = Number(item?.quantite || 0);
  const threshold = Number(item?.seuilCritique || 0);

  if (quantity <= 0) return 'danger';
  if (quantity <= threshold) return 'warning';

  return 'success';
};

export const getInitials = (user, fallback = 'AGC') => {
  if (!user) return fallback;

  const prenom = user.prenom || '';
  const nom = user.nom || '';

  const initials = `${prenom[0] || ''}${nom[0] || ''}`.toUpperCase();

  return initials || fallback;
};

export function UserBadge({ user, fallback = 'Utilisateur' }) {
  const fullName = user
    ? `${user.prenom || ''} ${user.nom || ''}`.trim()
    : fallback;

  const initials = getInitials(user, 'U');

  return (
    <div className="user-pill">
      <span className="user-pill-name">{fullName || fallback}</span>

      <div className="user-avatar">
        {user?.avatar ? (
          <img src={user.avatar} alt={fullName || 'Utilisateur'} />
        ) : (
          <span>{initials}</span>
        )}
      </div>
    </div>
  );
}

export function PageHeader({ kicker, title, subtitle, user, fallback }) {
  return (
    <header className="page-header">
      <div>
        {kicker && <p className="page-kicker">{kicker}</p>}
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-subtitle">{subtitle}</p>}
      </div>

      <UserBadge user={user} fallback={fallback} />
    </header>
  );
}

export function StatCard({ icon, label, value, tone = 'default' }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-icon">
        <AppIcon name={icon || 'chart'} />
      </div>

      <div>
        <p className="stat-label">{label}</p>
        <h3 className="stat-value">{value}</h3>
      </div>
    </div>
  );
}

export function StatusBadge({ type = 'info', children }) {
  return <span className={`status-badge badge-${type}`}>{children}</span>;
}

export function EmptyState({ text = 'Aucune donnée trouvée' }) {
  return (
    <div className="empty-state">
      <AppIcon name="empty" />
      <span>{text}</span>
    </div>
  );
}