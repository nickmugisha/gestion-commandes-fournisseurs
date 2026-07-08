const safe = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  return String(value);
};

const escapeHtml = (value) => {
  return safe(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const formatMoney = (value) => {
  return `${Number(value || 0).toLocaleString('fr-FR')} FBU`;
};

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

      return qty ? `${name} x ${qty}` : name;
    })
    .join(', ');
};

const getDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return safe(value);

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

  if (Number.isFinite(parsed) && parsed >= 0) {
    return `${parsed} jours`;
  }

  return '—';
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

export const exportRapportPDF = ({
  commandes = [],
  fournisseurs = [],
  stock = [],
  user = null,
}) => {
  const generatedBy = user
    ? `${user.prenom || ''} ${user.nom || ''}`.trim()
    : 'AGC Admin';

  const totalCommandes = commandes.length;
  const totalValue = commandes.reduce((sum, c) => sum + getCommandeTotal(c), 0);

  const stats = {
    recue: commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'Reçue').length,
    attente: commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'En attente').length,
    cours: commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'En cours').length,
    retard: commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'En retard').length,
    annulee: commandes.filter((c) => normalizeStatus(c.statut || c.status) === 'Annulée').length,
  };

  const activeSuppliers = fournisseurs.filter((f) => f.actif !== false).length;

  const criticalStock = stock.filter((item) => {
    return Number(item.quantite || 0) <= Number(item.seuilCritique || 0);
  });

  const recentCommandes = [...commandes].slice(0, 12);

  const observations = [];

  if (stats.retard > 0) {
    observations.push(`${stats.retard} commande(s) sont en retard et demandent un suivi.`);
  }

  if (criticalStock.length > 0) {
    observations.push(`${criticalStock.length} article(s) sont au seuil critique ou en rupture.`);
  }

  if (stats.attente > 0) {
    observations.push(`${stats.attente} commande(s) sont encore en attente de traitement.`);
  }

  if (!observations.length) {
    observations.push('Aucune anomalie majeure détectée dans les données actuelles.');
  }

  const commandeRows = recentCommandes
    .map(
      (commande) => `
        <tr>
          <td class="strong">${escapeHtml(getNumero(commande))}</td>
          <td>${escapeHtml(getFournisseurName(commande, fournisseurs))}</td>
          <td>${escapeHtml(getArticleText(commande))}</td>
          <td class="money">${escapeHtml(formatMoney(getCommandeTotal(commande)))}</td>
          <td>${escapeHtml(getCommandeDate(commande))}</td>
          <td>${escapeHtml(getDelai(commande))}</td>
          <td>${escapeHtml(normalizeStatus(commande.statut || commande.status))}</td>
        </tr>
      `
    )
    .join('');

  const stockRows = criticalStock.length
    ? criticalStock
        .slice(0, 10)
        .map(
          (item) => `
            <tr>
              <td class="strong">${escapeHtml(item.sku)}</td>
              <td>${escapeHtml(item.designation)}</td>
              <td>${escapeHtml(item.categorie)}</td>
              <td>${escapeHtml(item.quantite)}</td>
              <td>${escapeHtml(item.seuilCritique)}</td>
              <td>${escapeHtml(item.emplacement)}</td>
            </tr>
          `
        )
        .join('')
    : `
      <tr>
        <td colspan="6">Aucun article critique actuellement.</td>
      </tr>
    `;

  const observationsRows = observations
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>AGC - Rapport de supervision</title>

        <style>
          * {
            box-sizing: border-box;
          }

          body {
            margin: 0;
            padding: 28px;
            font-family: Arial, sans-serif;
            color: #111827;
            background: #ffffff;
          }

          .report-header {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            border-bottom: 3px solid #12312f;
            padding-bottom: 18px;
            margin-bottom: 22px;
          }

          .brand {
            display: flex;
            flex-direction: column;
            gap: 5px;
          }

          .brand-kicker {
            color: #0f766e;
            text-transform: uppercase;
            letter-spacing: 3px;
            font-size: 10px;
            font-weight: 900;
          }

          h1 {
            margin: 0;
            font-size: 24px;
            color: #12312f;
          }

          .meta {
            text-align: right;
            font-size: 11px;
            color: #64706b;
            line-height: 1.5;
          }

          .summary-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 10px;
            margin-bottom: 22px;
          }

          .summary-card {
            border: 1px solid #dde4df;
            border-radius: 12px;
            padding: 12px;
            background: #f8faf7;
          }

          .summary-card small {
            display: block;
            color: #64706b;
            font-size: 10px;
            font-weight: 800;
            margin-bottom: 7px;
          }

          .summary-card strong {
            color: #12312f;
            font-size: 18px;
            font-weight: 900;
          }

          .section {
            margin-top: 24px;
            page-break-inside: avoid;
          }

          .section h2 {
            margin: 0 0 10px;
            font-size: 16px;
            color: #12312f;
          }

          .status-grid {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 8px;
            margin-bottom: 18px;
          }

          .status-box {
            border: 1px solid #dde4df;
            border-radius: 10px;
            padding: 10px;
            background: #ffffff;
          }

          .status-box small {
            display: block;
            color: #64706b;
            font-weight: 800;
            font-size: 10px;
            margin-bottom: 5px;
          }

          .status-box strong {
            font-size: 16px;
            color: #111827;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10.5px;
          }

          th {
            background: #12312f;
            color: white;
            text-align: left;
            padding: 8px;
            font-size: 10px;
          }

          td {
            border-bottom: 1px solid #e5e7eb;
            padding: 8px;
            vertical-align: top;
          }

          tr:nth-child(even) td {
            background: #f8faf7;
          }

          .strong {
            font-weight: 900;
            color: #12312f;
          }

          .money {
            white-space: nowrap;
            font-weight: 800;
          }

          .observations {
            border: 1px solid #dde4df;
            border-left: 5px solid #0f766e;
            border-radius: 10px;
            padding: 12px 14px;
            background: #f8faf7;
            font-size: 12px;
          }

          .observations ul {
            margin: 0;
            padding-left: 18px;
          }

          .observations li {
            margin: 5px 0;
          }

          .footer {
            margin-top: 28px;
            padding-top: 10px;
            border-top: 1px solid #dde4df;
            color: #64706b;
            font-size: 10px;
          }

          @media print {
            body {
              padding: 18px;
            }

            .section {
              page-break-inside: avoid;
            }
          }
        </style>
      </head>

      <body>
        <div class="report-header">
          <div class="brand">
            <span class="brand-kicker">Rapport opérationnel</span>
            <h1>AGC - Supervision commandes et stock</h1>
          </div>

          <div class="meta">
            Généré le ${escapeHtml(new Date().toLocaleDateString('fr-FR'))}<br />
            Généré par ${escapeHtml(generatedBy || 'AGC Admin')}<br />
            Source: données actuelles de l'application
          </div>
        </div>

        <div class="summary-grid">
          <div class="summary-card">
            <small>Total commandes</small>
            <strong>${escapeHtml(totalCommandes)}</strong>
          </div>

          <div class="summary-card">
            <small>Valeur commandes</small>
            <strong>${escapeHtml(formatMoney(totalValue))}</strong>
          </div>

          <div class="summary-card">
            <small>Fournisseurs actifs</small>
            <strong>${escapeHtml(activeSuppliers)}</strong>
          </div>

          <div class="summary-card">
            <small>Articles critiques</small>
            <strong>${escapeHtml(criticalStock.length)}</strong>
          </div>
        </div>

        <div class="section">
          <h2>Répartition des commandes</h2>

          <div class="status-grid">
            <div class="status-box">
              <small>Reçues</small>
              <strong>${stats.recue}</strong>
            </div>

            <div class="status-box">
              <small>En attente</small>
              <strong>${stats.attente}</strong>
            </div>

            <div class="status-box">
              <small>En cours</small>
              <strong>${stats.cours}</strong>
            </div>

            <div class="status-box">
              <small>En retard</small>
              <strong>${stats.retard}</strong>
            </div>

            <div class="status-box">
              <small>Annulées</small>
              <strong>${stats.annulee}</strong>
            </div>
          </div>
        </div>

        <div class="section">
          <h2>Commandes fournisseurs récentes</h2>

          <table>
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
              ${
                commandeRows ||
                '<tr><td colspan="7">Aucune commande disponible.</td></tr>'
              }
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2>Stock à surveiller</h2>

          <table>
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
              ${stockRows}
            </tbody>
          </table>
        </div>

        <div class="section">
          <h2>Observations automatiques</h2>

          <div class="observations">
            <ul>${observationsRows}</ul>
          </div>
        </div>

        <div class="footer">
          AGC - Rapport généré automatiquement depuis les données de l'application. Ce rapport est destiné à la supervision opérationnelle.
        </div>
      </body>
    </html>
  `;

  const printWindow = window.open('', '_blank');

  if (!printWindow) {
    throw new Error('Impossible d’ouvrir la fenêtre PDF. Autorisez les popups.');
  }

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 400);
};