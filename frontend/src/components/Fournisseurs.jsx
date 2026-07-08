import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import AdminSidebar from './AdminSidebar';
import { fournisseurAPI } from '../api/api';
import { PageHeader, StatusBadge, useStoredUser, EmptyState } from './PageTools';
import AppIcon from './AppIcon';

function Fournisseurs() {
  const user = useStoredUser();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const load = async () => { try { setError(''); const res = await fournisseurAPI.getAll(search); setItems(res.data || []); } catch (err) { setError(err.message); } };
  useEffect(() => { load(); }, []);
  return <div className="app-layout"><AdminSidebar active="fournisseurs" /><main className="app-main"><div className="page-shell">
    <PageHeader kicker="Consultation" title="Fournisseurs" subtitle="Vue read-only des fournisseurs. La gestion opérationnelle se fait côté RL." user={user} fallback="AGC Admin" />
    {error && <div className="notice error">{error}</div>}
    <div className="toolbar compact"><input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Rechercher fournisseur..." /><button className="btn" onClick={load}><AppIcon name="search" /> Rechercher</button></div>
    <section className="panel"><div className="panel-header"><div><h3 className="panel-title">Répertoire fournisseurs</h3><p className="panel-subtitle">Consultation seulement.</p></div></div><div className="table-scroll tall"><table className="data-table"><thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Délai moyen</th><th>Note</th><th>Litiges</th><th>Statut</th></tr></thead><tbody>{items.length ? items.map((f) => <tr key={f._id || f.id}><td className="strong">{f.nom}</td><td>{f.email}</td><td>{f.tel}</td><td>{f.delaiMoyen} jours</td><td>{f.note}/5</td><td>{f.litiges}</td><td><StatusBadge type={f.actif ? 'success' : 'danger'}>{f.actif ? 'Actif' : 'Inactif'}</StatusBadge></td></tr>) : <tr><td colSpan="7"><EmptyState text="Aucun fournisseur trouvé" /></td></tr>}</tbody></table></div></section>
  </div></main></div>;
}
export default Fournisseurs;
