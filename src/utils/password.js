const crypto = require('crypto');

const hash = (pass) =>
  new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(pass, salt, 64, (err, derivedKey) => {
      if (err) return reject(err);
      return resolve(`scrypt$${salt}$${derivedKey.toString('hex')}`);
    });
  });

const verify = (pass, guardado) =>
  new Promise((resolve, reject) => {
    if (typeof guardado !== 'string' || !guardado.startsWith('scrypt$')) {
      return resolve(false);
    }
    const partes = guardado.split('$');
    if (partes.length !== 3) {
      return resolve(false);
    }
    const [, salt, keyHex] = partes;
    const keyBuffer = Buffer.from(keyHex, 'hex');

    crypto.scrypt(pass, salt, 64, (err, derivada) => {
      if (err) return reject(err);
      if (keyBuffer.length !== derivada.length) return resolve(false);
      return resolve(crypto.timingSafeEqual(keyBuffer, derivada));
    });
  });

module.exports = { hash, verify };
