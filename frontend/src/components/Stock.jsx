import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import AdminSidebar from './AdminSidebar';
import { stockAPI } from '../api/api';
import { PageHeader, StatCard, StatusBadge, stockBadgeType, money, useStoredUser, EmptyState } from './PageTools';
import AppIcon from './AppIcon';

function Stock() {
  const user = useStoredUser();
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const load = async () => { try { setError(''); const [res, st] = await Promise.all([stockAPI.getAll(search), stockAPI.getStats()]); setItems(res.data || []); setStats(st.data || {}); } catch (err) { setError(err.message); } };
  useEffect(() => { load(); }, []);
  return <div className="app-layout"><AdminSidebar active="stock" /><main className="app-main"><div className="page-shell">
    <PageHeader kicker="Consultation" title="Stock" subtitle="Vue read-only du stock. Les ajustements se font côté Responsable Logistique." user={user} fallback="AGC Admin" />
    {error && <div className="notice error">{error}</div>}
    <div className="stats-grid"><StatCard icon="stock" label="Articles" value={stats.articles ?? items.length} /><StatCard icon="money" label="Valeur totale" value={money(stats.valeurTotale)} tone="success" /><StatCard icon="warning" label="Alertes" value={stats.alertes ?? 0} tone="warning" /><StatCard icon="warning" label="Ruptures" value={stats.ruptures ?? 0} tone="danger" /></div>
    <div className="toolbar compact"><input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Rechercher article, SKU, catégorie..." /><button className="btn" onClick={load}><AppIcon name="search" /> Rechercher</button></div>
    <section className="panel"><div className="panel-header"><div><h3 className="panel-title">Articles stockés</h3><p className="panel-subtitle">La table est scrollable dans ce bloc.</p></div></div><div className="table-scroll tall"><table className="data-table"><thead><tr><th>SKU</th><th>Désignation</th><th>Quantité</th><th>Seuil</th><th>Statut</th><th>Emplacement</th><th>Catégorie</th><th>Valeur</th></tr></thead><tbody>{items.length ? items.map((it) => <tr key={it._id || it.id}><td className="strong">{it.sku}</td><td>{it.designation}</td><td>{it.quantite} {it.unite}</td><td>{it.seuilCritique}</td><td><StatusBadge type={stockBadgeType(it)}>{it.statut}</StatusBadge></td><td>{it.emplacement}</td><td>{it.categorie}</td><td>{money(it.valeurTotale)}</td></tr>) : <tr><td colSpan="8"><EmptyState text="Aucun article trouvé" /></td></tr>}</tbody></table></div></section>
  </div></main></div>;
}
export default Stock;
