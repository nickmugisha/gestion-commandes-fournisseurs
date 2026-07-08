const dotenv = require('dotenv');
const mongoose = require('mongoose');
const User = require('../models/User');

dotenv.config();

const users = [
  {
    nom: 'Admin',
    prenom: 'AGC',
    email: 'admin@agc.com',
    adresse: 'Bujumbura',
    password: '123456',
    role: 'admin',
    isActive: true,
  },
  {
    nom: 'Karera',
    prenom: 'Edinson',
    email: 'rl@agc.com',
    adresse: 'Bujumbura',
    password: '123456',
    role: 'responsable_logistique',
    isActive: true,
  },
];

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const userData of users) {
      const existing = await User.findOne({ email: userData.email });

      if (existing) {
        existing.nom = userData.nom;
        existing.prenom = userData.prenom;
        existing.adresse = userData.adresse;
        existing.role = userData.role;
        existing.isActive = userData.isActive;

        existing.password = userData.password;
        await existing.save();

        console.log(`Updated: ${userData.email}`);
      } else {
        await User.create(userData);
        console.log(`Created: ${userData.email}`);
      }
    }

    console.log('Seed users done');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedUsers();