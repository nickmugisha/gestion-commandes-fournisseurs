const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d',
    }
  );
};

const cleanUser = (user) => ({
  id: user._id,
  _id: user._id,
  nom: user.nom,
  prenom: user.prenom,
  email: user.email,
  role: user.role,
  adresse: user.adresse,
  avatar: user.avatar || '',
  active: user.active,
  status: user.status,
});

exports.register = async (req, res) => {
  try {
    const { nom, prenom, email, adresse, password, confirmPassword } = req.body;

    if (!nom || !prenom || !email || !adresse || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez remplir tous les champs',
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Les mots de passe ne correspondent pas',
      });
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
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
      role: 'pending',
      isActive: false,
    });

    res.status(201).json({
      success: true,
      message:
        'Compte créé avec succès. Votre compte est en attente de validation par l’administrateur.',
      data: {
        user: cleanUser(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe obligatoires',
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect',
      });
    }

    if (user.role === 'pending' || user.isActive === false) {
      return res.status(403).json({
        success: false,
        message:
          'Votre compte est en attente de validation par l’administrateur.',
      });
    }

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Connexion réussie',
      data: {
        user: cleanUser(user),
        token,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};

exports.getMe = async (req, res) => {
  res.json({
    success: true,
    message: 'Utilisateur connecté',
    data: {
      user: cleanUser(req.user),
    },
  });
};

exports.updateProfile = async (req, res) => {
  try {
    const { nom, prenom, email, adresse, avatar } = req.body;

    const user = await User.findById(req.user._id || req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur introuvable',
      });
    }

    user.nom = nom ?? user.nom;
    user.prenom = prenom ?? user.prenom;
    user.email = email ?? user.email;
    user.adresse = adresse ?? user.adresse;
    user.avatar = avatar ?? user.avatar;

    await user.save();

    return res.json({
      success: true,
      message: 'Profil modifié avec succès',
      data: {
        user: cleanUser(user),
      },
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmNewPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: 'Veuillez remplir tous les champs',
      });
    }

    if (newPassword !== confirmNewPassword) {
      return res.status(400).json({
        success: false,
        message: 'Les nouveaux mots de passe ne correspondent pas',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Le nouveau mot de passe doit contenir au moins 6 caractères',
      });
    }

    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Mot de passe actuel incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Mot de passe modifié avec succès',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur serveur',
    });
  }
};