const Commande = require('../models/Commande');
const Stock = require('../models/Stock');
const Fournisseur = require('../models/Fournisseur');
const StockMovement = require('../models/StockMovement');

const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('fr-FR');
};

exports.getRapports = async (req, res) => {
  try {
    const [totalCommandes, commandesRecues, commandesAnnulees, fournisseurs, stockItems, mouvementsRecents] = await Promise.all([
      Commande.countDocuments(),
      Commande.countDocuments({ statut: { $in: ['Reçue', 'Livré'] } }),
      Commande.countDocuments({ statut: { $in: ['Annulée', 'Annulé'] } }),
      Fournisseur.countDocuments({ actif: { $ne: false } }),
      Stock.find(),
      StockMovement.find().sort({ createdAt: -1 }).limit(12).populate('createdBy', 'nom prenom email'),
    ]);

    const valeurStock = stockItems.reduce((sum, item) => sum + Number(item.quantite || 0) * Number(item.prixUnitaire || 0), 0);
    const alertesStock = stockItems.filter((item) => Number(item.quantite || 0) <= Number(item.seuilCritique || 0)).length;
    const ruptures = stockItems.filter((item) => Number(item.quantite || 0) <= 0).length;

    const mouvements = mouvementsRecents.map((m) => ({
      id: m._id,
      type: m.type,
      sourceType: m.sourceType,
      reference: m.reference || '—',
      sku: m.sku || '—',
      designation: m.designation,
      quantiteAvant: m.quantiteAvant,
      quantiteMouvement: m.quantiteMouvement,
      quantiteApres: m.quantiteApres,
      motif: m.motif,
      user: m.createdBy ? `${m.createdBy.prenom || ''} ${m.createdBy.nom || ''}`.trim() : 'Système',
      date: formatDate(m.createdAt),
    }));

    res.json({
      success: true,
      message: 'Rapports récupérés',
      data: {
        cards: {
          totalCommandes,
          commandesRecues,
          commandesAnnulees,
          fournisseurs,
          articlesStock: stockItems.length,
          valeurStock,
          alertesStock,
          ruptures,
        },
        mouvements,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStockMovements = async (req, res) => {
  try {
    const search = req.query.search || '';

    const query = search
      ? {
          $or: [
            { reference: { $regex: search, $options: 'i' } },
            { sku: { $regex: search, $options: 'i' } },
            { designation: { $regex: search, $options: 'i' } },
            { motif: { $regex: search, $options: 'i' } },
            { type: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const mouvements = await StockMovement.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('createdBy', 'nom prenom email');

    res.json({
      success: true,
      message: 'Historique stock récupéré',
      data: mouvements.map((m) => ({
        id: m._id,
        type: m.type,
        sourceType: m.sourceType,
        reference: m.reference || '—',
        sku: m.sku || '—',
        designation: m.designation,
        quantiteAvant: m.quantiteAvant,
        quantiteMouvement: m.quantiteMouvement,
        quantiteApres: m.quantiteApres,
        motif: m.motif,
        user: m.createdBy ? `${m.createdBy.prenom || ''} ${m.createdBy.nom || ''}`.trim() : 'Système',
        date: formatDate(m.createdAt),
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
