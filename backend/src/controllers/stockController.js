const Stock = require('../models/Stock');
const createStockMovement = require('../utils/createStockMovement');

const formatStock = (item) => {
  const obj = item.toObject ? item.toObject() : item;
  const quantite = Number(obj.quantite || 0);
  const seuil = Number(obj.seuilCritique || 0);

  let statut = 'Stock Optimal';
  if (quantite <= 0) statut = 'Rupture';
  else if (quantite <= seuil) statut = 'Seuil Alerte';

  return {
    ...obj,
    id: obj._id,
    statut,
    valeurTotale: quantite * Number(obj.prixUnitaire || 0),
  };
};

exports.getStock = async (req, res) => {
  try {
    const search = req.query.search || '';

    const query = search
      ? {
          $or: [
            { sku: { $regex: search, $options: 'i' } },
            { designation: { $regex: search, $options: 'i' } },
            { emplacement: { $regex: search, $options: 'i' } },
            { categorie: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const stock = await Stock.find(query).sort({ createdAt: -1 });

    res.json({ success: true, message: 'Stock récupéré', data: stock.map(formatStock) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createStock = async (req, res) => {
  try {
    const { sku, designation, emplacement, quantite, unite, seuilCritique, prixUnitaire, categorie } = req.body;

    if (!sku || !designation) {
      return res.status(400).json({ success: false, message: 'SKU et désignation sont obligatoires' });
    }

    const exists = await Stock.findOne({ sku: String(sku).toUpperCase().trim() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Un article avec ce SKU existe déjà' });
    }

    const item = await Stock.create({
      sku: String(sku).toUpperCase().trim(),
      designation,
      emplacement: emplacement || 'A définir',
      quantite: Number(quantite || 0),
      unite: unite || 'unités',
      seuilCritique: Number(seuilCritique || 30),
      prixUnitaire: Number(prixUnitaire || 0),
      categorie: categorie || 'Général',
    });

    await createStockMovement({
      stock: item._id,
      type: 'CREATION',
      sourceType: 'MANUEL',
      reference: 'CREATION-STOCK',
      sku: item.sku,
      designation: item.designation,
      quantiteAvant: 0,
      quantiteMouvement: Number(item.quantite || 0),
      quantiteApres: Number(item.quantite || 0),
      motif: 'Création manuelle de l’article stock',
      createdBy: req.user?._id,
    });

    res.status(201).json({ success: true, message: 'Article ajouté au stock', data: formatStock(item) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateStock = async (req, res) => {
  try {
    const oldItem = await Stock.findById(req.params.id);

    if (!oldItem) {
      return res.status(404).json({ success: false, message: 'Article introuvable' });
    }

    const beforeQty = Number(oldItem.quantite || 0);

    const updateData = {
      ...req.body,
      ...(req.body.sku ? { sku: String(req.body.sku).toUpperCase().trim() } : {}),
    };

    const item = await Stock.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    const afterQty = Number(item.quantite || 0);
    const diff = afterQty - beforeQty;

    if (diff !== 0) {
      await createStockMovement({
        stock: item._id,
        type: 'AJUSTEMENT',
        sourceType: 'MANUEL',
        reference: 'AJUSTEMENT-STOCK',
        sku: item.sku,
        designation: item.designation,
        quantiteAvant: beforeQty,
        quantiteMouvement: diff,
        quantiteApres: afterQty,
        motif: req.body.motif || 'Modification manuelle de la quantité stock',
        createdBy: req.user?._id,
      });
    }

    res.json({ success: true, message: 'Article stock modifié', data: formatStock(item) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.adjustStock = async (req, res) => {
  try {
    const { quantite, motif } = req.body;

    if (quantite === undefined || quantite === null || Number(quantite) < 0) {
      return res.status(400).json({ success: false, message: 'La quantité finale est invalide' });
    }

    const item = await Stock.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Article introuvable' });
    }

    const beforeQty = Number(item.quantite || 0);
    const afterQty = Number(quantite || 0);
    const diff = afterQty - beforeQty;

    item.quantite = afterQty;
    await item.save();

    await createStockMovement({
      stock: item._id,
      type: 'AJUSTEMENT',
      sourceType: 'MANUEL',
      reference: 'AJUSTEMENT-STOCK',
      sku: item.sku,
      designation: item.designation,
      quantiteAvant: beforeQty,
      quantiteMouvement: diff,
      quantiteApres: afterQty,
      motif: motif || 'Ajustement manuel du stock',
      createdBy: req.user?._id,
    });

    res.json({ success: true, message: 'Stock ajusté et mouvement enregistré', data: formatStock(item) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteStock = async (req, res) => {
  try {
    const item = await Stock.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Article introuvable' });
    }

    await createStockMovement({
      stock: item._id,
      type: 'SUPPRESSION',
      sourceType: 'MANUEL',
      reference: 'SUPPRESSION-STOCK',
      sku: item.sku,
      designation: item.designation,
      quantiteAvant: Number(item.quantite || 0),
      quantiteMouvement: -Number(item.quantite || 0),
      quantiteApres: 0,
      motif: 'Suppression manuelle de l’article stock',
      createdBy: req.user?._id,
    });

    await Stock.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Article supprimé du stock', data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStockStats = async (req, res) => {
  try {
    const items = await Stock.find();
    const articles = items.length;
    const valeurTotale = items.reduce((sum, item) => sum + Number(item.quantite || 0) * Number(item.prixUnitaire || 0), 0);
    const alertes = items.filter((item) => Number(item.quantite || 0) <= Number(item.seuilCritique || 0)).length;
    const ruptures = items.filter((item) => Number(item.quantite || 0) <= 0).length;

    res.json({ success: true, message: 'Statistiques stock', data: { articles, valeurTotale, alertes, ruptures, rotations: 0 } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
