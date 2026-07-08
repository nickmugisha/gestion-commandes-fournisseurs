const express = require('express');
const { getRapports, getStockMovements } = require('../controllers/rapportController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/', getRapports);
router.get('/stock-movements', getStockMovements);

module.exports = router;
