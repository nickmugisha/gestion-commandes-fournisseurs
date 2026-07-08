const StockMovement = require('../models/StockMovement');

const createStockMovement = async ({
  stock,
  type,
  sourceType = 'MANUEL',
  sourceId,
  reference,
  sku,
  designation,
  quantiteAvant = 0,
  quantiteMouvement,
  quantiteApres,
  motif = '',
  createdBy,
}) => {
  try {
    return await StockMovement.create({
      stock,
      type,
      sourceType,
      sourceId,
      reference,
      sku,
      designation,
      quantiteAvant: Number(quantiteAvant || 0),
      quantiteMouvement: Number(quantiteMouvement || 0),
      quantiteApres: Number(quantiteApres || 0),
      motif,
      createdBy,
    });
  } catch (error) {
    console.error('Stock movement creation failed:', error.message);
    return null;
  }
};

module.exports = createStockMovement;
