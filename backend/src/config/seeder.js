import { User, Listing } from '../models/index.js';
import logger from './logger.js';

export const seedDatabase = async () => {
  try {
    const userCount = await User.count();
    if (userCount > 0) {
      logger.info('Database already has data. Skipping seeding.');
      return;
    }

    logger.info('Seeding database with default accounts and demo listings...');

    // 1. Create default Admin
    const admin = await User.create({
      username: 'admin_system',
      email: 'admin@example.com',
      password: 'admin123', // Will be hashed automatically by model hook
      role: 'admin',
    });

    // 2. Create default Host
    const host = await User.create({
      username: 'host_airbnb',
      email: 'host@example.com',
      password: 'password123',
      role: 'user',
    });

    logger.info('Default user accounts created successfully.');

    // 3. Create demo listings (with beautiful Unsplash properties)
    const demoListings = [
      {
        title: 'Tiny Cabin in the Redwood Forest',
        description: 'Escape to this magical, tiny A-frame cabin surrounded by towering redwood trees. Features an outdoor cedar hot tub, custom woodwork, and a spacious deck for stargazing. Perfect for couples looking to reconnect with nature.',
        price: 189,
        location: 'Guerneville, California',
        imageUrl: 'https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80',
        userId: host.id,
      },
      {
        title: 'Luxury Glass Loft with Ocean View',
        description: 'Stunning glass architectural loft overlooking the Atlantic Ocean. Soak in panoramic sunsets, cook in a high-end chef kitchen, and relax in the infinity pool. Equipped with full automation, high-speed Wi-Fi, and sound systems.',
        price: 345,
        location: 'Cape Town, South Africa',
        imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
        userId: host.id,
      },
      {
        title: 'Traditional Riad with Courtyard Pool',
        description: 'Immerse yourself in Moroccan culture in this fully restored 18th-century riad. Boasts intricate tilework, a refreshing plunge pool in the central courtyard, and a rooftop terrace serving fresh mint tea under the stars.',
        price: 120,
        location: 'Marrakech, Morocco',
        imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
        userId: host.id,
      },
      {
        title: 'Charming Stone Cottage by the Lake',
        description: 'Step back in time in this picturesque 19th-century stone cottage located steps from Lake Windermere. Offers a wood-burning fireplace, low beamed ceilings, a lush private garden, and modern interior comforts.',
        price: 165,
        location: 'Lake District, United Kingdom',
        imageUrl: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=800&q=80',
        userId: host.id,
      },
      {
        title: 'Modern Geometric Dome Cabin',
        description: 'A futuristic geodesic dome nestled in a private valley. Experience off-grid luxury with solar power, a circular skylight for watching constellations, and custom organic wood furnishings. True peace and solitude.',
        price: 220,
        location: 'Catskills, New York',
        imageUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80',
        userId: host.id,
      },
    ];

    await Listing.bulkCreate(demoListings);
    logger.info(`Successfully seeded database with ${demoListings.length} demo listings.`);
  } catch (error) {
    logger.error('Failed to seed database:', error);
  }
};
