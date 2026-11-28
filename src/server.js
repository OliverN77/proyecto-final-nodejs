const app = require('./app');
const env = require('./config/env');
const logger = require('./utils/logger');

process.on('unhandledRejection', (err) => logger.error('unhandledRejection', err));
process.on('uncaughtException', (err) => logger.error('uncaughtException', err));

if (require.main === module) {
  app.listen(env.PORT, () => {
    logger.info(`Microservicio de gestion de personal escuchando en el puerto ${env.PORT}`);
  });
}

module.exports = app;
