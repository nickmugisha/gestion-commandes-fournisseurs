const express = require('express');
const ctrl = require('../controllers/commandeController');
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

const getCommandes = pick('getCommandes');
const createCommande = pick('createCommande');
const updateCommande = pick('updateCommande');
const updateCommandeStatus = pick('updateCommandeStatus');
const deleteCommande = pick('deleteCommande');
const getCommandeStats = pick('getCommandeStats');

// Admin and RL can consult commandes.
router.get('/', protect, authorize('admin', 'responsable_logistique'), getCommandes);
router.get('/stats', protect, authorize('admin', 'responsable_logistique'), getCommandeStats);

// Only RL operates purchase orders.
router.post('/', protect, authorize('responsable_logistique'), createCommande);
router.put('/:id', protect, authorize('responsable_logistique'), updateCommande);
router.patch('/:id/status', protect, authorize('responsable_logistique'), updateCommandeStatus);
router.delete('/:id', protect, authorize('responsable_logistique'), deleteCommande);

module.exports = router;
