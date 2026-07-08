const Fournisseur = require('../models/Fournisseur');

exports.getFournisseurs = async (req, res) => {
  try {
    const search = req.query.search || '';

    const fournisseurs = await Fournisseur.find({
      $or: [
        { nom: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { tel: { $regex: search, $options: 'i' } },
      ],
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Fournisseurs récupérés',
      data: fournisseurs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createFournisseur = async (req, res) => {
  try {
    const fournisseur = await Fournisseur.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Fournisseur ajouté avec succès',
      data: fournisseur,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.updateFournisseur = async (req, res) => {
  try {
    const fournisseur = await Fournisseur.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!fournisseur) {
      return res.status(404).json({
        success: false,
        message: 'Fournisseur introuvable',
      });
    }

    res.json({
      success: true,
      message: 'Fournisseur modifié avec succès',
      data: fournisseur,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.deleteFournisseur = async (req, res) => {
  try {
    const fournisseur = await Fournisseur.findByIdAndDelete(req.params.id);

    if (!fournisseur) {
      return res.status(404).json({
        success: false,
        message: 'Fournisseur introuvable',
      });
    }

    res.json({
      success: true,
      message: 'Fournisseur supprimé avec succès',
      data: fournisseur,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getFournisseurStats = async (req, res) => {
  try {
    const total = await Fournisseur.countDocuments();
    const actifs = await Fournisseur.countDocuments({ actif: true });
    const litigesResult = await Fournisseur.aggregate([
      { $group: { _id: null, totalLitiges: { $sum: '$litiges' }, noteMoyenne: { $avg: '$note' } } },
    ]);

    const totalLitiges = litigesResult[0]?.totalLitiges || 0;
    const noteMoyenne = litigesResult[0]?.noteMoyenne || 0;

    res.json({
      success: true,
      message: 'Statistiques fournisseurs',
      data: {
        total,
        actifs,
        noteMoyenne: Number(noteMoyenne.toFixed(1)),
        litiges: totalLitiges,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};