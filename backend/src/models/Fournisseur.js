const mongoose = require('mongoose');

const fournisseurSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: [true, 'Le nom du fournisseur est obligatoire'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      trim: true,
      lowercase: true,
    },
    tel: {
      type: String,
      required: [true, 'Le téléphone est obligatoire'],
      trim: true,
    },
    delaiMoyen: {
      type: Number,
      default: 3,
    },
    note: {
      type: Number,
      default: 4,
      min: 0,
      max: 5,
    },
    actif: {
      type: Boolean,
      default: true,
    },
    litiges: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Fournisseur', fournisseurSchema);