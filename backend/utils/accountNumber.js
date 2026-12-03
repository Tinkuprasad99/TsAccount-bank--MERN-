const { randomInt } = require('node:crypto');

const generateAccountNumber = () => String(randomInt(1000000000, 2147483647));

module.exports = generateAccountNumber;
