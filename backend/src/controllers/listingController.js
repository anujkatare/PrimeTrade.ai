import { Listing, User } from '../models/index.js';
import { Op } from 'sequelize';
import logger from '../config/logger.js';

export const getAllListings = async (req, res, next) => {
  try {
    const { search, location, maxPrice } = req.query;
    
    // Construct query condition
    const whereCondition = {};

    if (search) {
      whereCondition[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    if (location) {
      whereCondition.location = { [Op.like]: `%${location}%` };
    }

    if (maxPrice) {
      whereCondition.price = { [Op.lte]: parseInt(maxPrice, 10) };
    }

    logger.debug(`Fetching listings with query conditions: ${JSON.stringify(whereCondition)}`);

    const listings = await Listing.findAll({
      where: whereCondition,
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'email']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: listings.length,
      listings
    });
  } catch (error) {
    next(error);
  }
};

export const getListingById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const listing = await Listing.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'email']
        }
      ]
    });

    if (!listing) {
      logger.warn(`Listing get failed: Listing not found for ID '${id}'`);
      return res.status(404).json({
        success: false,
        error: 'Listing not found'
      });
    }

    res.status(200).json({
      success: true,
      listing
    });
  } catch (error) {
    next(error);
  }
};

export const createListing = async (req, res, next) => {
  const { title, description, price, location, imageUrl } = req.body;
  const userId = req.user.id;

  try {
    logger.info(`Creating listing for user '${req.user.username}' (ID: ${userId}): ${title}`);
    const newListing = await Listing.create({
      title,
      description,
      price,
      location,
      imageUrl,
      userId
    });

    const listingWithOwner = await Listing.findByPk(newListing.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'email']
        }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      listing: listingWithOwner
    });
  } catch (error) {
    next(error);
  }
};

export const updateListing = async (req, res, next) => {
  const { id } = req.params;
  const { title, description, price, location, imageUrl } = req.body;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    const listing = await Listing.findByPk(id);

    if (!listing) {
      logger.warn(`Listing update failed: Listing not found for ID '${id}'`);
      return res.status(404).json({
        success: false,
        error: 'Listing not found'
      });
    }

    // Authorization: owner or admin
    if (listing.userId !== userId && userRole !== 'admin') {
      logger.warn(`Unauthorized Listing edit: User '${req.user.username}' attempted to edit listing ID '${id}' owned by user ID '${listing.userId}'`);
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not own this listing.'
      });
    }

    logger.info(`Updating listing ID '${id}' by user '${req.user.username}'`);
    await listing.update({
      title,
      description,
      price,
      location,
      imageUrl
    });

    const updatedListing = await Listing.findByPk(id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'username', 'email']
        }
      ]
    });

    res.status(200).json({
      success: true,
      message: 'Listing updated successfully',
      listing: updatedListing
    });
  } catch (error) {
    next(error);
  }
};

export const deleteListing = async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const userRole = req.user.role;

  try {
    const listing = await Listing.findByPk(id);

    if (!listing) {
      logger.warn(`Listing delete failed: Listing not found for ID '${id}'`);
      return res.status(404).json({
        success: false,
        error: 'Listing not found'
      });
    }

    // Authorization: owner or admin
    if (listing.userId !== userId && userRole !== 'admin') {
      logger.warn(`Unauthorized Listing deletion: User '${req.user.username}' attempted to delete listing ID '${id}' owned by user ID '${listing.userId}'`);
      return res.status(403).json({
        success: false,
        error: 'Access denied. You do not own this listing.'
      });
    }

    logger.info(`Deleting listing ID '${id}' by user '${req.user.username}'`);
    await listing.destroy();

    res.status(200).json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
