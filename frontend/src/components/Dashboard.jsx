import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import AdminSidebar from './AdminSidebar';
import { apiRequest } from '../api/api';
import { PageHeader, StatCard, useStoredUser, EmptyState } from './PageTools';
import PremiumAnalytics from './PremiumAnalytics';

function Dashboard() {
  const user = useStoredUser();
  const [data, setData] = useState({});
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');
      const res = await apiRequest('/dashboard/admin');
      setData(res.data || {});
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement du dashboard');
    }
  };

  useEffect(() => { load(); }, []);

  const stats = data.stats || {};

  return (
    <div className="app-layout">
      <AdminSidebar active="dashboard" />
      <main className="app-main">
        <div className="page-shell">
          <PageHeader kicker="Supervision" title="Dashboard Administrateur" subtitle="Vue globale des opérations, risques, commandes et stock." user={user} fallback="Administrateur" />
          {error && <div className="notice error">{error}</div>}
          <div className="stats-grid">
            <StatCard icon="orders" label="Commandes" value={stats.totalCommandes || 0} />
            <StatCard icon="chart" label="En cours" value={stats.enCours || 0} tone="info" />
            <StatCard icon="supplier" label="Fournisseurs actifs" value={stats.fournisseursActifs || 0} tone="success" />
            <StatCard icon="warning" label="Alertes" value={stats.alertesEnAttente || 0} tone="warning" />
          </div>
          <PremiumAnalytics mode="admin" />
          <section className="panel">
            <div className="panel-header"><div><h3 className="panel-title">Commandes récentes</h3><p className="panel-subtitle">Dernières activités visibles par l’administrateur.</p></div></div>
            <div className="table-scroll">
              <table className="data-table"><thead><tr><th>Commande</th><th>Fournisseur</th><th>Statut</th><th>Date</th><th>Délai</th></tr></thead>
                <tbody>{(data.commandesRecentes || []).length ? data.commandesRecentes.map((cmd) => <tr key={cmd._id || cmd.id}><td className="strong">{cmd.id || cmd.numero}</td><td>{cmd.fournisseurNom || cmd.fournisseur?.nom || '—'}</td><td>{cmd.statut}</td><td>{cmd.date || '—'}</td><td>{cmd.delai || '—'}</td></tr>) : <tr><td colSpan="5"><EmptyState text="Aucune commande récente" /></td></tr>}</tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
export default Dashboard;
