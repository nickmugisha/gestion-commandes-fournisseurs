import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import AdminSidebar from './AdminSidebar';
import { userAPI } from '../api/api';
import { confirmAction } from '../utils/confirmAction';
import { PageHeader, StatusBadge, useStoredUser, EmptyState } from './PageTools';
import AppIcon from './AppIcon';

function Utilisateurs() {
  const user = useStoredUser();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [roleChoice, setRoleChoice] = useState({});
  const [error, setError] = useState('');
  const load = async () => { try { setError(''); const res = await userAPI.getAll(search); setItems(res.data || []); } catch (err) { setError(err.message); } };
  useEffect(() => { load(); }, []);
  const approve = async (u) => { const role = roleChoice[u.id] || 'responsable_logistique'; if (!confirmAction({ title: 'Approuver', message: `${u.email} sera activé comme ${role}` })) return; try { await userAPI.approve(u.id, role); load(); } catch (err) { setError(err.message); } };
  const toggle = async (u) => { if (!confirmAction({ title: u.isActive ? 'Désactiver' : 'Activer', message: u.email })) return; try { await userAPI.updateStatus(u.id, !u.isActive); load(); } catch (err) { setError(err.message); } };
  return <div className="app-layout"><AdminSidebar active="utilisateurs" /><main className="app-main"><div className="page-shell">
    <PageHeader kicker="Supervision" title="Utilisateurs" subtitle="Validation des comptes, activation et attribution des rôles." user={user} fallback="AGC Admin" />
    {error && <div className="notice error">{error}</div>}
    <div className="toolbar compact"><input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} placeholder="Rechercher utilisateur..." /><button className="btn" onClick={load}><AppIcon name="search" /> Rechercher</button></div>
    <section className="panel"><div className="panel-header"><div><h3 className="panel-title">Comptes utilisateurs</h3><p className="panel-subtitle">Les nouveaux comptes restent en attente.</p></div></div><div className="table-scroll tall"><table className="data-table"><thead><tr><th>Nom</th><th>Email</th><th>Adresse</th><th>Rôle</th><th>Statut</th><th>Validation</th><th>Action</th></tr></thead><tbody>{items.length ? items.map((u) => <tr key={u.id}><td className="strong">{u.prenom} {u.nom}</td><td>{u.email}</td><td>{u.adresse}</td><td><StatusBadge type={u.role === 'admin' ? 'info' : u.role === 'pending' ? 'warning' : 'success'}>{u.role}</StatusBadge></td><td><StatusBadge type={u.isActive ? 'success' : 'warning'}>{u.isActive ? 'Actif' : 'En attente'}</StatusBadge></td><td>{u.role === 'pending' || !u.isActive ? <div className="action-row"><select className="form-select" value={roleChoice[u.id] || 'responsable_logistique'} onChange={(e) => setRoleChoice((p) => ({ ...p, [u.id]: e.target.value }))}><option value="responsable_logistique">Responsable Logistique</option><option value="admin">Admin</option></select><button className="btn success" onClick={() => approve(u)}><AppIcon name="check" /> Approuver</button></div> : 'Validé'}</td><td><button className={`btn ${u.isActive ? 'warning' : 'success'}`} onClick={() => toggle(u)}>{u.isActive ? 'Désactiver' : 'Activer'}</button></td></tr>) : <tr><td colSpan="7"><EmptyState text="Aucun utilisateur" /></td></tr>}</tbody></table></div></section>
  </div></main></div>;
}
export default Utilisateurs;
