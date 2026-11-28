const {
  ParamIdsHandler,
  BodyObjetoHandler,
  ReglasCamposHandler,
  construirMiddlewareCadena,
} = require('./validation/ValidationChain');
const {
  validarTexto,
  validarFechaNacimiento,
  validarTelefonoNumero,
  validarTelefonoTipo,
  validarBooleano,
  validarEnteroPositivo,
  validarUrlHttp,
} = require('../utils/validators');

const validarIdRuta = construirMiddlewareCadena(new ParamIdsHandler(['id']));

const validarUsuarioIdRuta = construirMiddlewareCadena(new ParamIdsHandler(['usuarioId']));

const validarClavePerfilRuta = construirMiddlewareCadena(
  new ParamIdsHandler(['redSocialId', 'usuarioId'])
);

const reglasBodyUsuario = new ReglasCamposHandler((req) => ({
  // Se ignoran deliberadamente "estado" y "edad" del body (regla 7.2)
  nombre: () => validarTexto(req.body.nombre, 'nombre', 80),
  apellido: () => validarTexto(req.body.apellido, 'apellido', 80),
  fecha_nacimiento: () => validarFechaNacimiento(req.body.fecha_nacimiento, 'fecha_nacimiento'),
  ciudad: () => validarTexto(req.body.ciudad, 'ciudad', 80),
}));

const validarCrearUsuario = construirMiddlewareCadena(
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    nombre: () => validarTexto(req.body.nombre, 'nombre', 80),
    apellido: () => validarTexto(req.body.apellido, 'apellido', 80),
    fecha_nacimiento: () => validarFechaNacimiento(req.body.fecha_nacimiento, 'fecha_nacimiento'),
    ciudad: () => validarTexto(req.body.ciudad, 'ciudad', 80),
  }))
);

const validarActualizarUsuario = construirMiddlewareCadena(
  new ParamIdsHandler(['id']),
  new BodyObjetoHandler(),
  reglasBodyUsuario
);

const validarCrearTelefono = construirMiddlewareCadena(
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    numero: () => validarTelefonoNumero(req.body.numero, 'numero'),
    tipo: () => validarTelefonoTipo(req.body.tipo, 'tipo'),
    activo: () => validarBooleano(req.body.activo, 'activo', true),
    usuario_id: () => validarEnteroPositivo(req.body.usuario_id, 'usuario_id'),
  }))
);

const validarActualizarTelefono = construirMiddlewareCadena(
  new ParamIdsHandler(['id']),
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    numero: () => validarTelefonoNumero(req.body.numero, 'numero'),
    tipo: () => validarTelefonoTipo(req.body.tipo, 'tipo'),
    activo: () => validarBooleano(req.body.activo, 'activo', true),
    usuario_id: () => validarEnteroPositivo(req.body.usuario_id, 'usuario_id'),
  }))
);

const validarCrearRedSocial = construirMiddlewareCadena(
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    nombre: () => validarTexto(req.body.nombre, 'nombre', 60),
  }))
);

const validarActualizarRedSocial = construirMiddlewareCadena(
  new ParamIdsHandler(['id']),
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    nombre: () => validarTexto(req.body.nombre, 'nombre', 60),
  }))
);

const validarCrearPerfilSocial = construirMiddlewareCadena(
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    red_social_id: () => validarEnteroPositivo(req.body.red_social_id, 'red_social_id'),
    usuario_id: () => validarEnteroPositivo(req.body.usuario_id, 'usuario_id'),
    url_perfil: () => validarUrlHttp(req.body.url_perfil, 'url_perfil'),
  }))
);

const validarActualizarPerfilSocial = construirMiddlewareCadena(
  new ParamIdsHandler(['redSocialId', 'usuarioId']),
  new BodyObjetoHandler(),
  new ReglasCamposHandler((req) => ({
    url_perfil: () => validarUrlHttp(req.body.url_perfil, 'url_perfil'),
  }))
);

module.exports = {
  validarIdRuta,
  validarUsuarioIdRuta,
  validarClavePerfilRuta,
  validarCrearUsuario,
  validarActualizarUsuario,
  validarCrearTelefono,
  validarActualizarTelefono,
  validarCrearRedSocial,
  validarActualizarRedSocial,
  validarCrearPerfilSocial,
  validarActualizarPerfilSocial,
};
