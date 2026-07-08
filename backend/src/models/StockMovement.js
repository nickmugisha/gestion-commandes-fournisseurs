const mongoose = require('mongoose');

const stockMovementSchema = new mongoose.Schema(
  {
    stock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stock',
    },
    type: {
      type: String,
      enum: ['CREATION', 'ENTREE', 'SORTIE', 'AJUSTEMENT', 'SUPPRESSION'],
      required: true,
    },
    sourceType: {
      type: String,
      enum: ['COMMANDE', 'MANUEL', 'SYSTEME'],
      default: 'MANUEL',
    },
    sourceId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    reference: {
      type: String,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      uppercase: true,
    },
    designation: {
      type: String,
      required: true,
      trim: true,
    },
    quantiteAvant: {
      type: Number,
      default: 0,
    },
    quantiteMouvement: {
      type: Number,
      required: true,
    },
    quantiteApres: {
      type: Number,
      required: true,
    },
    motif: {
      type: String,
      default: '',
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('StockMovement', stockMovementSchema);
