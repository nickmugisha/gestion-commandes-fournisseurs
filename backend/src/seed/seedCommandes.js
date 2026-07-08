const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agc_app';

const commandes = [
  {
    numero: 'CMD-001',
    reference: 'CMD-001',
    codeCommande: 'CMD-001',
    statut: 'Reçue',
    status: 'Reçue',
    fournisseurNom: 'Burundi Electric Supply',
    montantTotal: 1800000,
    delaiJours: 1,
    articles: [
      {
        sku: 'CAB-001',
        designation: 'Câble électrique 2.5mm',
        quantite: 15,
        prixUnitaire: 2500,
      },
    ],
    dateCommande: new Date('2026-07-01'),
    createdAt: new Date('2026-07-01'),
    updatedAt: new Date('2026-07-01'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-002',
    reference: 'CMD-002',
    codeCommande: 'CMD-002',
    statut: 'En attente',
    status: 'En attente',
    fournisseurNom: 'Delta Quincaillerie',
    montantTotal: 1350000,
    delaiJours: 3,
    articles: [
      {
        sku: 'DIS-001',
        designation: 'Disjoncteur 16A',
        quantite: 10,
        prixUnitaire: 18000,
      },
    ],
    dateCommande: new Date('2026-07-01'),
    createdAt: new Date('2026-07-01'),
    updatedAt: new Date('2026-07-01'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-003',
    reference: 'CMD-003',
    codeCommande: 'CMD-003',
    statut: 'En cours',
    status: 'En cours',
    fournisseurNom: 'Eco Solar Burundi',
    montantTotal: 4560000,
    delaiJours: 4,
    articles: [
      {
        sku: 'PAN-001',
        designation: 'Panneau solaire 150W',
        quantite: 8,
        prixUnitaire: 285000,
      },
    ],
    dateCommande: new Date('2026-07-02'),
    createdAt: new Date('2026-07-02'),
    updatedAt: new Date('2026-07-02'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-004',
    reference: 'CMD-004',
    codeCommande: 'CMD-004',
    statut: 'Reçue',
    status: 'Reçue',
    fournisseurNom: 'Bujumbura Construction Materials',
    montantTotal: 960000,
    delaiJours: 2,
    articles: [
      {
        sku: 'VIS-001',
        designation: 'Vis métalliques 5cm',
        quantite: 80,
        prixUnitaire: 150,
      },
    ],
    dateCommande: new Date('2026-07-02'),
    createdAt: new Date('2026-07-02'),
    updatedAt: new Date('2026-07-02'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-005',
    reference: 'CMD-005',
    codeCommande: 'CMD-005',
    statut: 'En retard',
    status: 'En retard',
    fournisseurNom: 'Plomberie Plus',
    montantTotal: 1610000,
    delaiJours: 8,
    articles: [
      {
        sku: 'TUB-001',
        designation: 'Tube PVC 32mm',
        quantite: 25,
        prixUnitaire: 11500,
      },
    ],
    dateCommande: new Date('2026-07-03'),
    createdAt: new Date('2026-07-03'),
    updatedAt: new Date('2026-07-03'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-006',
    reference: 'CMD-006',
    codeCommande: 'CMD-006',
    statut: 'Reçue',
    status: 'Reçue',
    fournisseurNom: 'Outillage Express',
    montantTotal: 740000,
    delaiJours: 1,
    articles: [
      {
        sku: 'OUT-001',
        designation: 'Perceuse électrique',
        quantite: 4,
        prixUnitaire: 185000,
      },
    ],
    dateCommande: new Date('2026-07-03'),
    createdAt: new Date('2026-07-03'),
    updatedAt: new Date('2026-07-03'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-007',
    reference: 'CMD-007',
    codeCommande: 'CMD-007',
    statut: 'Annulée',
    status: 'Annulée',
    fournisseurNom: 'Fournisseur A',
    montantTotal: 730000,
    delaiJours: 0,
    articles: [
      {
        sku: 'INT-001',
        designation: 'Interrupteur simple',
        quantite: 20,
        prixUnitaire: 6500,
      },
    ],
    dateCommande: new Date('2026-07-04'),
    createdAt: new Date('2026-07-04'),
    updatedAt: new Date('2026-07-04'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-008',
    reference: 'CMD-008',
    codeCommande: 'CMD-008',
    statut: 'En attente',
    status: 'En attente',
    fournisseurNom: 'Burundi Electric Supply',
    montantTotal: 1240000,
    delaiJours: 5,
    articles: [
      {
        sku: 'LAM-001',
        designation: 'Lampe LED 18W',
        quantite: 40,
        prixUnitaire: 12000,
      },
    ],
    dateCommande: new Date('2026-07-04'),
    createdAt: new Date('2026-07-04'),
    updatedAt: new Date('2026-07-04'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-009',
    reference: 'CMD-009',
    codeCommande: 'CMD-009',
    statut: 'En cours',
    status: 'En cours',
    fournisseurNom: 'Plomberie Plus',
    montantTotal: 462000,
    delaiJours: 6,
    articles: [
      {
        sku: 'ROB-001',
        designation: 'Robinet standard',
        quantite: 6,
        prixUnitaire: 28000,
      },
    ],
    dateCommande: new Date('2026-07-05'),
    createdAt: new Date('2026-07-05'),
    updatedAt: new Date('2026-07-05'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-010',
    reference: 'CMD-010',
    codeCommande: 'CMD-010',
    statut: 'Reçue',
    status: 'Reçue',
    fournisseurNom: 'Sécurité Pro Equipements',
    montantTotal: 2130000,
    delaiJours: 2,
    articles: [
      {
        sku: 'SEC-001',
        designation: 'Casque de sécurité',
        quantite: 30,
        prixUnitaire: 17000,
      },
    ],
    dateCommande: new Date('2026-07-05'),
    createdAt: new Date('2026-07-05'),
    updatedAt: new Date('2026-07-05'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-011',
    reference: 'CMD-011',
    codeCommande: 'CMD-011',
    statut: 'En attente',
    status: 'En attente',
    fournisseurNom: 'Burundi Electric Supply',
    montantTotal: 1550000,
    delaiJours: 4,
    articles: [
      {
        sku: 'CAB-002',
        designation: 'Câble électrique 4mm',
        quantite: 50,
        prixUnitaire: 4200,
      },
    ],
    dateCommande: new Date('2026-07-06'),
    createdAt: new Date('2026-07-06'),
    updatedAt: new Date('2026-07-06'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-012',
    reference: 'CMD-012',
    codeCommande: 'CMD-012',
    statut: 'Reçue',
    status: 'Reçue',
    fournisseurNom: 'Eco Solar Burundi',
    montantTotal: 435000,
    delaiJours: 1,
    articles: [
      {
        sku: 'BAT-001',
        designation: 'Batterie 12V',
        quantite: 3,
        prixUnitaire: 145000,
      },
    ],
    dateCommande: new Date('2026-07-06'),
    createdAt: new Date('2026-07-06'),
    updatedAt: new Date('2026-07-06'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-013',
    reference: 'CMD-013',
    codeCommande: 'CMD-013',
    statut: 'En retard',
    status: 'En retard',
    fournisseurNom: 'Delta Quincaillerie',
    montantTotal: 392000,
    delaiJours: 9,
    articles: [
      {
        sku: 'DIS-002',
        designation: 'Disjoncteur 32A',
        quantite: 4,
        prixUnitaire: 26000,
      },
    ],
    dateCommande: new Date('2026-07-07'),
    createdAt: new Date('2026-07-07'),
    updatedAt: new Date('2026-07-07'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-014',
    reference: 'CMD-014',
    codeCommande: 'CMD-014',
    statut: 'En cours',
    status: 'En cours',
    fournisseurNom: 'Bujumbura Construction Materials',
    montantTotal: 3750000,
    delaiJours: 5,
    articles: [
      {
        sku: 'FER-001',
        designation: 'Barre de fer 8mm',
        quantite: 75,
        prixUnitaire: 22000,
      },
    ],
    dateCommande: new Date('2026-07-07'),
    createdAt: new Date('2026-07-07'),
    updatedAt: new Date('2026-07-07'),
    sourceSeed: 'graph_demo',
  },
  {
    numero: 'CMD-015',
    reference: 'CMD-015',
    codeCommande: 'CMD-015',
    statut: 'Reçue',
    status: 'Reçue',
    fournisseurNom: 'Peinture Moderne',
    montantTotal: 5220000,
    delaiJours: 1,
    articles: [
      {
        sku: 'PEI-001',
        designation: 'Peinture blanche 20L',
        quantite: 3,
        prixUnitaire: 95000,
      },
    ],
    dateCommande: new Date('2026-07-08'),
    createdAt: new Date('2026-07-08'),
    updatedAt: new Date('2026-07-08'),
    sourceSeed: 'graph_demo',
  },
];

async function seedCommandes() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('MongoDB connecté');

    const collection = mongoose.connection.collection('commandes');

    const operations = commandes.map((commande) => {
  const firstArticle = commande.articles?.[0] || {};

  const total =
    commande.total ||
    commande.montantTotal ||
    commande.articles?.reduce((sum, article) => {
      return sum + Number(article.quantite || 0) * Number(article.prixUnitaire || 0);
    }, 0) ||
    0;

  return {
    updateOne: {
      filter: { numero: commande.numero },
      update: {
        $set: {
          ...commande,

          // Compatible supplier fields
          fournisseur: commande.fournisseurNom,
          fournisseurName: commande.fournisseurNom,
          fournisseurNom: commande.fournisseurNom,
          fournisseurLabel: commande.fournisseurNom,

          // Compatible total fields
          total,
          montant: total,
          montantTotal: total,
          totalCommande: total,

          // Compatible delay fields
          delai: commande.delaiJours,
          delaiJours: commande.delaiJours,
          delaiLivraison: commande.delaiJours,

          // Compatible article display fields
          article: firstArticle.designation,
          articleNom: firstArticle.designation,
          designation: firstArticle.designation,
          sku: firstArticle.sku,

          // Compatible dates
          date: commande.dateCommande,
          dateCommande: commande.dateCommande,
          createdAt: commande.createdAt,
          updatedAt: commande.updatedAt,
        },
      },
      upsert: true,
    },
  };
});

    const result = await collection.bulkWrite(operations);

    console.log('Commandes demo synchronisées avec succès.');
    console.log(`Créées: ${result.upsertedCount}`);
    console.log(`Mises à jour: ${result.modifiedCount}`);
    console.log('Tu peux maintenant rafraîchir le dashboard.');
  } catch (error) {
    console.error('Erreur seed commandes:', error);
  } finally {
    await mongoose.disconnect();
  }
}

seedCommandes();