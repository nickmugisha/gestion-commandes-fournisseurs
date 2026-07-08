import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { apiRequest } from '../api/api';
import { PageHeader, StatCard, useStoredUser, EmptyState } from './PageTools';
import PremiumAnalytics from './PremiumAnalytics';

function RL_Dashboard() {
  const user = useStoredUser();
  const [data, setData] = useState({});
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      const res = await apiRequest('/dashboard/rl');
      setData(res.data || {});
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement du dashboard RL');
    }
  };

  useEffect(() => { load(); }, []);

  const stats = data.stats || {};

  return (
    <div className="app-layout">
      <RLSidebar active="dashboard" />
      <main className="app-main">
        <div className="page-shell">
          <PageHeader kicker="Opérations" title="Cockpit Responsable Logistique" subtitle="Suivi temps réel des commandes fournisseurs, délais, stock et alertes." user={user} fallback="Responsable Logistique" />
          {error && <div className="notice error">{error}</div>}
          <div className="stats-grid">
            <StatCard icon="orders" label="Commandes actives" value={stats.commandesActives || 0} />
            <StatCard icon="warning" label="Délais dépassés" value={stats.delaisDepasses || 0} tone="danger" />
            <StatCard icon="check" label="Réceptions ce mois" value={stats.livraisonsCeMois || 0} tone="success" />
            <StatCard icon="chart" label="En attente" value={stats.enAttenteValidation || 0} tone="warning" />
          </div>
          <PremiumAnalytics mode="rl" />
          <section className="panel">
            <div className="panel-header"><div><h3 className="panel-title">Commandes à suivre</h3><p className="panel-subtitle">Les dernières commandes fournisseurs visibles par le RL.</p></div></div>
            <div className="table-scroll">
              <table className="data-table"><thead><tr><th>Commande</th><th>Fournisseur</th><th>Statut</th><th>Délai</th><th>Date</th></tr></thead>
                <tbody>{(data.commandesRecentes || []).length ? data.commandesRecentes.map((cmd) => <tr key={cmd._id || cmd.id}><td className="strong">{cmd.id || cmd.numero}</td><td>{cmd.fournisseurNom || cmd.fournisseur?.nom || '—'}</td><td>{cmd.statut}</td><td>{cmd.delai || '—'}</td><td>{cmd.date || '—'}</td></tr>) : <tr><td colSpan="5"><EmptyState text="Aucune commande récente" /></td></tr>}</tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
export default RL_Dashboard;
