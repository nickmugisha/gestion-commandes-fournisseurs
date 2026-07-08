const express = require('express');
const ctrl = require('../controllers/fournisseurController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

const pick = (...names) => {
  const fn = names.map((name) => ctrl[name]).find((value) => typeof value === 'function');

  if (!fn) {
    return (req, res) =>
      res.status(500).json({
        success: false,
        message: `Fonction controller manquante: ${names.join(' ou ')}`,
      });
  }

  return fn;
};

const getFournisseurs = pick('getFournisseurs', 'getAllFournisseurs');
const createFournisseur = pick('createFournisseur', 'addFournisseur');
const updateFournisseur = pick('updateFournisseur');
const deleteFournisseur = pick('deleteFournisseur');
const getFournisseurStats = pick('getFournisseurStats', 'getStats');

// Admin and RL can consult suppliers.
router.get('/', protect, authorize('admin', 'responsable_logistique'), getFournisseurs);
router.get('/stats', protect, authorize('admin', 'responsable_logistique'), getFournisseurStats);

// Only RL manages suppliers operationally.
router.post('/', protect, authorize('responsable_logistique'), createFournisseur);
router.put('/:id', protect, authorize('responsable_logistique'), updateFournisseur);
router.delete('/:id', protect, authorize('responsable_logistique'), deleteFournisseur);

module.exports = router;
