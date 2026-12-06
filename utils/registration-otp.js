const crypto = require('crypto');
const config = require('./config');

const OTP_TTL_SECONDS = 15 * 60;
const MAX_OTP_ATTEMPTS = 5;
const OTP_SEND_COOLDOWN_SECONDS = 60;

const VERIFY_OTP_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return { 'EXPIRED' } end

local data = cjson.decode(raw)
if data.status == 'processing' then return { 'PROCESSING' } end

local ttl = redis.call('TTL', KEYS[1])
if ttl <= 0 then
    redis.call('DEL', KEYS[1])
    return { 'EXPIRED' }
end

if data.otpHash ~= ARGV[1] then
    data.attempts = tonumber(data.attempts or 0) + 1
    if data.attempts >= tonumber(ARGV[2]) then
        redis.call('DEL', KEYS[1])
        return { 'LOCKED' }
    end
    redis.call('SET', KEYS[1], cjson.encode(data), 'EX', ttl)
    return { 'INVALID', tostring(data.attempts) }
end

data.status = 'processing'
redis.call('SET', KEYS[1], cjson.encode(data), 'EX', ttl)
return { 'OK', cjson.encode(data) }
`;

const RELEASE_OTP_SCRIPT = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end

local data = cjson.decode(raw)
local ttl = redis.call('TTL', KEYS[1])
if ttl <= 0 then
    redis.call('DEL', KEYS[1])
    return 0
end

data.status = 'pending'
redis.call('SET', KEYS[1], cjson.encode(data), 'EX', ttl)
return 1
`;

function normalizeEmail(email) {
    return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function otpKey(email) {
    return `onboarding:otp:${normalizeEmail(email)}`;
}

function otpSendKey(email) {
    return `onboarding:otp:send:${normalizeEmail(email)}`;
}

function generateOtp() {
    return crypto.randomInt(0, 1000000).toString().padStart(6, '0');
}

function hashOtp(email, otp) {
    if (!config.SecretKey) {
        throw new Error('SESSION_SECRET must be configured to protect registration OTPs.');
    }
    return crypto
        .createHmac('sha256', config.SecretKey)
        .update(`${normalizeEmail(email)}:${otp}`)
        .digest('hex');
}

async function consumeOtp(redisClient, email, otp) {
    const result = await redisClient.eval(VERIFY_OTP_SCRIPT, {
        keys: [otpKey(email)],
        arguments: [
            hashOtp(email, typeof otp === 'string' ? otp : ''),
            String(MAX_OTP_ATTEMPTS)
        ]
    });

    if (!Array.isArray(result) || !result.length) {
        throw new Error('Redis returned an invalid OTP verification result.');
    }
    if (result[0] !== 'OK') {
        return { status: result[0] };
    }

    return { status: 'OK', registration: JSON.parse(result[1]) };
}

async function releaseOtp(redisClient, email) {
    return redisClient.eval(RELEASE_OTP_SCRIPT, {
        keys: [otpKey(email)],
        arguments: []
    });
}

module.exports = {
    MAX_OTP_ATTEMPTS,
    OTP_SEND_COOLDOWN_SECONDS,
    OTP_TTL_SECONDS,
    consumeOtp,
    generateOtp,
    hashOtp,
    normalizeEmail,
    otpKey,
    otpSendKey,
    releaseOtp
};
