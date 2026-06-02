import Joi from 'joi';
import logger from '../config/logger.js';

// Schemas
const schemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(30).required().messages({
      'string.min': 'Username must be at least 3 characters long',
      'string.max': 'Username cannot exceed 30 characters',
      'any.required': 'Username is required'
    }),
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
      'string.min': 'Password must be at least 6 characters long',
      'any.required': 'Password is required'
    }),
    role: Joi.string().valid('user', 'admin').default('user').messages({
      'any.only': 'Role must be either user or admin'
    })
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required'
    })
  }),

  listing: Joi.object({
    title: Joi.string().min(5).max(100).required().messages({
      'string.min': 'Title must be at least 5 characters long',
      'string.max': 'Title cannot exceed 100 characters',
      'any.required': 'Title is required'
    }),
    description: Joi.string().required().messages({
      'any.required': 'Description is required'
    }),
    price: Joi.number().integer().positive().required().messages({
      'number.base': 'Price must be a number',
      'number.positive': 'Price must be greater than zero',
      'any.required': 'Price is required'
    }),
    location: Joi.string().required().messages({
      'any.required': 'Location is required'
    }),
    imageUrl: Joi.string().uri().required().messages({
      'string.uri': 'Please provide a valid image URL',
      'any.required': 'Image URL is required'
    })
  })
};

// Generic validation middleware
const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      logger.error(`Validation schema '${schemaName}' not found`);
      return res.status(500).json({ success: false, error: 'Internal validation schema configuration error' });
    }

    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    
    if (error) {
      const errorDetails = error.details.map((detail) => ({
        field: detail.path[0],
        message: detail.message
      }));
      
      logger.warn(`Validation failure on '${schemaName}': ${JSON.stringify(errorDetails)}`);
      
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errorDetails
      });
    }

    req.body = value; // Replace body with cleaned/stripped values
    next();
  };
};

export default validate;
