const Alerte = require('../models/Alerte');

const createAlerte = async ({
  titre,
  message,
  type = 'systeme',
  niveau = 'info',
  relatedId,
  relatedModel = '',
  createdBy,
}) => {
  try {
    return await Alerte.create({
      titre,
      message,
      type,
      niveau,
      relatedId,
      relatedModel,
      createdBy,
    });
  } catch (error) {
    console.error('Erreur création alerte:', error.message);
    return null;
  }
};

module.exports = createAlerte;