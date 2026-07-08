const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Fournisseur = require('../models/Fournisseur');

dotenv.config();

const fournisseurs = [
  {
    nom: 'Fournisseur A',
    email: 'contact@fournisseur-a.bi',
    tel: '+257 61 11 11 11',
    delaiMoyen: 3,
    note: 4.5,
    actif: true,
    litiges: 0,
  },
  {
    nom: 'Burundi Electric Supply',
    email: 'sales@bes.bi',
    tel: '+257 62 22 22 22',
    delaiMoyen: 5,
    note: 4.2,
    actif: true,
    litiges: 1,
  },
  {
    nom: 'Bujumbura Construction Materials',
    email: 'info@bcm.bi',
    tel: '+257 68 33 33 33',
    delaiMoyen: 4,
    note: 4.0,
    actif: true,
    litiges: 0,
  },
  {
    nom: 'Delta Quincaillerie',
    email: 'delta@quincaillerie.bi',
    tel: '+257 69 44 44 44',
    delaiMoyen: 2,
    note: 4.7,
    actif: true,
    litiges: 0,
  },
  {
    nom: 'Eco Solar Burundi',
    email: 'contact@ecosolar.bi',
    tel: '+257 65 55 55 55',
    delaiMoyen: 7,
    note: 3.9,
    actif: true,
    litiges: 2,
  },
  {
    nom: 'Plomberie Plus',
    email: 'commande@plomberieplus.bi',
    tel: '+257 66 66 66 66',
    delaiMoyen: 3,
    note: 4.1,
    actif: true,
    litiges: 0,
  },
  {
    nom: 'Sécurité Pro Equipements',
    email: 'pro@securite.bi',
    tel: '+257 67 77 77 77',
    delaiMoyen: 4,
    note: 4.4,
    actif: true,
    litiges: 0,
  },
  {
    nom: 'Outillage Express',
    email: 'express@outillage.bi',
    tel: '+257 71 88 88 88',
    delaiMoyen: 6,
    note: 3.8,
    actif: true,
    litiges: 1,
  },
  {
    nom: 'Peinture Moderne',
    email: 'vente@peinturemoderne.bi',
    tel: '+257 72 99 99 99',
    delaiMoyen: 3,
    note: 4.3,
    actif: true,
    litiges: 0,
  },
  {
    nom: 'Fournisseur Inactif Test',
    email: 'inactive@test.bi',
    tel: '+257 70 00 00 00',
    delaiMoyen: 10,
    note: 2.5,
    actif: false,
    litiges: 4,
  },
];

const seedFournisseurs = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/agc_app';

    await mongoose.connect(mongoUri);

    console.log(`MongoDB connected: ${mongoUri}`);

    await Fournisseur.deleteMany({});
    console.log('Old fournisseurs deleted');

    await Fournisseur.insertMany(fournisseurs);
    console.log(`${fournisseurs.length} fournisseurs inserted`);

    const count = await Fournisseur.countDocuments();
    console.log(`Total fournisseurs count: ${count}`);

    console.log('Seed fournisseurs done');
    process.exit(0);
  } catch (error) {
    console.error('Seed fournisseurs error:', error);
    process.exit(1);
  }
};

seedFournisseurs();