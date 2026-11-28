const env = require('../config/env');
const Cuenta = require('../models/Cuenta');
const cuentaRepository = require('../repositories/CuentaRepository');
const verificacionRepository = require('../repositories/VerificacionCorreoRepository');
const passwordUtils = require('../utils/password');
const {
  generarCodigoSeisDigitos,
  hashSha256,
  compararHashesSeguro,
} = require('../utils/cryptoCode');
const jwtUtils = require('../utils/jwt');
const authEventBus = require('../events/AuthEventBus');
const AuthStrategyFactory = require('../strategies/AuthStrategyFactory');
const AppError = require('../utils/AppError');

class AuthService {
  async registrar({ correo, password, nombre }) {
    const borradorCuenta = new Cuenta({ correo, nombre, verificada: false });

    const existente = await cuentaRepository.buscarPorCorreo(borradorCuenta.correo);
    if (existente) {
      throw new AppError(409, 'El correo electrónico ya se encuentra registrado');
    }

    const passwordHash = await passwordUtils.hash(password);
    const cuenta = await cuentaRepository.crearConPassword({
      correo: borradorCuenta.correo,
      nombre: borradorCuenta.nombre,
      passwordHash,
    });

    const codigo = generarCodigoSeisDigitos();
    const codigoHash = hashSha256(codigo);
    await verificacionRepository.crear({
      cuentaId: cuenta.id,
      codigoHash,
      ttlMinutos: env.VERIFY_CODE_TTL_MIN,
    });

    const [resultadoCorreo] = await authEventBus.emitir('cuenta.codigo_verificacion', {
      cuenta,
      codigo,
    });

    const correoEnviado = Boolean(resultadoCorreo && resultadoCorreo.enviado);

    return {
      mensaje: correoEnviado
        ? 'Cuenta creada. Revise su correo electrónico para ingresar el código de verificación'
        : resultadoCorreo?.aviso ||
          'Cuenta creada, pero no fue posible enviar el correo de verificación en este momento. Solicite el reenvío del código.',
      correoEnviado,
      cuenta: cuenta.toPublic(),
    };
  }

  async verificarCorreo({ correo, codigo }) {
    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    if (!cuenta) {
      throw new AppError(400, 'Código de verificación inválido o vencido');
    }

    if (cuenta.verificada) {
      throw new AppError(400, 'La cuenta ya se encuentra verificada');
    }

    const registroCodigo = await verificacionRepository.obtenerUltimoNoUsado(cuenta.id);
    if (!registroCodigo) {
      throw new AppError(400, 'Código de verificación inválido, usado o vencido');
    }

    if (registroCodigo.bloqueadoPorIntentos()) {
      throw new AppError(
        400,
        'Se superó el máximo de 5 intentos permitidos. Solicite un nuevo código de verificación'
      );
    }

    if (registroCodigo.estaVencido()) {
      throw new AppError(400, 'El código de verificación ha expirado. Solicite uno nuevo');
    }

    const hashRecibido = hashSha256(codigo);
    const coincide = compararHashesSeguro(hashRecibido, registroCodigo.codigoHash);

    if (!coincide) {
      const nuevosIntentos = registroCodigo.intentos + 1;
      await verificacionRepository.registrarIntentoFallido(registroCodigo.id, nuevosIntentos);
      if (nuevosIntentos >= 5) {
        throw new AppError(
          400,
          'Código inválido. Se alcanzó el límite de 5 intentos; solicite un nuevo código'
        );
      }
      throw new AppError(400, 'Código de verificación inválido');
    }

    const cuentaVerificada = await verificacionRepository.confirmarCuentaYCodigo(
      registroCodigo.id,
      cuenta.id
    );

    return {
      mensaje: 'Cuenta verificada correctamente',
      cuenta: cuentaVerificada.toPublic(),
    };
  }

  async reenviarVerificacion({ correo }) {
    const respuestaUniforme = {
      mensaje:
        'Si el correo corresponde a una cuenta pendiente de verificación, se ha enviado un nuevo código',
    };

    const cuenta = await cuentaRepository.buscarPorCorreo(correo);
    if (!cuenta || cuenta.verificada) {
      return respuestaUniforme;
    }

    await verificacionRepository.invalidarAnteriores(cuenta.id);

    const codigo = generarCodigoSeisDigitos();
    const codigoHash = hashSha256(codigo);
    await verificacionRepository.crear({
      cuentaId: cuenta.id,
      codigoHash,
      ttlMinutos: env.VERIFY_CODE_TTL_MIN,
    });

    await authEventBus.emitir('cuenta.codigo_verificacion', {
      cuenta,
      codigo,
    });

    return respuestaUniforme;
  }

  async loginCorreo({ correo, password }) {
    const estrategia = AuthStrategyFactory.crear('correo');
    const cuenta = await estrategia.autenticar({ correo, password });
    const token = jwtUtils.firmar(cuenta);

    return {
      token,
      cuenta: cuenta.toPublic(),
    };
  }

  async obtenerPerfil(cuentaId) {
    const idNumerico = Number(cuentaId);
    if (!Number.isInteger(idNumerico) || idNumerico <= 0) {
      throw new AppError(401, 'Token inválido o expirado');
    }

    const cuenta = await cuentaRepository.buscarPorId(idNumerico);
    if (!cuenta) {
      throw new AppError(404, 'Cuenta no encontrada');
    }

    return cuenta.toPublic();
  }
}

module.exports = new AuthService();
