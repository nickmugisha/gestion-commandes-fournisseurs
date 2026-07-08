import React, { useEffect, useMemo, useState } from 'react';
import './WorkflowPages.css';
import AdminSidebar from './AdminSidebar';
import { commandeAPI, fournisseurAPI, stockAPI } from '../api/api';
import {
  PageHeader,
  StatCard,
  StatusBadge,
  useStoredUser,
  EmptyState,
  money,
} from './PageTools';
import AppIcon from './AppIcon';
import { exportRapportPDF } from '../utils/exportRapportPDF';

const STATUTS = ['', 'En attente', 'Validée', 'En cours', 'Reçue', 'Annulée', 'En retard'];

const normalizeStatus = (value) => {
  const status = String(value || 'En attente').trim();

  if (status === 'Livré') return 'Reçue';
  if (status === 'Annulé') return 'Annulée';

  return status || 'En attente';
};

const getItems = (commande) => {
  return commande.items || commande.articles || commande.lignes || commande.produits || [];
};

const getCommandeTotal = (commande) => {
  const direct =
    commande.total ??
    commande.montantTotal ??
    commande.montant ??
    commande.totalCommande;

  if (Number(direct) > 0) return Number(direct);

  return getItems(commande).reduce((sum, item) => {
    return (
      sum +
      Number(item.quantite || item.qte || 0) *
        Number(item.prixUnitaire || item.prix || item.price || 0)
    );
  }, 0);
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

const getArticleText = (commande) => {
  const items = getItems(commande);

  if (!items.length) return commande.article || commande.designation || '—';

  return items
    .map((item) => {
      const name =
        item.designation ||
        item.nom ||
        item.articleNom ||
        item.stock?.designation ||
        item.sku ||
        'Article';

      const qty = item.quantite || item.qte;

      return qty ? `${name} × ${qty}` : name;
    })
    .join(', ');
};

const getNumero = (commande) => {
  return (
    commande.numero ||
    commande.reference ||
    commande.codeCommande ||
    commande.id ||
    commande._id ||
    '—'
  );
};

const getDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString('fr-FR');
};

const getCommandeDate = (commande) => {
  return getDate(commande.dateCommande || commande.date || commande.createdAt);
};

const getDelai = (commande) => {
  const direct =
    commande.delaiJours ??
    commande.delai ??
    commande.delaiLivraison ??
    commande.deliveryDelay;

  const parsed = parseInt(String(direct), 10);

  if (Number.isFinite(parsed) && parsed >= 0) return `${parsed} jours`;

  return '—';
};

function Rapports() {
  const user = useStoredUser();

  const [commandes, setCommandes] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [stock, setStock] = useState([]);

  const [search, setSearch] = useState('');
  const [statut, setStatut] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      setMessage('');

      const [commandesRes, fournisseursRes, stockRes] = await Promise.all([
        commandeAPI.getAll(search, statut),
        fournisseurAPI.getAll(),
        stockAPI.getAll(),
      ]);

      setCommandes(commandesRes.data || []);
      setFournisseurs(fournisseursRes.data || []);
      setStock(stockRes.data || []);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement du rapport');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const totalCommandes = commandes.length;
    const valeurCommandes = commandes.reduce((sum, c) => sum + getCommandeTotal(c), 0);

    const recue = commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'Reçue').length;
    const attente = commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'En attente').length;
    const cours = commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'En cours').length;
    const retard = commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'En retard').length;
    const annulee = commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'Annulée').length;

    const fournisseursActifs = fournisseurs.filter((f) => f.actif !== false).length;

    const stockCritique = stock.filter((item) => {
      return Number(item.quantite || 0) <= Number(item.seuilCritique || 0);
    });

    return {
      totalCommandes,
      valeurCommandes,
      recue,
      attente,
      cours,
      retard,
      annulee,
      fournisseursActifs,
      stockCritique,
    };
  }, [commandes, fournisseurs, stock]);

  const downloadPDF = () => {
    try {
      exportRapportPDF({
        commandes,
        fournisseurs,
        stock,
        user,
      });

      setMessage('Rapport PDF ouvert. Choisissez “Enregistrer au format PDF”.');
    } catch (err) {
      setError(err.message || 'Impossible de générer le rapport PDF.');
    }
  };

  return (
    <div className="app-layout">
      <AdminSidebar active="rapports" />

      <main className="app-main">
        <div className="page-shell">
          <PageHeader
            kicker="Supervision"
            title="Rapports opérationnels"
            subtitle="Synthèse claire des commandes fournisseurs, statuts, valeur engagée et stock critique."
            user={user}
            fallback="AGC Admin"
          />

          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice success">{message}</div>}

          <div className="stats-grid">
            <StatCard
              icon="orders"
              label="Total commandes"
              value={stats.totalCommandes}
            />

            <StatCard
              icon="money"
              label="Valeur commandes"
              value={money(stats.valeurCommandes)}
              tone="success"
            />

            <StatCard
              icon="users"
              label="Fournisseurs actifs"
              value={stats.fournisseursActifs}
            />

            <StatCard
              icon="warning"
              label="Stock critique"
              value={stats.stockCritique.length}
              tone="warning"
            />
          </div>

          <div className="stats-grid">
            <StatCard label="Reçues" value={stats.recue} tone="success" />
            <StatCard label="En attente" value={stats.attente} />
            <StatCard label="En cours" value={stats.cours} />
            <StatCard label="En retard" value={stats.retard} tone="danger" />
          </div>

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

            <button className="btn secondary" onClick={load} disabled={loading}>
              <AppIcon name="search" /> Rechercher
            </button>

            <button className="btn" onClick={downloadPDF} disabled={loading}>
              <AppIcon name="download" /> Télécharger PDF
            </button>
          </div>

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Commandes fournisseurs</h3>
                <p className="panel-subtitle">
                  Vue propre utilisée dans le rapport PDF.
                </p>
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
                    <th>Délai prévu</th>
                    <th>Statut</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="7">
                        <EmptyState text="Chargement du rapport..." />
                      </td>
                    </tr>
                  ) : commandes.length ? (
                    commandes.map((commande) => {
                      const status = normalizeStatus(commande.statut || commande.status);

                      return (
                        <tr key={commande._id || commande.id}>
                          <td className="strong">{getNumero(commande)}</td>
                          <td>{getFournisseurName(commande, fournisseurs)}</td>
                          <td>{getArticleText(commande)}</td>
                          <td>{money(getCommandeTotal(commande))}</td>
                          <td>{getCommandeDate(commande)}</td>
                          <td>{getDelai(commande)}</td>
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

          <section className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">Stock à surveiller</h3>
                <p className="panel-subtitle">
                  Articles au seuil critique ou en rupture.
                </p>
              </div>
            </div>

            <div className="table-scroll short">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Article</th>
                    <th>Catégorie</th>
                    <th>Quantité</th>
                    <th>Seuil critique</th>
                    <th>Emplacement</th>
                  </tr>
                </thead>

                <tbody>
                  {stats.stockCritique.length ? (
                    stats.stockCritique.map((item) => (
                      <tr key={item._id || item.id || item.sku}>
                        <td className="strong">{item.sku}</td>
                        <td>{item.designation}</td>
                        <td>{item.categorie}</td>
                        <td>{item.quantite}</td>
                        <td>{item.seuilCritique}</td>
                        <td>{item.emplacement}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6">
                        <EmptyState text="Aucun article critique actuellement" />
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

export default Rapports;