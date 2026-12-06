const { createClient } = require('redis');
const config = require('./config');

const redisConfig = config.Redis || {};
const redisUrl = redisConfig.url || (
    redisConfig.password
        ? `redis://:${encodeURIComponent(redisConfig.password)}@${redisConfig.host || '127.0.0.1'}:${redisConfig.port || 6379}`
        : `redis://${redisConfig.host || '127.0.0.1'}:${redisConfig.port || 6379}`
);

const redisClient = createClient({
    url: redisUrl,
    socket: {
        reconnectStrategy: () => 3000
    }
});

redisClient.on('error', (error) => {
    console.error('[Redis] Errore di connessione:', error.message);
});

redisClient.on('connect', () => {
    console.log('[Redis] Connessione a Redis stabilita con successo.');
});

redisClient.connect().catch((error) => {
    console.error('[Redis] Impossibile stabilire la connessione al server Redis:', error.message);
});

module.exports = redisClient;
