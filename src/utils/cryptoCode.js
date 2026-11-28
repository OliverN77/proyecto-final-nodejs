const crypto = require('crypto');

function generarCodigoSeisDigitos() {
  return String(crypto.randomInt(100000, 1000000));
}

function generarTokenAleatorio(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

function hashSha256(valor) {
  return crypto.createHash('sha256').update(String(valor)).digest('hex');
}

function compararHashesSeguro(hashA, hashB) {
  if (typeof hashA !== 'string' || typeof hashB !== 'string') return false;
  const bufA = Buffer.from(hashA, 'hex');
  const bufB = Buffer.from(hashB, 'hex');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = {
  generarCodigoSeisDigitos,
  generarTokenAleatorio,
  hashSha256,
  compararHashesSeguro,
};
