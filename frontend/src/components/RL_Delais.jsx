import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { commandeAPI } from '../api/api';
import { PageHeader, StatusBadge, useStoredUser, EmptyState } from './PageTools';
import AppIcon from './AppIcon';

function priority(c) {
  const d = String(c.delai || '');
  if (d.includes('retard')) return ['danger', 'Urgent'];
  if (d.includes("Aujourd")) return ['warning', 'Aujourd’hui'];
  return ['info', 'À suivre'];
}

function RL_Delais() {
  const user = useStoredUser(); const [items,setItems]=useState([]); const [search,setSearch]=useState(''); const [error,setError]=useState('');
  const load = async () => { try { setError(''); const res=await commandeAPI.getAll(search,''); setItems((res.data||[]).filter(c=>!['Reçue','Annulée'].includes(c.statut))); } catch(err){ setError(err.message); } };
  useEffect(()=>{load();},[]);
  return <div className="app-layout"><RLSidebar active="delais" /><main className="app-main"><div className="page-shell">
    <PageHeader kicker="Suivi" title="Suivi des délais" subtitle="Priorisez les commandes en retard ou proches de la date prévue." user={user} fallback="Responsable Logistique" />
    {error && <div className="notice error">{error}</div>}
    <div className="toolbar compact"><input value={search} onChange={(e)=>setSearch(e.target.value)} onKeyDown={(e)=> e.key==='Enter' && load()} placeholder="Rechercher commande ou fournisseur..." /><button className="btn" onClick={load}><AppIcon name="search" /> Rechercher</button></div>
    <section className="panel"><div className="panel-header"><div><h3 className="panel-title">Commandes à suivre</h3><p className="panel-subtitle">Scroll interne pour garder la page stable.</p></div></div><div className="table-scroll tall"><table className="data-table"><thead><tr><th>Commande</th><th>Fournisseur</th><th>Date</th><th>Délai restant</th><th>Statut</th><th>Priorité</th></tr></thead><tbody>{items.length ? items.map(c=>{ const [tone,label]=priority(c); return <tr key={c._id}><td className="strong">{c.id}</td><td>{c.fournisseurNom}</td><td>{c.date}</td><td>{c.delai}</td><td><StatusBadge>{c.statut}</StatusBadge></td><td><StatusBadge type={tone}>{label}</StatusBadge></td></tr>;}) : <tr><td colSpan="6"><EmptyState text="Aucune commande à suivre" /></td></tr>}</tbody></table></div></section>
  </div></main></div>;
}
export default RL_Delais;
