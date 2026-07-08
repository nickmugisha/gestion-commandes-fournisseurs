import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import AGCLogo from './AGCLogo';
import AppIcon from './AppIcon';
import './AdminSidebar.css';
import { confirmAction } from '../utils/confirmAction';

const sections = [
  {
    title: 'Supervision',
    items: [
      { label: 'Dashboard', path: '/dashboard', icon: 'dashboard', active: 'dashboard' },
      { label: 'Alertes', path: '/alertes', icon: 'alerts', active: 'alertes' },
      { label: 'Utilisateurs', path: '/utilisateurs', icon: 'users', active: 'utilisateurs' },
      { label: 'Rapports / Historique', path: '/rapports', icon: 'reports', active: 'rapports' },
    ],
  },
  {
    title: 'Consultation',
    items: [
      { label: 'Commandes', path: '/commandes', icon: 'orders', active: 'commandes' },
      { label: 'Stock', path: '/stock', icon: 'stock', active: 'stock' },
      { label: 'Fournisseurs', path: '/fournisseurs', icon: 'suppliers', active: 'fournisseurs' },
    ],
  },
  {
    title: 'Système',
    items: [
      { label: 'Paramètres', path: '/parametres', icon: 'settings', active: 'parametres' },
    ],
  },
];

function AdminSidebar({ active }) {
  const navigate = useNavigate();

  const logout = () => {
    const ok = confirmAction({ title: 'Déconnexion', message: 'Voulez-vous vraiment vous déconnecter ?' });
    if (!ok) return;
    localStorage.removeItem('agc_token');
    localStorage.removeItem('agc_user');
    navigate('/login');
  };

  return (
    <aside className="side admin">
      <AGCLogo variant="light" subtitle="GESTION DE COMMANDES" />
      {sections.map((section) => (
        <div className="side-section" key={section.title}>
          <p className="side-section-title">{section.title}</p>
          {section.items.map((item) => (
            <NavLink key={item.path} to={item.path} className={`side-link ${active === item.active ? 'active' : ''}`}>
              <AppIcon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      ))}
      <button className="side-logout" onClick={logout}>
        <AppIcon name="logout" />
        Déconnexion
      </button>
    </aside>
  );
}

export default AdminSidebar;
