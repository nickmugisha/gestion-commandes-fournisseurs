const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Stock = require('../models/Stock');

dotenv.config();

const stockItems = [
  {
    sku: 'CAB-001',
    designation: 'Câble électrique 2.5mm',
    emplacement: 'Magasin principal - Rayon A',
    quantite: 450,
    unite: 'mètres',
    seuilCritique: 80,
    prixUnitaire: 2500,
    categorie: 'Électricité',
  },
  {
    sku: 'CAB-002',
    designation: 'Câble électrique 4mm',
    emplacement: 'Magasin principal - Rayon A',
    quantite: 230,
    unite: 'mètres',
    seuilCritique: 60,
    prixUnitaire: 4200,
    categorie: 'Électricité',
  },
  {
    sku: 'DIS-001',
    designation: 'Disjoncteur 16A',
    emplacement: 'Magasin principal - Rayon B',
    quantite: 75,
    unite: 'unités',
    seuilCritique: 20,
    prixUnitaire: 18000,
    categorie: 'Électricité',
  },
  {
    sku: 'DIS-002',
    designation: 'Disjoncteur 32A',
    emplacement: 'Magasin principal - Rayon B',
    quantite: 38,
    unite: 'unités',
    seuilCritique: 15,
    prixUnitaire: 26000,
    categorie: 'Électricité',
  },
  {
    sku: 'INT-001',
    designation: 'Interrupteur simple',
    emplacement: 'Magasin principal - Rayon C',
    quantite: 120,
    unite: 'unités',
    seuilCritique: 30,
    prixUnitaire: 6500,
    categorie: 'Électricité',
  },
  {
    sku: 'PRI-001',
    designation: 'Prise murale double',
    emplacement: 'Magasin principal - Rayon C',
    quantite: 95,
    unite: 'unités',
    seuilCritique: 25,
    prixUnitaire: 8500,
    categorie: 'Électricité',
  },
  {
    sku: 'LAM-001',
    designation: 'Lampe LED 18W',
    emplacement: 'Magasin principal - Rayon D',
    quantite: 160,
    unite: 'unités',
    seuilCritique: 40,
    prixUnitaire: 12000,
    categorie: 'Éclairage',
  },
  {
    sku: 'LAM-002',
    designation: 'Tube LED 120cm',
    emplacement: 'Magasin principal - Rayon D',
    quantite: 65,
    unite: 'unités',
    seuilCritique: 20,
    prixUnitaire: 15000,
    categorie: 'Éclairage',
  },
  {
    sku: 'VIS-001',
    designation: 'Vis métalliques 5cm',
    emplacement: 'Magasin principal - Rayon E',
    quantite: 1200,
    unite: 'unités',
    seuilCritique: 200,
    prixUnitaire: 150,
    categorie: 'Quincaillerie',
  },
  {
    sku: 'VIS-002',
    designation: 'Vis métalliques 8cm',
    emplacement: 'Magasin principal - Rayon E',
    quantite: 850,
    unite: 'unités',
    seuilCritique: 150,
    prixUnitaire: 250,
    categorie: 'Quincaillerie',
  },
  {
    sku: 'CIM-001',
    designation: 'Ciment 50kg',
    emplacement: 'Dépôt extérieur - Zone 1',
    quantite: 42,
    unite: 'sacs',
    seuilCritique: 20,
    prixUnitaire: 38000,
    categorie: 'Construction',
  },
  {
    sku: 'FER-001',
    designation: 'Barre de fer 8mm',
    emplacement: 'Dépôt extérieur - Zone 2',
    quantite: 180,
    unite: 'barres',
    seuilCritique: 50,
    prixUnitaire: 22000,
    categorie: 'Construction',
  },
  {
    sku: 'FER-002',
    designation: 'Barre de fer 12mm',
    emplacement: 'Dépôt extérieur - Zone 2',
    quantite: 95,
    unite: 'barres',
    seuilCritique: 40,
    prixUnitaire: 34000,
    categorie: 'Construction',
  },
  {
    sku: 'PEI-001',
    designation: 'Peinture blanche 20L',
    emplacement: 'Magasin principal - Rayon F',
    quantite: 22,
    unite: 'bidons',
    seuilCritique: 10,
    prixUnitaire: 95000,
    categorie: 'Peinture',
  },
  {
    sku: 'PEI-002',
    designation: 'Peinture bleue 20L',
    emplacement: 'Magasin principal - Rayon F',
    quantite: 7,
    unite: 'bidons',
    seuilCritique: 10,
    prixUnitaire: 98000,
    categorie: 'Peinture',
  },
  {
    sku: 'TUB-001',
    designation: 'Tube PVC 32mm',
    emplacement: 'Dépôt extérieur - Zone 3',
    quantite: 140,
    unite: 'tubes',
    seuilCritique: 35,
    prixUnitaire: 11500,
    categorie: 'Plomberie',
  },
  {
    sku: 'TUB-002',
    designation: 'Tube PVC 50mm',
    emplacement: 'Dépôt extérieur - Zone 3',
    quantite: 78,
    unite: 'tubes',
    seuilCritique: 25,
    prixUnitaire: 16500,
    categorie: 'Plomberie',
  },
  {
    sku: 'ROB-001',
    designation: 'Robinet standard',
    emplacement: 'Magasin principal - Rayon G',
    quantite: 18,
    unite: 'unités',
    seuilCritique: 12,
    prixUnitaire: 28000,
    categorie: 'Plomberie',
  },
  {
    sku: 'SEC-001',
    designation: 'Casque de sécurité',
    emplacement: 'Magasin principal - Rayon H',
    quantite: 55,
    unite: 'unités',
    seuilCritique: 20,
    prixUnitaire: 17000,
    categorie: 'Sécurité',
  },
  {
    sku: 'SEC-002',
    designation: 'Gants de protection',
    emplacement: 'Magasin principal - Rayon H',
    quantite: 140,
    unite: 'paires',
    seuilCritique: 40,
    prixUnitaire: 6500,
    categorie: 'Sécurité',
  },
  {
    sku: 'OUT-001',
    designation: 'Perceuse électrique',
    emplacement: 'Magasin principal - Rayon I',
    quantite: 9,
    unite: 'unités',
    seuilCritique: 5,
    prixUnitaire: 185000,
    categorie: 'Outillage',
  },
  {
    sku: 'OUT-002',
    designation: 'Meuleuse électrique',
    emplacement: 'Magasin principal - Rayon I',
    quantite: 4,
    unite: 'unités',
    seuilCritique: 5,
    prixUnitaire: 165000,
    categorie: 'Outillage',
  },
  {
    sku: 'BAT-001',
    designation: 'Batterie 12V',
    emplacement: 'Magasin principal - Rayon J',
    quantite: 0,
    unite: 'unités',
    seuilCritique: 8,
    prixUnitaire: 145000,
    categorie: 'Énergie',
  },
  {
    sku: 'PAN-001',
    designation: 'Panneau solaire 150W',
    emplacement: 'Dépôt extérieur - Zone 4',
    quantite: 16,
    unite: 'unités',
    seuilCritique: 6,
    prixUnitaire: 285000,
    categorie: 'Énergie',
  },
];

const seedStock = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agc_app';

    await mongoose.connect(mongoUri);

    console.log(`MongoDB connected: ${mongoUri}`);

    await Stock.deleteMany({});
    console.log('Old stock deleted');

    await Stock.insertMany(stockItems);
    console.log(`${stockItems.length} stock articles inserted`);

    const count = await Stock.countDocuments();
    console.log(`Total stock count: ${count}`);

    console.log('Seed stock done');
    process.exit(0);
  } catch (error) {
    console.error('Seed stock error:', error);
    process.exit(1);
  }
};

seedStock();