function validateInvitationPassword(password, confirmation) {
    if (typeof password !== 'string' || typeof confirmation !== 'string') {
        return 'INVALID_PASSWORD';
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
        return 'INVALID_PASSWORD';
    }
    if (password.length < 10) {
        return 'INVALID_PASSWORD_LENGTH';
    }
    if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
        return 'INVALID_PASSWORD_CASE';
    }
    if (!/[\d@#$%]/.test(password)) {
        return 'INVALID_PASSWORD_NUMBER_SYMBOL';
    }
    if (password !== confirmation) {
        return 'PASSWORD_MISMATCH';
    }
    return null;
}

module.exports = { validateInvitationPassword };
