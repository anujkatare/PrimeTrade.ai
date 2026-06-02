import { User } from '../models/index.js';
import logger from '../config/logger.js';

export const getAllUsers = async (req, res, next) => {
  try {
    logger.info(`Admin user '${req.user.username}' fetching all users`);
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  const { id } = req.params;

  try {
    const user = await User.findByPk(id);

    if (!user) {
      logger.warn(`Admin action failed: User not found for ID '${id}'`);
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Don't allow admins to delete themselves
    if (user.id === req.user.id) {
      logger.warn(`Admin action failed: Admin '${req.user.username}' tried to delete themselves`);
      return res.status(400).json({
        success: false,
        error: 'Admins cannot delete their own profiles'
      });
    }

    logger.info(`Admin '${req.user.username}' is deleting user '${user.username}' (ID: ${id})`);
    await user.destroy(); // Will automatically delete associated Listings due to CASCADE

    res.status(200).json({
      success: true,
      message: `User '${user.username}' has been deleted successfully along with all their listings.`
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!role || !['user', 'admin'].includes(role)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid role. Must be either user or admin.'
    });
  }

  try {
    const user = await User.findByPk(id);

    if (!user) {
      logger.warn(`Admin action failed: User not found for ID '${id}'`);
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Don't allow admins to demote themselves
    if (user.id === req.user.id && role !== 'admin') {
      logger.warn(`Admin action failed: Admin '${req.user.username}' tried to demote themselves`);
      return res.status(400).json({
        success: false,
        error: 'Admins cannot demote themselves. Another administrator must change their role.'
      });
    }

    logger.info(`Admin '${req.user.username}' updating role of user '${user.username}' to '${role}'`);
    await user.update({ role });

    res.status(200).json({
      success: true,
      message: `Role of user '${user.username}' successfully updated to '${role}'.`,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};
