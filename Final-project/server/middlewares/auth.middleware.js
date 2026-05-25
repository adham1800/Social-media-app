const tokenService = require("../utils/token.service")
const {User} = require("../models/User")
exports.authMiddleware = async (request, response, next) => {
const authorization = request.headers.authorization;
console.log("Auth middleware - Authorization header:", authorization);
if (!authorization)
    return response.status(401).json({message:"Unauthorized", Date: null});
const[type, token]= authorization.split(" ");
console.log("Auth middleware - Type:", type, "Token:", token?.substring(0, 20) + "...");
if(type !== "Bearer" || !token)
    return response.status(401).json({message:"Unauthorized", Date: null});
try {
const payload = tokenService.verify(token);
console.log("Auth middleware - Payload:", payload);
const userId = payload.id;
const user = await User.findById(userId);
console.log("Auth middleware - User found:", user?._id);
if (!user)
    return response.status(401).json({message:"Unauthorized", Date: null});
request.user = user;
next();
} catch (error) {
    console.log("Auth middleware - Error:", error.message);
    return response.status(401).json({message:"Unauthorized", Date: null});
}
}