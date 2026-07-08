const express = require('express');
const ctrl = require('../controllers/dashboardController');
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

router.get('/admin', protect, authorize('admin'), pick('getAdminDashboard'));
router.get('/rl', protect, authorize('responsable_logistique'), pick('getRLDashboard'));

module.exports = router;
