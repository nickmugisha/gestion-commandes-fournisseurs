import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { stockAPI } from '../api/api';
import { confirmAction } from '../utils/confirmAction';
import {
  PageHeader,
  StatCard,
  StatusBadge,
  stockBadgeType,
  money,
  useStoredUser,
  EmptyState,
} from './PageTools';
import AppIcon from './AppIcon';

const initialForm = {
  sku: '',
  designation: '',
  quantite: 0,
  unite: 'unités',
  seuilCritique: 10,
  prixUnitaire: 0,
  categorie: 'Général',
  emplacement: 'Magasin principal',
};

const fieldLabels = {
  sku: 'SKU / Code article',
  designation: 'Désignation',
  quantite: 'Quantité initiale',
  unite: 'Unité',
  seuilCritique: 'Seuil critique',
  prixUnitaire: 'Prix unitaire',
  categorie: 'Catégorie',
  emplacement: 'Emplacement',
};

function RL_Stock() {
  const user = useStoredUser();

  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [adjust, setAdjust] = useState({});
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');

      const [res, st] = await Promise.all([
        stockAPI.getAll(search),
        stockAPI.getStats(),
      ]);

      setItems(res.data || []);
      setStats(st.data || {});
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement du stock');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateForm = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const create = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setMessage('');

      if (!form.sku || !form.designation) {
        setError('Le SKU et la désignation sont obligatoires.');
        return;
      }

      const payload = {
        ...form,
        quantite: Number(form.quantite || 0),
        seuilCritique: Number(form.seuilCritique || 0),
        prixUnitaire: Number(form.prixUnitaire || 0),
      };

      const res = await stockAPI.create(payload);

      setMessage(res.message || 'Article créé avec succès');
      setForm(initialForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message || 'Erreur lors de la création de l’article');
    }
  };

  const doAdjust = async (item) => {
    const id = item.id || item._id;
    const finalQty = adjust[id];

    if (finalQty === undefined || finalQty === '') {
      setError('Veuillez entrer la nouvelle quantité avant de valider.');
      return;
    }

    const newQuantity = Number(finalQty);

    if (Number.isNaN(newQuantity) || newQuantity < 0) {
      setError('La nouvelle quantité doit être un nombre positif ou zéro.');
      return;
    }

    const ok = confirmAction({
      title: 'Valider ajustement stock',
      message:
        `${item.designation}\n\n` +
        `Quantité actuelle: ${item.quantite} ${item.unite || ''}\n` +
        `Nouvelle quantité: ${newQuantity} ${item.unite || ''}\n\n` +
        'Cette action sera enregistrée dans l’historique du stock.',
    });

    if (!ok) return;

    try {
      setError('');
      setMessage('');

      const res = await stockAPI.adjust(id, {
        quantite: newQuantity,
        motif: 'Ajustement manuel depuis RL Stock',
      });

      setMessage(res.message || 'Stock ajusté avec succès');
      setAdjust((prev) => ({
        ...prev,
        [id]: '',
      }));
      load();
    } catch (err) {
      setError(err.message || 'Erreur lors de l’ajustement du stock');
    }
  };

  const remove = async (item) => {
    const ok = confirmAction({
      title: 'Supprimer article',
      message:
        `${item.designation}\n\n` +
        'Cette action supprimera l’article du stock. Elle doit rester exceptionnelle.',
    });

    if (!ok) return;

    try {
      setError('');
      setMessage('');

      const res = await stockAPI.remove(item.id || item._id);

      setMessage(res.message || 'Article supprimé');
      load();
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="app-layout">
      <RLSidebar active="stock" />

      <main className="app-main">
        <div className="page-shell">
          <PageHeader
            kicker="Opérations"
            title="Stock opérationnel"
            subtitle="Créer, ajuster et suivre les articles stockés. Les listes défilent dans leur bloc."
            user={user}
            fallback="Responsable Logistique"
          />

          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice success">{message}</div>}

          <div className="stats-grid">
            <StatCard
              icon="stock"
              label="Articles"
              value={stats.articles ?? items.length}
            />
            <StatCard
              icon="money"
              label="Valeur"
              value={money(stats.valeurTotale)}
              tone="success"
            />
            <StatCard
              icon="warning"
              label="Alertes"
              value={stats.alertes ?? 0}
              tone="warning"
            />
            <StatCard
              icon="warning"
              label="Ruptures"
              value={stats.ruptures ?? 0}
              tone="danger"
            />
          </div>

          <div className="toolbar">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              placeholder="Rechercher article, SKU, catégorie..."
            />

            <button className="btn secondary" onClick={load}>
              <AppIcon name="search" /> Rechercher
            </button>

            <button className="btn" onClick={() => setShowForm(!showForm)}>
              <AppIcon name="add" /> {showForm ? 'Fermer' : 'Ajouter article'}
            </button>
          </div>

          {showForm && (
            <form className="form-card" onSubmit={create}>
              <div className="panel-header">
                <div>
                  <h3 className="panel-title">Nouvel article stock</h3>
                  <p className="panel-subtitle">
                    Ajoutez un article qui sera ensuite utilisable dans les commandes fournisseurs.
                  </p>
                </div>
              </div>

              <div className="form-grid">
                {Object.keys(initialForm).map((field) => (
                  <div className="form-group" key={field}>
                    <label>{fieldLabels[field]}</label>
                    <input
                      className="form-input"
                      type={
                        ['quantite', 'seuilCritique', 'prixUnitaire'].includes(field)
                          ? 'number'
                          : 'text'
                      }
                      value={form[field]}
                      onChange={(e) => updateForm(field, e.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="form-actions">
                <button type="button" className="btn secondary" onClick={() => setShowForm(false)}>
                  Annuler
                </button>

                <button className="btn" type="submit">
                  <AppIcon name="check" /> Enregistrer article
                </button>
              </div>
            </form>
          )}

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Articles stockés</h3>
                <p className="panel-subtitle">
                  Pour corriger un stock, entrez la nouvelle quantité finale puis cliquez sur “Valider ajustement”.
                </p>
              </div>
            </div>

            <div className="table-scroll tall">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Désignation</th>
                    <th>Quantité</th>
                    <th>Seuil</th>
                    <th>Statut</th>
                    <th>Emplacement</th>
                    <th>Valeur</th>
                    <th>Ajustement stock</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="9">
                        <EmptyState text="Chargement du stock..." />
                      </td>
                    </tr>
                  ) : items.length ? (
                    items.map((item) => {
                      const id = item.id || item._id;

                      return (
                        <tr key={id}>
                          <td className="strong">{item.sku}</td>
                          <td>
                            {item.designation}
                            <br />
                            <small>{item.categorie}</small>
                          </td>
                          <td>
                            {item.quantite} {item.unite}
                          </td>
                          <td>{item.seuilCritique}</td>
                          <td>
                            <StatusBadge type={stockBadgeType(item)}>
                              {item.statut}
                            </StatusBadge>
                          </td>
                          <td>{item.emplacement}</td>
                          <td>{money(item.valeurTotale)}</td>
                          <td>
                            <div className="action-row">
                              <input
                                className="form-input"
                                style={{ width: 130 }}
                                type="number"
                                min="0"
                                value={adjust[id] || ''}
                                onChange={(e) =>
                                  setAdjust((prev) => ({
                                    ...prev,
                                    [id]: e.target.value,
                                  }))
                                }
                                placeholder="Nouvelle qtité"
                              />

                              <button
                                className="btn secondary"
                                onClick={() => doAdjust(item)}
                                type="button"
                              >
                                <AppIcon name="check" /> Valider
                              </button>
                            </div>
                          </td>
                          <td>
                            <button className="btn danger" onClick={() => remove(item)}>
                              <AppIcon name="delete" /> Supprimer
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="9">
                        <EmptyState text="Aucun article trouvé" />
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

export default RL_Stock;