import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import RLSidebar from './RLSidebar';
import { commandeAPI, fournisseurAPI, stockAPI } from '../api/api';
import { confirmAction } from '../utils/confirmAction';
import {
  PageHeader,
  StatusBadge,
  money,
  useStoredUser,
  EmptyState,
} from './PageTools';
import AppIcon from './AppIcon';

const STATUTS = ['En attente', 'Validée', 'En cours', 'Reçue', 'Annulée'];

const initialForm = {
  fournisseur: '',
  statut: 'En attente',
  delaiJours: 3,
  itemMode: 'existing',
  stock: '',
  sku: '',
  designation: '',
  quantite: 1,
  unite: 'unités',
  prixUnitaire: 0,
  emplacement: 'Magasin principal',
  categorie: 'Général',
  seuilCritique: 10,
  commentaire: '',
};

const getCommandeNumber = (commande) => {
  return (
    commande.numero ||
    commande.reference ||
    commande.codeCommande ||
    commande.id ||
    commande._id ||
    '—'
  );
};

const getCommandeStatus = (commande) => {
  return commande.statut || commande.status || commande.etat || 'En attente';
};

const getFournisseurName = (commande, fournisseurs = []) => {
  if (commande.fournisseur?.nom) return commande.fournisseur.nom;
  if (commande.fournisseurNom) return commande.fournisseurNom;
  if (commande.fournisseurName) return commande.fournisseurName;
  if (commande.fournisseurLabel) return commande.fournisseurLabel;

  const fournisseurId =
    typeof commande.fournisseur === 'string'
      ? commande.fournisseur
      : commande.fournisseur?._id || commande.fournisseur?.id;

  if (fournisseurId) {
    const found = fournisseurs.find((f) => {
      return String(f._id || f.id) === String(fournisseurId);
    });

    if (found?.nom) return found.nom;
  }

  return 'Fournisseur inconnu';
};

const getCommandeItems = (commande) => {
  return commande.items || commande.articles || commande.lignes || commande.produits || [];
};

const getArticlesText = (commande) => {
  const articles = getCommandeItems(commande);

  if (!articles.length) {
    return commande.article || commande.articleNom || commande.designation || '—';
  }

  return articles
    .map((article) => {
      const name =
        article.designation ||
        article.articleNom ||
        article.nom ||
        article.stock?.designation ||
        article.stock?.nom ||
        article.sku ||
        'Article';

      const quantite = article.quantite || article.qte;

      return quantite ? `${name} × ${quantite}` : name;
    })
    .join(', ');
};

const getCommandeTotal = (commande) => {
  const directTotal =
    commande.total ??
    commande.montantTotal ??
    commande.montant ??
    commande.totalCommande;

  if (Number(directTotal) > 0) {
    return Number(directTotal);
  }

  const articles = getCommandeItems(commande);

  return articles.reduce((sum, article) => {
    const quantite = Number(article.quantite || article.qte || 0);
    const prix = Number(article.prixUnitaire || article.prix || article.price || 0);

    return sum + quantite * prix;
  }, 0);
};

const getCommandeDate = (commande) => {
  const rawDate = commande.dateCommande || commande.date || commande.createdAt;

  if (!rawDate) return '—';

  const date = new Date(rawDate);

  if (Number.isNaN(date.getTime())) {
    return String(rawDate);
  }

  return date.toLocaleDateString('fr-FR');
};

const getCommandeDelai = (commande) => {
  const directDelai =
    commande.delai ??
    commande.delaiJours ??
    commande.delaiLivraison ??
    commande.deliveryDelay;

  if (directDelai !== undefined && directDelai !== null && directDelai !== '') {
    const parsed = parseInt(String(directDelai), 10);

    if (Number.isFinite(parsed) && parsed >= 0) {
      return `${parsed} jours`;
    }
  }

  const start = new Date(commande.dateCommande || commande.date || commande.createdAt);
  const end = new Date(
    commande.dateLivraisonPrevue ||
      commande.datePrevue ||
      commande.dateReceptionPrevue ||
      commande.dateLivraison
  );

  if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return `${Math.max(diff, 0)} jours`;
  }

  return '—';
};

function RL_Commandes() {
  const user = useStoredUser();

  const [commandes, setCommandes] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [stock, setStock] = useState([]);

  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');

      const [commandesRes, fournisseursRes, stockRes] = await Promise.all([
        commandeAPI.getAll(search, statut),
        fournisseurAPI.getAll(),
        stockAPI.getAll(),
      ]);

      setCommandes(commandesRes.data || []);
      setFournisseurs(fournisseursRes.data || []);
      setStock(stockRes.data || []);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des commandes');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const update = (field, value) => {
    setForm((prev) => {
      const next = {
        ...prev,
        [field]: value,
      };

      if (field === 'stock') {
        const found = stock.find((item) => {
          return String(item.id || item._id) === String(value);
        });

        if (found) {
          next.sku = found.sku || '';
          next.designation = found.designation || '';
          next.unite = found.unite || 'unités';
          next.prixUnitaire = found.prixUnitaire || 0;
          next.emplacement = found.emplacement || 'Magasin principal';
          next.categorie = found.categorie || 'Général';
          next.seuilCritique = found.seuilCritique || 10;
        }
      }

      if (field === 'itemMode' && value === 'new') {
        next.stock = '';
        next.sku = '';
        next.designation = '';
      }

      return next;
    });
  };

  const create = async (event) => {
    event.preventDefault();

    try {
      setError('');
      setMessage('');

      const item = {
        stock: form.itemMode === 'existing' ? form.stock : undefined,
        sku: form.sku,
        designation: form.designation,
        quantite: Number(form.quantite || 0),
        unite: form.unite,
        prixUnitaire: Number(form.prixUnitaire || 0),
        emplacement: form.emplacement,
        categorie: form.categorie,
        seuilCritique: Number(form.seuilCritique || 10),
      };

      const selectedFournisseur = fournisseurs.find((f) => {
        return String(f._id || f.id) === String(form.fournisseur);
      });

      const res = await commandeAPI.create({
        fournisseur: form.fournisseur,
        fournisseurNom: selectedFournisseur?.nom || '',
        statut: form.statut,
        delaiJours: Number(form.delaiJours || 3),
        commentaire: form.commentaire,
        items: [item],
        articles: [item],
      });

      setMessage(res.message || 'Commande créée avec succès');
      setForm(initialForm);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message || 'Erreur lors de la création');
    }
  };

  const changeStatus = async (commande, nextStatus) => {
    const currentStatus = getCommandeStatus(commande);

    if (currentStatus === nextStatus) return;

    const info =
      nextStatus === 'Reçue'
        ? 'Le stock sera augmenté automatiquement.'
        : nextStatus === 'Annulée'
          ? 'Le stock ne changera pas.'
          : `Passer à ${nextStatus}`;

    const ok = confirmAction({
      title: 'Changer statut',
      message: `${getCommandeNumber(commande)} : ${info}`,
    });

    if (!ok) return;

    try {
      setError('');
      setMessage('');

      const res = await commandeAPI.updateStatus(commande._id || commande.id, nextStatus);

      setMessage(res.message || 'Statut modifié avec succès');
      load();
    } catch (err) {
      setError(err.message || 'Erreur lors du changement de statut');
    }
  };

  const remove = async (commande) => {
    const ok = confirmAction({
      title: 'Supprimer commande',
      message: `${getCommandeNumber(
        commande
      )}. Une commande reçue ne peut pas être supprimée.`,
    });

    if (!ok) return;

    try {
      setError('');
      setMessage('');

      const res = await commandeAPI.remove(commande._id || commande.id);

      setMessage(res.message || 'Commande supprimée avec succès');
      load();
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression');
    }
  };

  return (
    <div className="app-layout">
      <RLSidebar active="commandes" />

      <main className="app-main">
        <div className="page-shell">
          <PageHeader
            kicker="Opérations"
            title="Commandes fournisseurs"
            subtitle="Créer une commande n’augmente pas le stock. La réception augmente le stock."
            user={user}
            fallback="Responsable Logistique"
          />

          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice success">{message}</div>}

          <div className="toolbar">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && load()}
              placeholder="Rechercher commande, fournisseur, article..."
            />

            <select value={statut} onChange={(event) => setStatut(event.target.value)}>
              <option value="">Tous les statuts</option>
              {STATUTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button className="btn secondary" onClick={load}>
              <AppIcon name="search" /> Rechercher
            </button>

            <button className="btn" onClick={() => setShowForm(!showForm)}>
              <AppIcon name="add" /> {showForm ? 'Fermer' : 'Nouvelle commande'}
            </button>
          </div>

          {showForm && (
            <form className="form-card" onSubmit={create}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Fournisseur</label>
                  <select
                    className="form-select"
                    value={form.fournisseur}
                    onChange={(event) => update('fournisseur', event.target.value)}
                    required
                  >
                    <option value="">Sélectionner</option>
                    {fournisseurs.map((fournisseur) => (
                      <option
                        key={fournisseur.id || fournisseur._id}
                        value={fournisseur.id || fournisseur._id}
                      >
                        {fournisseur.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Statut</label>
                  <select
                    className="form-select"
                    value={form.statut}
                    onChange={(event) => update('statut', event.target.value)}
                  >
                    <option>En attente</option>
                    <option>Validée</option>
                    <option>En cours</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Délai prévu</label>
                  <input
                    className="form-input"
                    type="number"
                    value={form.delaiJours}
                    onChange={(event) => update('delaiJours', event.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Type article</label>
                  <select
                    className="form-select"
                    value={form.itemMode}
                    onChange={(event) => update('itemMode', event.target.value)}
                  >
                    <option value="existing">Article existant</option>
                    <option value="new">Nouvel article</option>
                  </select>
                </div>

                {form.itemMode === 'existing' && (
                  <div className="form-group">
                    <label>Article stock</label>
                    <select
                      className="form-select"
                      value={form.stock}
                      onChange={(event) => update('stock', event.target.value)}
                    >
                      <option value="">Sélectionner</option>
                      {stock.map((item) => (
                        <option key={item.id || item._id} value={item.id || item._id}>
                          {item.designation} — {item.quantite}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {[
                  'sku',
                  'designation',
                  'quantite',
                  'unite',
                  'prixUnitaire',
                  'emplacement',
                  'categorie',
                  'seuilCritique',
                ].map((field) => (
                  <div className="form-group" key={field}>
                    <label>{field}</label>
                    <input
                      className="form-input"
                      type={
                        ['quantite', 'prixUnitaire', 'seuilCritique'].includes(field)
                          ? 'number'
                          : 'text'
                      }
                      value={form[field]}
                      onChange={(event) => update(field, event.target.value)}
                    />
                  </div>
                ))}
              </div>

              <div className="form-group" style={{ marginTop: 14 }}>
                <label>Commentaire</label>
                <textarea
                  className="form-textarea"
                  value={form.commentaire}
                  onChange={(event) => update('commentaire', event.target.value)}
                />
              </div>

              <div className="form-actions">
                <button className="btn">
                  <AppIcon name="check" /> Créer commande
                </button>
              </div>
            </form>
          )}

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Commandes fournisseurs</h3>
                <p className="panel-subtitle">La liste défile dans ce bloc.</p>
              </div>
            </div>

            <div className="table-scroll tall">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>N°</th>
                    <th>Fournisseur</th>
                    <th>Articles</th>
                    <th>Total</th>
                    <th>Date</th>
                    <th>Délai</th>
                    <th>Statut</th>
                    <th>Changer</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {commandes.length ? (
                    commandes.map((commande) => {
                      const status = getCommandeStatus(commande);
                      const isLocked = ['Reçue', 'Annulée'].includes(status);

                      return (
                        <tr key={commande._id || commande.id}>
                          <td className="strong">{getCommandeNumber(commande)}</td>

                          <td>{getFournisseurName(commande, fournisseurs)}</td>

                          <td>{getArticlesText(commande)}</td>

                          <td>{money(getCommandeTotal(commande))}</td>

                          <td>{getCommandeDate(commande)}</td>

                          <td>{getCommandeDelai(commande)}</td>

                          <td>
                            <StatusBadge>{status}</StatusBadge>
                          </td>

                          <td>
                            <select
                              className="form-select"
                              value={status}
                              disabled={isLocked}
                              onChange={(event) =>
                                changeStatus(commande, event.target.value)
                              }
                            >
                              {STATUTS.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td>
                            <button
                              className="btn danger"
                              disabled={status === 'Reçue'}
                              onClick={() => remove(commande)}
                            >
                              <AppIcon name="delete" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="9">
                        <EmptyState text="Aucune commande" />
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

export default RL_Commandes;