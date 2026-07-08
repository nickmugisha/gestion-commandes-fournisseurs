const mongoose = require('mongoose');

const commandeItemSchema = new mongoose.Schema(
  {
    stock: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Stock',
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
    quantite: {
      type: Number,
      required: true,
      min: 1,
    },
    unite: {
      type: String,
      default: 'unités',
    },
    prixUnitaire: {
      type: Number,
      default: 0,
    },
    emplacement: {
      type: String,
      default: 'A définir',
    },
    categorie: {
      type: String,
      default: 'Général',
    },
    seuilCritique: {
      type: Number,
      default: 30,
    },
  },
  { _id: false }
);

const commandeSchema = new mongoose.Schema(
  {
    numero: {
      type: String,
      unique: true,
      trim: true,
    },
    fournisseur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Fournisseur',
      required: [true, 'Le fournisseur est obligatoire'],
    },
    items: {
      type: [commandeItemSchema],
      default: [],
    },
    statut: {
      type: String,
      enum: ['En attente', 'Validée', 'En cours', 'Reçue', 'Annulée', 'Livré', 'Annulé'],
      default: 'En attente',
    },
    stockReceived: {
      type: Boolean,
      default: false,
    },
    dateReception: {
      type: Date,
    },
    dateCommande: {
      type: Date,
      default: Date.now,
    },
    dateLivraisonPrevue: {
      type: Date,
    },
    delaiJours: {
      type: Number,
      default: 3,
    },
    commentaire: {
      type: String,
      default: '',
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

commandeSchema.pre('save', async function () {
  if (!this.numero) {
    const count = await mongoose.model('Commande').countDocuments();
    this.numero = `CMD-${String(count + 1).padStart(3, '0')}`;
  }

  if (!this.dateLivraisonPrevue) {
    const date = new Date(this.dateCommande || Date.now());
    date.setDate(date.getDate() + Number(this.delaiJours || 3));
    this.dateLivraisonPrevue = date;
  }
});

module.exports = mongoose.model('Commande', commandeSchema);