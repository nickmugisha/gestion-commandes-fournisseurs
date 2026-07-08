const User = require('../models/User');

const cleanUser = (user) => ({
  id: user._id,
  _id: user._id,
  nom: user.nom,
  prenom: user.prenom,
  email: user.email,
  adresse: user.adresse,
  avatar: user.avatar || '',
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

exports.getUsers = async (req, res) => {
  try {
    const search = req.query.search || '';

    const users = await User.find({
      $or: [
        { nom: { $regex: search, $options: 'i' } },
        { prenom: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { role: { $regex: search, $options: 'i' } },
      ],
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      message: 'Utilisateurs récupérés',
      data: users.map(cleanUser),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.createUserByAdmin = async (req, res) => {
  try {
    const {
      nom,
      prenom,
      email,
      adresse,
      password,
      confirmPassword,
      role,
      isActive,
    } = req.body;

    if (!nom || !prenom || !email || !adresse || !password || !confirmPassword || !role) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez remplir tous les champs',
      });
    }

    if (!['admin', 'responsable_logistique'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rôle invalide',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Les mots de passe ne correspondent pas',
      });
    }

    const exists = await User.findOne({ email });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé',
      });
    }

    const user = await User.create({
      nom,
      prenom,
      email,
      adresse,
      password,
      role,
      isActive: isActive !== false,
      avatar: '',
    });

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: cleanUser(user),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['admin', 'responsable_logistique', 'pending'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Rôle invalide',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    res.json({
      success: true,
      message: 'Rôle modifié avec succès',
      data: cleanUser(user),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: Boolean(isActive) },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    res.json({
      success: true,
      message: user.isActive ? 'Utilisateur activé' : 'Utilisateur désactivé',
      data: cleanUser(user),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.approveUser = async (req, res) => {
  try {
    const { role } = req.body;

    if (!['admin', 'responsable_logistique'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez choisir un rôle valide',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        role,
        isActive: true,
      },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    res.json({
      success: true,
      message: 'Compte approuvé avec succès',
      data: cleanUser(user),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (String(req.user._id) === String(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas supprimer votre propre compte',
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    res.json({
      success: true,
      message: 'Utilisateur supprimé',
      data: cleanUser(user),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};