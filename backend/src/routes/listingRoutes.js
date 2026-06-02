import { Router } from 'express';
import {
  getAllListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing
} from '../controllers/listingController.js';
import { verifyToken } from '../middleware/auth.js';
import validate from '../middleware/validator.js';

const router = Router();

router.get('/', getAllListings);
router.get('/:id', getListingById);
router.post('/', verifyToken, validate('listing'), createListing);
router.put('/:id', verifyToken, validate('listing'), updateListing);
router.delete('/:id', verifyToken, deleteListing);

export default router;
