const { loginAuthSchema } = require("../validations/auth.validation");
const { request } = require("express");

exports.applyValidation = (schema) => {
return async (request, response, next) => {
const { error, value } = schema.validate(request.body, {abortEarly: false}); 
if (error) return response.status(400).json({
    isArray:true, 
    messages: error.details.map((d) => d.message), 
    data: null
});
request.value = value;
next();
};
};
