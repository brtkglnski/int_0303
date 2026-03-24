const crypto = require('crypto');

function getSalt() {
    if (!process.env.SALT) {
        throw new Error('SALT is missing.');
    }

    const salt = Buffer.from(process.env.SALT.trim(), 'hex');
    if (salt.length !== 16) {
        throw new Error(`SALT must be 16 bytes, got ${salt.length}.`);
    }

    return salt;
}

function hashPassword(password) {
    const salt = getSalt();
    const hash = crypto.scryptSync(String(password), salt, 64);
    return hash.toString('hex');
}

function verifyPassword(password, hashedPassword) {
    const expectedHash = hashPassword(password);
    return expectedHash === hashedPassword;
}

module.exports = { hashPassword, verifyPassword };
