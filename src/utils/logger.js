const logger = {
  info(mensaje, meta) {
    if (meta !== undefined) {
      console.log(`[INFO] ${new Date().toISOString()} - ${mensaje}`, meta);
    } else {
      console.log(`[INFO] ${new Date().toISOString()} - ${mensaje}`);
    }
  },
  warn(mensaje, meta) {
    if (meta !== undefined) {
      console.warn(`[WARN] ${new Date().toISOString()} - ${mensaje}`, meta);
    } else {
      console.warn(`[WARN] ${new Date().toISOString()} - ${mensaje}`);
    }
  },
  error(mensaje, err) {
    console.error(`[ERROR] ${new Date().toISOString()} - ${mensaje}`, err || '');
  },
};

module.exports = logger;
