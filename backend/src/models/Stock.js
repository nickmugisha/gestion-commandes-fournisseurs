const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'Le code SKU est obligatoire'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'La désignation est obligatoire'],
      trim: true,
    },
    emplacement: {
      type: String,
      required: [true, "L'emplacement est obligatoire"],
      trim: true,
    },
    quantite: {
      type: Number,
      required: [true, 'La quantité est obligatoire'],
      default: 0,
    },
    unite: {
      type: String,
      default: 'unités',
    },
    seuilCritique: {
      type: Number,
      default: 30,
    },
    prixUnitaire: {
      type: Number,
      default: 0,
    },
    categorie: {
      type: String,
      default: 'Général',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Stock', stockSchema);