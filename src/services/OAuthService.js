const env = require('../config/env');
const { getDb } = require('../config/db');
const AuthStrategyFactory = require('../strategies/AuthStrategyFactory');
const cuentaRepository = require('../repositories/CuentaRepository');
const identidadRepository = require('../repositories/IdentidadProveedorRepository');
const oauthRepository = require('../repositories/OAuthRepository');
const { generarTokenAleatorio, hashSha256 } = require('../utils/cryptoCode');
const { validarCorreo } = require('../utils/validators');
const jwtUtils = require('../utils/jwt');
const AppError = require('../utils/AppError');

class OAuthService {
  async iniciarFlujo(proveedor) {
    const estrategia = AuthStrategyFactory.crear(proveedor);
    const state = generarTokenAleatorio(24);

    await oauthRepository.crearState({
      state,
      proveedor,
      ttlMinutos: env.OAUTH_STATE_TTL_MIN,
    });

    return estrategia.construirUrlAutorizacion(state);
  }

  async procesarCallback(proveedor, query = {}) {
    const estrategia = AuthStrategyFactory.crear(proveedor);

    // 1. Manejo de cancelacion o error devuelto por el proveedor
    if (query.error) {
      if (query.state) {
        await oauthRepository.invalidarState(String(query.state));
      }
      const motivo =
        query.error === 'access_denied'
          ? 'El usuario canceló la autorización en el proveedor'
          : 'El proveedor de autenticación rechazó la solicitud';
      throw new AppError(400, motivo);
    }

    const state = typeof query.state === 'string' ? query.state.trim() : '';
    const code = typeof query.code === 'string' ? query.code.trim() : '';

    if (!state || !code) {
      throw new AppError(400, 'Faltan parámetros requeridos (code o state) en el retorno OAuth');
    }

    // 2. Verificar disponibilidad del state antes de intercambiar el code con el proveedor
    const stateDisponible = await oauthRepository.verificarStateDisponible({ state, proveedor });
    if (!stateDisponible) {
      throw new AppError(400, 'Parámetro state inválido, vencido o ya utilizado');
    }

    // 3. Intercambio del authorization code y adaptacion del perfil
    const perfil = await estrategia.autenticar({ code });

    if (!perfil.proveedorId) {
      throw new AppError(502, 'El proveedor no devolvió un identificador único de usuario');
    }

    // 4. Manejo explicito de cuentas sin correo (p. ej. cuentas de Facebook creadas por telefono)
    if (!perfil.correo) {
      await oauthRepository.invalidarState(state);
      throw new AppError(400, 'El proveedor no entregó un correo electrónico asociado a la cuenta');
    }

    const correoNormalizado = validarCorreo(perfil.correo, 'correo');
    const nombreNormalizado = (perfil.nombre || correoNormalizado.split('@')[0]).slice(0, 100);

    // 5. Consumo atomico de state + resolucion / vinculacion de cuenta unica en transaccion
    const sql = getDb();
    const cuenta = await sql.begin(async (tx) => {
      const consumido = await oauthRepository.consumirStateAtomico({ state, proveedor }, tx);
      if (!consumido) {
        throw new AppError(400, 'Parámetro state inválido, vencido o ya utilizado');
      }

      const identidadExistente = await identidadRepository.buscarPorProveedor(
        proveedor,
        perfil.proveedorId,
        tx
      );

      if (identidadExistente) {
        const cuentaAsociada = await cuentaRepository.buscarPorId(identidadExistente.cuentaId, tx);
        if (cuentaAsociada) {
          return cuentaRepository.asegurarVerificadaPorOAuth(cuentaAsociada, tx);
        }
      }

      const cuentaPorCorreo = await cuentaRepository.buscarPorCorreo(correoNormalizado, tx);
      if (cuentaPorCorreo) {
        // Si la cuenta existia sin verificar, asegurarVerificadaPorOAuth limpia password_hash y marca verificada
        const cuentaSegura = await cuentaRepository.asegurarVerificadaPorOAuth(cuentaPorCorreo, tx);
        await identidadRepository.vincular(
          {
            cuentaId: cuentaSegura.id,
            proveedor,
            proveedorId: perfil.proveedorId,
          },
          tx
        );
        return cuentaSegura;
      }

      const nuevaCuenta = await cuentaRepository.crearVerificadaOAuth(
        {
          correo: correoNormalizado,
          nombre: nombreNormalizado,
        },
        tx
      );

      await identidadRepository.vincular(
        {
          cuentaId: nuevaCuenta.id,
          proveedor,
          proveedorId: perfil.proveedorId,
        },
        tx
      );

      return nuevaCuenta;
    });

    // 6. Emision de codigo efimero de UN SOLO USO (<= 5 min), NUNCA el JWT en la URL
    const codigoUnSoloUso = generarTokenAleatorio(32);
    const codigoHash = hashSha256(codigoUnSoloUso);

    await oauthRepository.crearCodigoUnSoloUso({
      codigoHash,
      cuentaId: cuenta.id,
      ttlMinutos: env.OAUTH_CODE_TTL_MIN,
    });

    const separador = env.APP_REDIRECT_URL.includes('?') ? '&' : '?';
    return `${env.APP_REDIRECT_URL}${separador}codigo=${encodeURIComponent(codigoUnSoloUso)}`;
  }

  async canjearCodigoPorToken({ codigo }) {
    const codigoHash = hashSha256(codigo);
    const cuentaId = await oauthRepository.canjearCodigoAtomico(codigoHash);

    if (!cuentaId) {
      throw new AppError(401, 'Código de autorización inválido, vencido o ya utilizado');
    }

    const cuenta = await cuentaRepository.buscarPorId(cuentaId);
    if (!cuenta) {
      throw new AppError(401, 'Cuenta asociada al código no encontrada');
    }

    const token = jwtUtils.firmar(cuenta);
    return {
      token,
      cuenta: cuenta.toPublic(),
    };
  }
}

module.exports = new OAuthService();
