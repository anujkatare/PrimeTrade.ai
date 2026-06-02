import { User } from '../models/index.js';
import jwt from 'jsonwebtoken';
import logger from '../config/logger.js';

// Helper to generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'super_secret_rausch_key_12345!',
    { expiresIn: '24h' }
  );
};

export const register = async (req, res, next) => {
  const { username, email, password, role } = req.body;

  try {
    // Check if user already exists
    const emailExists = await User.findOne({ where: { email } });
    if (emailExists) {
      logger.warn(`Registration failed: Email '${email}' already registered.`);
      return res.status(400).json({
        success: false,
        error: 'Email is already registered'
      });
    }

    const usernameExists = await User.findOne({ where: { username } });
    if (usernameExists) {
      logger.warn(`Registration failed: Username '${username}' already exists.`);
      return res.status(400).json({
        success: false,
        error: 'Username is already taken'
      });
    }

    // Force first registered user to be admin for convenience, or check for input
    const isFirstUser = (await User.count()) === 0;
    const finalRole = isFirstUser ? 'admin' : (role || 'user');

    logger.info(`Creating user: ${username} with role: ${finalRole}`);
    const newUser = await User.create({
      username,
      email,
      password,
      role: finalRole
    });

    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      logger.warn(`Login failed: No user found with email '${email}'`);
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      logger.warn(`Login failed: Incorrect password for user '${user.username}'`);
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const token = generateToken(user);
    logger.info(`User login successful: ${user.username} (Role: ${user.role})`);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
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

export const me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User profile not found'
      });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};
