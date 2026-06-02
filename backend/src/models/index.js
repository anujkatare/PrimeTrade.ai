import User from './User.js';
import Listing from './Listing.js';

// Setup associations
User.hasMany(Listing, {
  foreignKey: {
    name: 'userId',
    allowNull: false
  },
  onDelete: 'CASCADE'
});

Listing.belongsTo(User, {
  foreignKey: {
    name: 'userId',
    allowNull: false
  },
  as: 'owner' // Allows fetching listing with owner's details
});

export {
  User,
  Listing
};
