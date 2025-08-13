import Joi from 'joi';
import logger from '../utils/logger.js';

const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      logger.warn('Validation error:', { errors, body: req.body });

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    next();
  };
};

const schemas = {
  signup: Joi.object({
    user_id: Joi.string().required().min(3).max(50),
    email: Joi.string().email().required(),
    phone: Joi.string().required().pattern(/^\+?[1-9]\d{1,14}$/),
    password: Joi.string().required().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/),
    first_name: Joi.string().required().min(2).max(50),
    last_name: Joi.string().required().min(2).max(50),
    role: Joi.string().valid('citizen', 'admin', 'judge', 'clerk', 'elder').default('citizen')
  }),

  login: Joi.object({
    identifier: Joi.string().required(), // email, phone, or user_id
    password: Joi.string().required()
  }),

  verifyOtp: Joi.object({
    user_id: Joi.string().required(),
    otp_code: Joi.string().required().length(6),
    type: Joi.string().valid('registration', 'password_reset', 'phone_verify', 'email_verify').required()
  }),

  passwordReset: Joi.object({
    user_id: Joi.string().required(),
    otp_code: Joi.string().required().length(6),
    new_password: Joi.string().required().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
  }),

  updateProfile: Joi.object({
    first_name: Joi.string().min(2).max(50),
    last_name: Joi.string().min(2).max(50),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
    email: Joi.string().email()
  }),

  createCase: Joi.object({
    title: Joi.string().required().min(5).max(200),
    description: Joi.string().required().min(10).max(2000),
    case_type: Joi.string().required(),
    category: Joi.string().required(),
    court_id: Joi.string().required()
  }),

  scheduleHearing: Joi.object({
    case_id: Joi.string().required(),
    panel_id: Joi.string().required(),
    hearing_type: Joi.string().valid('preliminary', 'main', 'verdict', 'appeal').required(),
    mode: Joi.string().valid('in_person', 'virtual', 'hybrid').required(),
    scheduled_date: Joi.date().iso().required(),
    scheduled_time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
    duration_minutes: Joi.number().integer().min(15).max(480).default(60),
    venue: Joi.string().when('mode', {
      is: Joi.string().valid('in_person', 'hybrid'),
      then: Joi.required(),
      otherwise: Joi.optional()
    }),
    virtual_link: Joi.string().uri().when('mode', {
      is: Joi.string().valid('virtual', 'hybrid'),
      then: Joi.required(),
      otherwise: Joi.optional()
    })
  }),

  fileMotion: Joi.object({
    case_id: Joi.string().required(),
    motion_type: Joi.string().required(),
    title: Joi.string().required().min(5).max(200),
    description: Joi.string().required().min(10).max(2000)
  }),

  raiseObjection: Joi.object({
    case_id: Joi.string().required(),
    hearing_id: Joi.string(),
    objection_type: Joi.string().required(),
    description: Joi.string().required().min(10).max(1000)
  })
};

export {
  validateRequest,
  schemas
};