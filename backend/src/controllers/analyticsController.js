const Commande = require('../models/Commande');

const formatDateLabel = (dateValue) => {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return 'Date inconnue';
  }

  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
  });
};

const getCommandeDate = (commande) => {
  if (commande.createdAt) return commande.createdAt;
  if (commande.dateCommande) return commande.dateCommande;
  if (commande.date) return commande.date;

  if (commande._id && commande._id.getTimestamp) {
    return commande._id.getTimestamp();
  }

  return new Date();
};

const getCommandeStatus = (commande) => {
  const raw = commande.statut || commande.status || commande.etat || 'En attente';
  const value = String(raw).trim();

  if (!value) return 'En attente';

  const lower = value.toLowerCase();

  if (lower.includes('reç') || lower.includes('rec')) return 'Reçue';
  if (lower.includes('attente')) return 'En attente';
  if (lower.includes('cours')) return 'En cours';
  if (lower.includes('annul')) return 'Annulée';
  if (lower.includes('retard')) return 'En retard';

  return value;
};

const getOverview = async (req, res) => {
  try {
    const commandes = await Commande.find({})
      .sort({
        createdAt: 1,
        dateCommande: 1,
        date: 1,
      })
      .lean();

    const fluxMap = new Map();
    const statusMap = new Map();

    commandes.forEach((commande) => {
      const dateLabel = formatDateLabel(getCommandeDate(commande));
      const statusLabel = getCommandeStatus(commande);

      fluxMap.set(dateLabel, (fluxMap.get(dateLabel) || 0) + 1);
      statusMap.set(statusLabel, (statusMap.get(statusLabel) || 0) + 1);
    });

    const fluxCommandes = Array.from(fluxMap.entries())
      .map(([label, value]) => ({
        label,
        value,
      }))
      .slice(-8);

    const repartitionStatuts = Array.from(statusMap.entries()).map(
      ([label, value]) => ({
        label,
        value,
      })
    );

    return res.json({
      success: true,
      data: {
        fluxCommandes,
        repartitionStatuts,
      },
    });
  } catch (error) {
    console.error('Erreur analytics overview:', error);

    return res.status(500).json({
      success: false,
      message: 'Erreur lors du chargement des statistiques.',
    });
  }
};

module.exports = {
  getOverview,
};