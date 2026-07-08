const express = require('express');
const ctrl = require('../controllers/alerteController');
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

router.use(protect);
router.use(authorize('admin', 'responsable_logistique'));

router.get('/', pick('getAlertes', 'getAlerts'));
router.get('/unread-count', pick('getUnreadCount', 'getUnreadAlertesCount'));
router.patch('/read-all', pick('markAllAsRead', 'markAllRead'));
router.patch('/:id/read', pick('markAsRead', 'markAlerteAsRead'));
router.delete('/:id', pick('deleteAlerte', 'deleteAlert'));

module.exports = router;
