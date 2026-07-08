const Commande = require('../models/Commande');
const Fournisseur = require('../models/Fournisseur');
const Stock = require('../models/Stock');

const moisLabels = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];

const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('fr-FR');
};

const getDelaiText = (commande) => {
  if (commande.statut === 'Livré' || commande.statut === 'Annulé') {
    return '—';
  }

  const today = new Date();
  const livraison = new Date(commande.dateLivraisonPrevue);
  const diff = Math.ceil((livraison - today) / (1000 * 60 * 60 * 24));

  if (diff < 0) return `${Math.abs(diff)} jours de retard`;
  if (diff === 0) return "Aujourd'hui";

  return `${diff} jours`;
};

exports.getAdminDashboard = async (req, res) => {
  try {
    const now = new Date();

    const totalCommandes = await Commande.countDocuments();
    const enCours = await Commande.countDocuments({ statut: 'En cours' });
    const enAttente = await Commande.countDocuments({ statut: 'En attente' });
    const livre = await Commande.countDocuments({ statut: 'Livré' });

    const fournisseursActifs = await Fournisseur.countDocuments({ actif: true });

    const stockAlertes = await Stock.countDocuments({
      $expr: { $lte: ['$quantite', '$seuilCritique'] },
    });

    const delaisDepasses = await Commande.countDocuments({
      statut: { $nin: ['Livré', 'Annulé'] },
      dateLivraisonPrevue: { $lt: now },
    });

    const alertesEnAttente = stockAlertes + delaisDepasses + enAttente;

    const commandesRecentes = await Commande.find()
      .populate('fournisseur', 'nom')
      .sort({ createdAt: -1 })
      .limit(5);

    const commandesParMoisRaw = await Commande.aggregate([
      {
        $group: {
          _id: { $month: '$dateCommande' },
          val: { $sum: 1 },
        },
      },
      {
        $sort: { '_id': 1 },
      },
    ]);

    const commandesParMois = moisLabels.map((mois, index) => {
      const found = commandesParMoisRaw.find((m) => m._id === index + 1);

      return {
        mois,
        val: found ? found.val : 0,
      };
    });

    const stockRepartitionRaw = await Stock.aggregate([
      {
        $group: {
          _id: '$categorie',
          value: { $sum: '$quantite' },
        },
      },
      {
        $sort: { value: -1 },
      },
    ]);

    const colors = ['#3d52a0', '#22c55e', '#f97316', '#ef4444', '#a855f7', '#14b8a6'];

    const stockRepartition = stockRepartitionRaw.map((item, index) => ({
      label: item._id || 'Général',
      value: item.value,
      color: colors[index % colors.length],
    }));

    const totalFournisseurs = await Fournisseur.countDocuments();
    const totalArticles = await Stock.countDocuments();

    const performance = [
      {
        label: 'Livraison',
        value: totalCommandes ? Math.round((livre / totalCommandes) * 100) : 0,
        color: '#3d52a0',
      },
      {
        label: 'Stock',
        value: totalArticles ? Math.round(((totalArticles - stockAlertes) / totalArticles) * 100) : 100,
        color: '#22c55e',
      },
      {
        label: 'Fournisseurs',
        value: totalFournisseurs ? Math.round((fournisseursActifs / totalFournisseurs) * 100) : 0,
        color: '#f97316',
      },
      {
        label: 'Alertes',
        value: Math.max(0, 100 - alertesEnAttente * 5),
        color: '#ef4444',
      },
    ];

    res.json({
      success: true,
      message: 'Dashboard admin récupéré',
      data: {
        stats: {
          totalCommandes,
          enCours,
          fournisseursActifs,
          alertesEnAttente,
        },
        commandesRecentes: commandesRecentes.map((cmd) => ({
          _id: cmd._id,
          id: cmd.numero,
          fournisseur: cmd.fournisseur?.nom || 'Fournisseur inconnu',
          date: formatDate(cmd.dateCommande),
          statut: cmd.statut,
          delai: getDelaiText(cmd),
        })),
        commandesParMois,
        stockRepartition,
        performance,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getRLDashboard = async (req, res) => {
  try {
    const now = new Date();

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const commandesActives = await Commande.countDocuments({
      statut: { $in: ['En attente', 'En cours'] },
    });

    const delaisDepasses = await Commande.countDocuments({
      statut: { $nin: ['Livré', 'Annulé'] },
      dateLivraisonPrevue: { $lt: now },
    });

    const livraisonsCeMois = await Commande.countDocuments({
      statut: 'Livré',
      updatedAt: {
        $gte: startOfMonth,
        $lt: endOfMonth,
      },
    });

    const enAttenteValidation = await Commande.countDocuments({
      statut: 'En attente',
    });

    const commandesRecentes = await Commande.find()
      .populate('fournisseur', 'nom')
      .sort({ createdAt: -1 })
      .limit(5);

    const commandesParMoisRaw = await Commande.aggregate([
      {
        $group: {
          _id: { $month: '$dateCommande' },
          val: { $sum: 1 },
        },
      },
      {
        $sort: { '_id': 1 },
      },
    ]);

    const commandesParMois = moisLabels.map((mois, index) => {
      const found = commandesParMoisRaw.find((m) => m._id === index + 1);

      return {
        mois,
        val: found ? found.val : 0,
      };
    });

    const commandesDelais = await Commande.find()
      .populate('fournisseur', 'nom')
      .sort({ dateLivraisonPrevue: 1 })
      .limit(8);

    const formatRLCommande = (cmd) => ({
      _id: cmd._id,
      id: cmd.numero,
      fournisseur: cmd.fournisseur?.nom || 'Fournisseur inconnu',
      date: formatDate(cmd.dateCommande),
      statut: cmd.statut,
      delai: getDelaiText(cmd),
    });

    res.json({
      success: true,
      message: 'Dashboard responsable logistique récupéré',
      data: {
        stats: {
          commandesActives,
          delaisDepasses,
          livraisonsCeMois,
          enAttenteValidation,
        },
        commandesRecentes: commandesRecentes.map(formatRLCommande),
        commandesParMois,
        delais: commandesDelais.map(formatRLCommande),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};