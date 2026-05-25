const bcrypt = require('bcrypt');
exports.hash = function (data){
    return bcrypt.hash(data, 12);
};

exports.compare = function (data, encrypted){
    return bcrypt.compare(data, encrypted);
};