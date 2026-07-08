import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { alerteAPI } from '../api/api';
import { PageHeader, StatusBadge, useStoredUser, EmptyState } from './PageTools';
import AppIcon from './AppIcon';

const READ_ALERTS_KEY = 'agc_rl_read_alerts';

const getAlertKey = (alerte) => {
  return (
    alerte.id ||
    alerte._id ||
    `${alerte.type || 'type'}-${alerte.niveau || 'niveau'}-${alerte.titre || 'titre'}-${alerte.message || 'message'}`
  );
};

const getReadAlertKeys = () => {
  try {
    return JSON.parse(localStorage.getItem(READ_ALERTS_KEY)) || [];
  } catch (error) {
    return [];
  }
};

const saveReadAlertKeys = (keys) => {
  localStorage.setItem(READ_ALERTS_KEY, JSON.stringify([...new Set(keys)]));
};

function RL_Alertes() {
  const user = useStoredUser();

  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const applyLocalReadStatus = (alertes) => {
    const readKeys = getReadAlertKeys();

    return (alertes || []).map((alerte) => {
      const key = getAlertKey(alerte);

      return {
        ...alerte,
        lu: alerte.lu || readKeys.includes(key),
      };
    });
  };

  const load = async () => {
    try {
      setError('');

      const res = await alerteAPI.getAll();
      const alertes = applyLocalReadStatus(res.data || []);

      setItems(alertes);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des alertes');
    }
  };

  const markAll = async () => {
    try {
      setError('');
      setMessage('');

      const currentKeys = items.map(getAlertKey);
      const previousKeys = getReadAlertKeys();

      saveReadAlertKeys([...previousKeys, ...currentKeys]);

      setItems((prev) =>
        prev.map((alerte) => ({
          ...alerte,
          lu: true,
        }))
      );

      const res = await alerteAPI.markAllRead();

      setMessage(res.message || 'Toutes les alertes visibles ont été marquées comme lues');
    } catch (err) {
      setError(err.message || 'Erreur lors du marquage des alertes');
    }
  };

  const unreadCount = items.filter((item) => !item.lu).length;

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="app-layout">
      <RLSidebar active="alertes" />

      <main className="app-main">
        <div className="page-shell">
          <PageHeader
            kicker="Suivi"
            title="Alertes logistiques"
            subtitle="Alertes opérationnelles liées au stock, commandes et délais."
            user={user}
            fallback="Responsable Logistique"
          />

          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice success">{message}</div>}

          <div className="toolbar compact">
            <div className="notice info">
              {items.length} alerte(s) — {unreadCount} non lue(s)
            </div>

            <button className="btn" onClick={markAll} disabled={items.length === 0}>
              <AppIcon name="check" /> Tout marquer lu
            </button>

            <button className="btn secondary" onClick={load}>
              <AppIcon name="refresh" /> Actualiser
            </button>
          </div>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Liste des alertes</h3>
                <p className="panel-subtitle">
                  Les alertes dynamiques restent visibles tant que le problème existe, mais elles peuvent être marquées comme lues.
                </p>
              </div>
            </div>

            <div className="table-scroll tall">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Message</th>
                    <th>Type</th>
                    <th>Niveau</th>
                    <th>Statut</th>
                  </tr>
                </thead>

                <tbody>
                  {items.length ? (
                    items.map((alerte) => (
                      <tr key={getAlertKey(alerte)}>
                        <td className="strong">{alerte.titre}</td>
                        <td>{alerte.message}</td>
                        <td>{alerte.type}</td>
                        <td>
                          <StatusBadge
                            type={
                              alerte.niveau === 'danger'
                                ? 'danger'
                                : alerte.niveau === 'warning'
                                  ? 'warning'
                                  : alerte.niveau === 'success'
                                    ? 'success'
                                    : 'info'
                            }
                          >
                            {alerte.niveau}
                          </StatusBadge>
                        </td>
                        <td>
                          <StatusBadge type={alerte.lu ? 'success' : 'warning'}>
                            {alerte.lu ? 'Lu' : 'Non lu'}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5">
                        <EmptyState text="Aucune alerte" />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default RL_Alertes;