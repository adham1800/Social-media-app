const Joi = require('joi');
exports.registerAuthSchema = Joi.object({
    name: Joi.string().min(3).max(50).trim().required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).required(),
    role: Joi.string().valid("user", "admin").default("user")
});
exports.loginAuthSchema = Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).required(),
});