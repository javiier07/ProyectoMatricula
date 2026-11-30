const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuarios');
const Carrera = require('../models/Carreras');
const Asignatura = require('../models/Asignaturas');

const validarReferenciasUsuario = async (datosUsuario) => {
    if (datosUsuario.carreraCodigo) {
        const carreraExiste = await Carrera.findOne({ codigo: datosUsuario.carreraCodigo });
        if (!carreraExiste) {
            throw new Error(`No existe una carrera con el código ${datosUsuario.carreraCodigo}`);
        }
    }

    if (Array.isArray(datosUsuario.asignaturasAprobadasCodigo) && datosUsuario.asignaturasAprobadasCodigo.length > 0) {
        for (const codigoAsignatura of datosUsuario.asignaturasAprobadasCodigo) {
            const asignaturaExiste = await Asignatura.findOne({ codigo: codigoAsignatura });
            if (!asignaturaExiste) {
                throw new Error(`No existe una asignatura con el código ${codigoAsignatura}`);
            }
        }
    }
};

const iniciarSesion = async ({ numeroCuenta, correo, contrasena, contraseñaHash }) => {
    const claveIngresada = contrasena || contraseñaHash;
    if ((!numeroCuenta && !correo) || !claveIngresada) {
        throw new Error('todos los campos son obligatorios');
    }

    const filtro = numeroCuenta
        ? { numeroCuenta: String(numeroCuenta).trim().toUpperCase() }
        : { correo: String(correo).trim().toLowerCase() };

    const usuario = await Usuario.findOne(filtro);
    if (!usuario) {
        throw new Error('Credenciales invalidas');
    }

    const passwordValido = await bcrypt.compare(String(claveIngresada), usuario['contraseñaHash']);
    if (!passwordValido) {
        throw new Error('Credenciales invalidas');
    }

    return usuario;
};

const obtenerUsuarios = async () => {
    const usuarios = await Usuario.find();
    return usuarios;
};

const obtenerUsuarioPorCorreo = async (correo) => {
    const usuario = await Usuario.findOne({ correo: correo });
    return usuario;
};

const crearUsuario = async (datosUsuario) => {
    await validarReferenciasUsuario(datosUsuario);

    const { contraseñaHash, contrasena } = datosUsuario;
    const clavePlana = contraseñaHash || contrasena;

    if (!clavePlana) {
        throw new Error('todos los campos son obligatorios');
    }

    if (String(clavePlana).length < 8) {
        throw new Error('El password debe ser mayor de 8 caracteres');
    }

    const passwordHash = await bcrypt.hash(String(clavePlana), 12);

    const nuevoUsuario = await Usuario.create({
        ...datosUsuario,
        contraseñaHash: passwordHash
    });

    return nuevoUsuario;
};

const eliminarUsuario = async (correo) => {
    const usuarioEliminado = await Usuario.findOneAndDelete({ correo: correo });
    return usuarioEliminado;
};

const actualizarUsuario = async (correo, datosUsuario) => {
    await validarReferenciasUsuario(datosUsuario);

    const datosActualizados = { ...datosUsuario };
    const claveNueva = datosActualizados['contraseñaHash'] || datosActualizados.contrasena;

    if (claveNueva !== undefined) {
        if (String(claveNueva).length < 8) {
            throw new Error('El password debe ser mayor de 8 caracteres');
        }
        datosActualizados['contraseñaHash'] = await bcrypt.hash(String(claveNueva), 12);
    }

    delete datosActualizados.contrasena;

    const usuarioActualizado = await Usuario.findOneAndUpdate(
        { correo: correo },
        datosActualizados,
        { new: true, runValidators: true }
    );
    return usuarioActualizado;
};

module.exports = {
    iniciarSesion,
    obtenerUsuarios,
    obtenerUsuarioPorCorreo,
    crearUsuario,
    eliminarUsuario,
    actualizarUsuario
};