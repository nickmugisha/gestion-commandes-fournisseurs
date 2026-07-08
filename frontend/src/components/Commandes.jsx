import React, { useEffect, useState } from 'react';
import './WorkflowPages.css';
import AdminSidebar from './AdminSidebar';
import { commandeAPI, fournisseurAPI } from '../api/api';
import {
  PageHeader,
  StatusBadge,
  money,
  useStoredUser,
  EmptyState,
} from './PageTools';
import AppIcon from './AppIcon';

const STATUTS = ['', 'En attente', 'Validée', 'En cours', 'Reçue', 'Annulée'];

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

function Commandes() {
  const user = useStoredUser();

  const [items, setItems] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setError('');

      const [commandesRes, fournisseursRes] = await Promise.all([
        commandeAPI.getAll(search, statut),
        fournisseurAPI.getAll(),
      ]);

      setItems(commandesRes.data || []);
      setFournisseurs(fournisseursRes.data || []);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des commandes');
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="app-layout">
      <AdminSidebar active="commandes" />

      <main className="app-main">
        <div className="page-shell">
          <PageHeader
            kicker="Consultation"
            title="Commandes fournisseurs"
            subtitle="Vue read-only pour supervision administrative. Les opérations se font côté Responsable Logistique."
            user={user}
            fallback="AGC Admin"
          />

          {error && <div className="notice error">{error}</div>}

          <div className="toolbar three">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && load()}
              placeholder="Rechercher commande, fournisseur, article..."
            />

            <select value={statut} onChange={(event) => setStatut(event.target.value)}>
              {STATUTS.map((item) => (
                <option key={item} value={item}>
                  {item || 'Tous les statuts'}
                </option>
              ))}
            </select>

            <button className="btn" onClick={load}>
              <AppIcon name="search" /> Rechercher
            </button>
          </div>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Liste des commandes</h3>
                <p className="panel-subtitle">Consultation seulement.</p>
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
                  </tr>
                </thead>

                <tbody>
                  {items.length ? (
                    items.map((commande) => {
                      const status = getCommandeStatus(commande);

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
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="7">
                        <EmptyState text="Aucune commande trouvée" />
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

export default Commandes;