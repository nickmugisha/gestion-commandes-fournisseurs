import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { fournisseurAPI } from '../api/api';
import { confirmAction } from '../utils/confirmAction';
import { PageHeader, StatusBadge, useStoredUser, EmptyState } from './PageTools';
import AppIcon from './AppIcon';

const initialForm = { nom: '', email: '', tel: '', delaiMoyen: 3, note: 4, actif: true, litiges: 0 };

function RL_Fournisseurs() {
  const user = useStoredUser();
  const [items, setItems] = useState([]); const [search, setSearch] = useState(''); const [showForm, setShowForm] = useState(false); const [form, setForm] = useState(initialForm); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const load = async () => { try { setError(''); const res = await fournisseurAPI.getAll(search); setItems(res.data || []); } catch (err) { setError(err.message); } };
  useEffect(() => { load(); }, []);
  const create = async (e) => { e.preventDefault(); try { setError(''); const res = await fournisseurAPI.create(form); setMessage(res.message); setForm(initialForm); setShowForm(false); load(); } catch (err) { setError(err.message); } };
  const remove = async (f) => { if (!confirmAction({ title: 'Supprimer fournisseur', message: f.nom })) return; try { const res = await fournisseurAPI.remove(f.id || f._id); setMessage(res.message); load(); } catch (err) { setError(err.message); } };
  return <div className="app-layout"><RLSidebar active="fournisseurs" /><main className="app-main"><div className="page-shell">
    <PageHeader kicker="Opérations" title="Fournisseurs" subtitle="Créer et gérer les fournisseurs utilisés dans les commandes." user={user} fallback="Responsable Logistique" />
    {error && <div className="notice error">{error}</div>}{message && <div className="notice success">{message}</div>}
    <div className="toolbar"><input value={search} onChange={(e)=>setSearch(e.target.value)} onKeyDown={(e)=> e.key==='Enter' && load()} placeholder="Rechercher fournisseur..." /><button className="btn secondary" onClick={load}><AppIcon name="search" /> Rechercher</button><button className="btn" onClick={()=>setShowForm(!showForm)}><AppIcon name="add" /> {showForm ? 'Fermer' : 'Ajouter fournisseur'}</button></div>
    {showForm && <form className="form-card" onSubmit={create}><div className="form-grid">{Object.keys(initialForm).map((k)=><div className="form-group" key={k}><label>{k}</label>{k === 'actif' ? <select className="form-select" value={String(form.actif)} onChange={(e)=>setForm((p)=>({...p,actif:e.target.value==='true'}))}><option value="true">Actif</option><option value="false">Inactif</option></select> : <input className="form-input" type={['delaiMoyen','note','litiges'].includes(k) ? 'number' : 'text'} value={form[k]} onChange={(e)=>setForm((p)=>({...p,[k]:e.target.value}))} />}</div>)}</div><div className="form-actions"><button className="btn"><AppIcon name="check" /> Enregistrer</button></div></form>}
    <section className="panel"><div className="panel-header"><div><h3 className="panel-title">Liste fournisseurs</h3><p className="panel-subtitle">Scroll interne pour les longues listes.</p></div></div><div className="table-scroll tall"><table className="data-table"><thead><tr><th>Nom</th><th>Email</th><th>Téléphone</th><th>Délai</th><th>Note</th><th>Litiges</th><th>Statut</th><th>Action</th></tr></thead><tbody>{items.length ? items.map((f) => <tr key={f.id || f._id}><td className="strong">{f.nom}</td><td>{f.email}</td><td>{f.tel}</td><td>{f.delaiMoyen} jours</td><td>{f.note}/5</td><td>{f.litiges}</td><td><StatusBadge type={f.actif ? 'success' : 'danger'}>{f.actif ? 'Actif' : 'Inactif'}</StatusBadge></td><td><button className="btn danger" onClick={()=>remove(f)}><AppIcon name="delete" /></button></td></tr>) : <tr><td colSpan="8"><EmptyState text="Aucun fournisseur" /></td></tr>}</tbody></table></div></section>
  </div></main></div>;
}
export default RL_Fournisseurs;
