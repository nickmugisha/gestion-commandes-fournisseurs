const Commande = require('../models/Commande');
const Fournisseur = require('../models/Fournisseur');
const Stock = require('../models/Stock');
const createAlerte = require('../utils/createAlerte');
const createStockMovement = require('../utils/createStockMovement');

const normalizeStatus = (statut) => {
  if (statut === 'Livré') return 'Reçue';
  if (statut === 'Annulé') return 'Annulée';
  return statut;
};

const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('fr-FR');
};

const generateCommandeNumero = async () => {
  const commandes = await Commande.find({
    numero: /^CMD-\d+$/,
  })
    .select('numero')
    .lean();

  let maxNumber = 0;

  commandes.forEach((commande) => {
    const match = String(commande.numero || '').match(/^CMD-(\d+)$/);

    if (match) {
      const parsed = parseInt(match[1], 10);

      if (Number.isFinite(parsed) && parsed > maxNumber) {
        maxNumber = parsed;
      }
    }
  });

  let nextNumber = maxNumber + 1;
  let nextNumero = `CMD-${String(nextNumber).padStart(3, '0')}`;

  while (await Commande.exists({ numero: nextNumero })) {
    nextNumber += 1;
    nextNumero = `CMD-${String(nextNumber).padStart(3, '0')}`;
  }

  return nextNumero;
};

const getDelaiText = (commande) => {
  const statut = normalizeStatus(commande.statut);

  if (statut === 'Reçue' || statut === 'Annulée') {
    return '—';
  }

  const directDelai =
    commande.delaiJours ??
    commande.delai ??
    commande.delaiLivraison ??
    commande.deliveryDelay;

  const directNumber = parseInt(String(directDelai), 10);

  if (Number.isFinite(directNumber) && directNumber >= 0) {
    return `${directNumber} jours`;
  }

  if (!commande.dateLivraisonPrevue) {
    return '—';
  }

  const today = new Date();
  const livraison = new Date(commande.dateLivraisonPrevue);

  if (Number.isNaN(livraison.getTime())) {
    return '—';
  }

  const diff = Math.ceil((livraison - today) / (1000 * 60 * 60 * 24));

  if (diff < 0) return `${Math.abs(diff)} jours de retard`;
  if (diff === 0) return "Aujourd'hui";

  return `${diff} jours`;
};

const formatCommande = (commande) => {
  const obj = commande.toObject ? commande.toObject() : commande;
  const statut = normalizeStatus(obj.statut);

  return {
    ...obj,
    statut,
    id: obj.numero,
    fournisseurNom: obj.fournisseur?.nom || 'Fournisseur inconnu',
    date: formatDate(obj.dateCommande),
    delai: getDelaiText({ ...obj, statut }),
    total: (obj.items || []).reduce((sum, item) => {
      return sum + Number(item.quantite || 0) * Number(item.prixUnitaire || 0);
    }, 0),
  };
};

const prepareItems = (items) => {
  return items.map((item) => {
    const qty = Number(item.quantite || 0);

    if (qty <= 0) {
      throw new Error(`Quantité invalide pour ${item.designation || 'article'}`);
    }

    if (!item.designation) {
      throw new Error('La désignation de l’article est obligatoire');
    }

    return {
      stock: item.stock || undefined,
      sku: item.sku ? String(item.sku).toUpperCase().trim() : undefined,
      designation: item.designation,
      quantite: qty,
      unite: item.unite || 'unités',
      prixUnitaire: Number(item.prixUnitaire || 0),
      emplacement: item.emplacement || 'A définir',
      categorie: item.categorie || 'Général',
      seuilCritique: Number(item.seuilCritique || 30),
    };
  });
};

const receiveItemsIntoStock = async (commande, userId) => {
  const received = [];

  for (const item of commande.items) {
    const qty = Number(item.quantite || 0);
    let stockItem = null;
    let beforeQty = 0;

    if (item.stock) {
      const existing = await Stock.findById(item.stock);
      if (existing) {
        beforeQty = Number(existing.quantite || 0);
        existing.quantite = beforeQty + qty;
        existing.designation = item.designation;
        existing.unite = item.unite || existing.unite || 'unités';
        existing.prixUnitaire = Number(item.prixUnitaire || existing.prixUnitaire || 0);
        existing.emplacement = item.emplacement || existing.emplacement || 'A définir';
        existing.categorie = item.categorie || existing.categorie || 'Général';
        existing.seuilCritique = Number(item.seuilCritique || existing.seuilCritique || 30);
        stockItem = await existing.save();
      }
    }

    if (!stockItem && item.sku) {
      const existingBySku = await Stock.findOne({ sku: String(item.sku).toUpperCase().trim() });
      if (existingBySku) {
        beforeQty = Number(existingBySku.quantite || 0);
        existingBySku.quantite = beforeQty + qty;
        existingBySku.designation = item.designation;
        existingBySku.unite = item.unite || existingBySku.unite || 'unités';
        existingBySku.prixUnitaire = Number(item.prixUnitaire || existingBySku.prixUnitaire || 0);
        existingBySku.emplacement = item.emplacement || existingBySku.emplacement || 'A définir';
        existingBySku.categorie = item.categorie || existingBySku.categorie || 'Général';
        existingBySku.seuilCritique = Number(item.seuilCritique || existingBySku.seuilCritique || 30);
        stockItem = await existingBySku.save();
      }
    }

    if (!stockItem) {
      if (!item.sku) {
        throw new Error(`SKU obligatoire pour créer l’article stock: ${item.designation}`);
      }

      beforeQty = 0;
      stockItem = await Stock.create({
        sku: String(item.sku).toUpperCase().trim(),
        designation: item.designation,
        emplacement: item.emplacement || 'A définir',
        quantite: qty,
        unite: item.unite || 'unités',
        seuilCritique: Number(item.seuilCritique || 30),
        prixUnitaire: Number(item.prixUnitaire || 0),
        categorie: item.categorie || 'Général',
      });
    }

    await createStockMovement({
      stock: stockItem._id,
      type: 'ENTREE',
      sourceType: 'COMMANDE',
      sourceId: commande._id,
      reference: commande.numero,
      sku: stockItem.sku,
      designation: stockItem.designation,
      quantiteAvant: beforeQty,
      quantiteMouvement: qty,
      quantiteApres: Number(stockItem.quantite || 0),
      motif: `Réception de la commande fournisseur ${commande.numero}`,
      createdBy: userId,
    });

    received.push(stockItem);
  }

  return received;
};

exports.getCommandes = async (req, res) => {
  try {
    const search = req.query.search || '';
    const statut = normalizeStatus(req.query.statut || '');

    const fournisseurs = await Fournisseur.find({
      nom: { $regex: search, $options: 'i' },
    }).select('_id');

    const fournisseurIds = fournisseurs.map((f) => f._id);

    const statusQuery =
      statut === 'Reçue'
        ? { statut: { $in: ['Reçue', 'Livré'] } }
        : statut === 'Annulée'
          ? { statut: { $in: ['Annulée', 'Annulé'] } }
          : statut
            ? { statut }
            : {};

    const query = {
      ...statusQuery,
      ...(search
        ? {
            $or: [
              { numero: { $regex: search, $options: 'i' } },
              { statut: { $regex: search, $options: 'i' } },
              { fournisseur: { $in: fournisseurIds } },
              { 'items.designation': { $regex: search, $options: 'i' } },
              { 'items.sku': { $regex: search, $options: 'i' } },
            ],
          }
        : {}),
    };

    const commandes = await Commande.find(query)
      .populate('fournisseur', 'nom email tel delaiMoyen')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Commandes récupérées',
      data: commandes.map(formatCommande),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createCommande = async (req, res) => {
  try {
    const { fournisseur, items, statut, delaiJours, dateCommande, commentaire } = req.body;

    if (!fournisseur) {
      return res.status(400).json({ success: false, message: 'Veuillez sélectionner un fournisseur' });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Veuillez ajouter au moins un article' });
    }

    const fournisseurExists = await Fournisseur.findById(fournisseur);

    if (!fournisseurExists) {
      return res.status(404).json({ success: false, message: 'Fournisseur introuvable' });
    }

    const preparedItems = prepareItems(items);
    const finalStatus = normalizeStatus(statut || 'En attente');
    const numero = await generateCommandeNumero();

    if (finalStatus === 'Reçue') {
      return res.status(400).json({
        success: false,
        message: 'Créez d’abord la commande, puis marquez-la comme reçue à la réception.',
      });
    }

    const commande = await Commande.create({
  numero,
  reference: numero,
  codeCommande: numero,

  fournisseur,
  items: preparedItems,
  statut: finalStatus,
  stockReceived: false,
  delaiJours: Number(delaiJours || fournisseurExists.delaiMoyen || 3),
  dateCommande: dateCommande || Date.now(),
  commentaire: commentaire || '',
  createdBy: req.user?._id,
});

    const populated = await Commande.findById(commande._id).populate('fournisseur', 'nom email tel delaiMoyen');

    await createAlerte({
      titre: 'Nouvelle commande fournisseur',
      message: `${commande.numero} a été créée pour ${fournisseurExists.nom}. Le stock sera augmenté uniquement à la réception.`,
      type: 'commande',
      niveau: 'info',
      relatedId: commande._id,
      relatedModel: 'Commande',
      createdBy: req.user?._id,
    });

    res.status(201).json({
      success: true,
      message: 'Commande fournisseur créée. Le stock ne changera qu’à la réception.',
      data: formatCommande(populated),
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateCommande = async (req, res) => {
  try {
    const oldCommande = await Commande.findById(req.params.id);

    if (!oldCommande) {
      return res.status(404).json({ success: false, message: 'Commande introuvable' });
    }

    if (oldCommande.stockReceived) {
      return res.status(400).json({
        success: false,
        message: 'Impossible de modifier une commande déjà reçue. Elle doit rester dans l’historique.',
      });
    }

    const updateData = { ...req.body };

    if (updateData.items) updateData.items = prepareItems(updateData.items);
    if (updateData.statut) updateData.statut = normalizeStatus(updateData.statut);

    const commande = await Commande.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate('fournisseur', 'nom email tel delaiMoyen');

    res.json({ success: true, message: 'Commande modifiée avec succès', data: formatCommande(commande) });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateCommandeStatus = async (req, res) => {
  try {
    const statut = normalizeStatus(req.body.statut);
    const allowed = ['En attente', 'Validée', 'En cours', 'Reçue', 'Annulée'];

    if (!allowed.includes(statut)) {
      return res.status(400).json({ success: false, message: 'Statut invalide' });
    }

    const commande = await Commande.findById(req.params.id).populate('fournisseur', 'nom email tel delaiMoyen');

    if (!commande) {
      return res.status(404).json({ success: false, message: 'Commande introuvable' });
    }

    const oldStatus = normalizeStatus(commande.statut);

    if (oldStatus === 'Reçue' && statut !== 'Reçue') {
      return res.status(400).json({
        success: false,
        message: 'Une commande reçue ne peut pas revenir à un autre statut. Faites un ajustement de stock si nécessaire.',
      });
    }

    if (oldStatus === 'Annulée' && statut !== 'Annulée') {
      return res.status(400).json({
        success: false,
        message: 'Une commande annulée ne peut pas être réactivée. Créez une nouvelle commande.',
      });
    }

    if (statut === 'Annulée' && commande.stockReceived) {
      return res.status(400).json({
        success: false,
        message: 'Impossible d’annuler une commande déjà reçue. Le stock a déjà été mis à jour.',
      });
    }

    if (statut === 'Reçue') {
      if (commande.stockReceived) {
        return res.json({ success: true, message: 'Commande déjà reçue. Stock déjà mis à jour.', data: formatCommande(commande) });
      }

      await receiveItemsIntoStock(commande, req.user?._id);
      commande.stockReceived = true;
      commande.dateReception = new Date();
    }

    commande.statut = statut;
    await commande.save();

    const updated = await Commande.findById(commande._id).populate('fournisseur', 'nom email tel delaiMoyen');

    if (statut === 'Reçue') {
      await createAlerte({
        titre: 'Commande reçue',
        message: `${commande.numero} a été reçue. Le stock a été augmenté automatiquement.`,
        type: 'stock',
        niveau: 'success',
        relatedId: commande._id,
        relatedModel: 'Commande',
        createdBy: req.user?._id,
      });
    }

    res.json({
      success: true,
      message: statut === 'Reçue' ? 'Commande reçue. Stock augmenté automatiquement.' : 'Statut modifié avec succès',
      data: formatCommande(updated),
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteCommande = async (req, res) => {
  try {
    const commande = await Commande.findById(req.params.id);

    if (!commande) {
      return res.status(404).json({ success: false, message: 'Commande introuvable' });
    }

    if (commande.stockReceived || normalizeStatus(commande.statut) === 'Reçue') {
      return res.status(400).json({
        success: false,
        message: 'Impossible de supprimer une commande reçue. Elle doit rester dans l’historique.',
      });
    }

    await Commande.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Commande supprimée', data: commande });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCommandeStats = async (req, res) => {
  try {
    const total = await Commande.countDocuments();
    const enCours = await Commande.countDocuments({ statut: 'En cours' });
    const enAttente = await Commande.countDocuments({ statut: 'En attente' });
    const recue = await Commande.countDocuments({ statut: { $in: ['Reçue', 'Livré'] } });
    const annulee = await Commande.countDocuments({ statut: { $in: ['Annulée', 'Annulé'] } });

    res.json({
      success: true,
      message: 'Statistiques commandes',
      data: { total, enCours, enAttente, recue, annulee },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
