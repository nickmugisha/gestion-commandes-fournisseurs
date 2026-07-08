const express = require('express');
const {
  getStock,
  createStock,
  getStockStats,
  updateStock,
  adjustStock,
  deleteStock,
} = require('../controllers/stockController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin', 'responsable_logistique'), getStock);
router.get('/stats', authorize('admin', 'responsable_logistique'), getStockStats);

router.post('/', authorize('responsable_logistique'), createStock);
router.put('/:id', authorize('responsable_logistique'), updateStock);
router.patch('/:id/adjust', authorize('responsable_logistique'), adjustStock);
router.delete('/:id', authorize('responsable_logistique'), deleteStock);

module.exports = router;
