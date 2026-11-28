/**
 * Patron Observer: desacopla la emision de eventos del dominio de autenticacion
 * (registro y reenvio de codigo) de los efectos secundarios como el envio de correo.
 */
class AuthEventBus {
  #suscriptores = new Map();

  suscribir(evento, listener) {
    if (!this.#suscriptores.has(evento)) {
      this.#suscriptores.set(evento, []);
    }
    this.#suscriptores.get(evento).push(listener);
  }

  async emitir(evento, payload) {
    const lista = this.#suscriptores.get(evento) || [];
    const resultados = [];
    for (const listener of lista) {
      resultados.push(await listener(payload));
    }
    return resultados;
  }
}

module.exports = new AuthEventBus();
