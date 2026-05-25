const jwt = require('jsonwebtoken');

exports.generate = function(data){
    return jwt.sign(data, process.env.JWT_SECRET_KEY, 
        { 
            expiresIn: '7d' ,
        });
    };

    exports.verify = function (token){
        return jwt.verify(token, process.env.JWT_SECRET_KEY);
    };
