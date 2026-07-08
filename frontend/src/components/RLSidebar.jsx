import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import AGCLogo from './AGCLogo';
import AppIcon from './AppIcon';
import './AdminSidebar.css';
import './RLSidebar.css';
import { confirmAction } from '../utils/confirmAction';

const sections = [
  {
    title: 'Opérations',
    items: [
      { label: 'Dashboard', path: '/rl/dashboard', icon: 'dashboard', active: 'dashboard' },
      { label: 'Commandes fournisseurs', path: '/rl/commandes', icon: 'orders', active: 'commandes' },
      { label: 'Stock', path: '/rl/stock', icon: 'stock', active: 'stock' },
      { label: 'Fournisseurs', path: '/rl/fournisseurs', icon: 'suppliers', active: 'fournisseurs' },
    ],
  },
  {
    title: 'Suivi',
    items: [
      { label: 'Délais', path: '/rl/delais', icon: 'delays', active: 'delais' },
      { label: 'Alertes', path: '/rl/alertes', icon: 'alerts', active: 'alertes' },
    ],
  },
  {
    title: 'Système',
    items: [
      { label: 'Paramètres', path: '/rl/parametres', icon: 'settings', active: 'parametres' },
    ],
  },
];

function RLSidebar({ active }) {
  const navigate = useNavigate();

  const logout = () => {
    const ok = confirmAction({ title: 'Déconnexion', message: 'Voulez-vous vraiment vous déconnecter ?' });
    if (!ok) return;
    localStorage.removeItem('agc_token');
    localStorage.removeItem('agc_user');
    navigate('/login');
  };

  return (
    <aside className="side rl">
      <AGCLogo variant="light" subtitle="RESP. LOGISTIQUE" />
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

export default RLSidebar;
