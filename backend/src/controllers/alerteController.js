const Alerte = require('../models/Alerte');
const Stock = require('../models/Stock');
const Commande = require('../models/Commande');

const formatDateTime = (date) => {
  if (!date) return '—';

  return new Date(date).toLocaleString('fr-FR', {
    dateStyle: 'short',
    timeStyle: 'short',
  });
};

const buildDynamicStockAlertes = async () => {
  const lowStockItems = await Stock.find({
    $expr: { $lte: ['$quantite', '$seuilCritique'] },
  }).sort({ quantite: 1 });

  return lowStockItems.map((item) => ({
    _id: `stock-${item._id}`,
    titre: item.quantite <= 0 ? 'Rupture de stock' : 'Seuil critique atteint',
    message: `${item.designation} (${item.sku}) est à ${item.quantite} ${item.unite}. Seuil critique: ${item.seuilCritique}.`,
    type: 'stock',
    niveau: item.quantite <= 0 ? 'danger' : 'warning',
    lu: false,
    relatedId: item._id,
    relatedModel: 'Stock',
    createdAt: item.updatedAt,
    date: formatDateTime(item.updatedAt),
    dynamic: true,
  }));
};

const buildDynamicCommandeAlertes = async () => {
  const now = new Date();

  const delayedCommandes = await Commande.find({
    statut: { $nin: ['Livré', 'Annulé'] },
    dateLivraisonPrevue: { $lt: now },
  })
    .populate('fournisseur', 'nom')
    .sort({ dateLivraisonPrevue: 1 });

  return delayedCommandes.map((cmd) => ({
    _id: `commande-${cmd._id}`,
    titre: 'Commande en retard',
    message: `${cmd.numero} chez ${cmd.fournisseur?.nom || 'Fournisseur inconnu'} a dépassé son délai prévu.`,
    type: 'commande',
    niveau: 'danger',
    lu: false,
    relatedId: cmd._id,
    relatedModel: 'Commande',
    createdAt: cmd.dateLivraisonPrevue,
    date: formatDateTime(cmd.dateLivraisonPrevue),
    dynamic: true,
  }));
};

exports.getAlertes = async (req, res) => {
  try {
    const search = req.query.search || '';

    const savedAlertes = await Alerte.find({
      ...(search
        ? {
            $or: [
              { titre: { $regex: search, $options: 'i' } },
              { message: { $regex: search, $options: 'i' } },
              { type: { $regex: search, $options: 'i' } },
            ],
          }
        : {}),
    }).sort({ createdAt: -1 });

    const formattedSaved = savedAlertes.map((a) => ({
      ...a.toObject(),
      date: formatDateTime(a.createdAt),
      dynamic: false,
    }));

    const stockAlertes = await buildDynamicStockAlertes();
    const commandeAlertes = await buildDynamicCommandeAlertes();

    const allAlertes = [...commandeAlertes, ...stockAlertes, ...formattedSaved].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    res.json({
      success: true,
      message: 'Alertes récupérées',
      data: allAlertes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const savedUnread = await Alerte.countDocuments({ lu: false });

    const stockAlertes = await Stock.countDocuments({
      $expr: { $lte: ['$quantite', '$seuilCritique'] },
    });

    const delayedCommandes = await Commande.countDocuments({
      statut: { $nin: ['Livré', 'Annulé'] },
      dateLivraisonPrevue: { $lt: new Date() },
    });

    res.json({
      success: true,
      message: 'Nombre alertes non lues',
      data: {
        count: savedUnread + stockAlertes + delayedCommandes,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const alerte = await Alerte.findByIdAndUpdate(
      req.params.id,
      { lu: true },
      { new: true }
    );

    if (!alerte) {
      return res.status(404).json({
        success: false,
        message: 'Alerte introuvable ou dynamique',
      });
    }

    res.json({
      success: true,
      message: 'Alerte marquée comme lue',
      data: alerte,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    await Alerte.updateMany({ lu: false }, { lu: true });

    res.json({
      success: true,
      message: 'Toutes les alertes enregistrées sont lues',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteAlerte = async (req, res) => {
  try {
    const alerte = await Alerte.findByIdAndDelete(req.params.id);

    if (!alerte) {
      return res.status(404).json({
        success: false,
        message: 'Alerte introuvable ou dynamique',
      });
    }

    res.json({
      success: true,
      message: 'Alerte supprimée',
      data: alerte,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};