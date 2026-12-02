let idGlobal = null
let isEdit = null

function guardarSesion(usuario) {
    localStorage.setItem('alumnoActivo', JSON.stringify(usuario))
}

function validarSesionAlumno() {
    const sesion = obtenerSesion()

    if (!sesion) {
        window.location.href = 'index.html'
        return null
    }

    if (sesion.rol !== 'alumno') {
        alert('Acceso exclusivo para alumnos')
        cerrarSesion()
        return null
    }

    return sesion
}

function obtenerSesion() {
    try {
        return JSON.parse(localStorage.getItem('alumnoActivo')) || null
    } catch (error) {
        console.error(error)
        return null
    }
}

function cerrarSesion() {
    localStorage.removeItem('alumnoActivo')
    window.location.href = 'index.html'
}

function redirigirPorRol(usuario) {
    if (usuario.rol === 'admin') {
        window.location.href = 'admin.html'
    } else if (usuario.rol === 'alumno') {
        window.location.href = 'panel.html'
    } else {
        alert('Acceso no autorizado para este rol')
        cerrarSesion()
    }
}

async function iniciarSesion() {
    const URL = 'http://localhost:3000/api/usuarios/login'
    const numeroCuenta = document.getElementById('numeroCuenta').value
    const contrasena = document.getElementById('contrasena').value

    const body = {
        "numeroCuenta": numeroCuenta,
        "contrasena": contrasena
    }

    console.log(body)

    try {
        const response = await fetch(URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            guardarSesion(data.data)
            redirigirPorRol(data.data)
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function obtenerUsuarios() {
    const URL = 'http://localhost:3000/api/usuarios/'
    const contenedor = document.getElementById('tablaUsuariosBody')
    contenedor.innerHTML = ''

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const usuarios = data.data
        document.getElementById('totalUsuarios').textContent = usuarios.length
        document.getElementById('totalAlumnos').textContent = usuarios.filter(u => u.rol === 'alumno').length
        console.log(data)

        for (let usuario of usuarios) {
            const fila = `<tr>
                <td>${usuario.numeroCuenta}</td>
                <td>${usuario.nombres} ${usuario.apellidos}</td>
                <td>${usuario.correo}</td>
                <td>${usuario.carreraCodigo}</td>
                <td>${usuario.rol}</td>
                <td>${usuario.estado}</td>
                <td>
                    <button
                        type="button"
                        class="btn btn-outline-primary btn-sm"
                        onclick="editarUsuario('${usuario.correo}', ${1})">
                        Editar
                    </button>
                    <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        onclick="eliminarUsuario('${usuario.correo}')">
                        Eliminar
                    </button>
                </td>
            </tr>`
            contenedor.innerHTML += fila
        }
    } catch (error) {
        console.error(error)
    }
}

async function eliminarUsuario(correo) {
    const URL = `http://localhost:3000/api/usuarios/${correo}`
    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })
        const data = await response.json()
        console.log(data)
        if (data.success === true) {
            obtenerUsuarios()
        }
    } catch (error) {
        console.error(error)
    }
}

async function crearUsuario() {
    const URL = `http://localhost:3000/api/usuarios/${isEdit === true ? idGlobal : ''}`
    const nombres = document.getElementById('nombres').value
    const apellidos = document.getElementById('apellidos').value
    const correo = document.getElementById('correo').value
    const numeroCuenta = document.getElementById('numeroCuenta').value
    const contraseñaHash = document.getElementById('contraseñaHash').value
    const carreraCodigo = document.getElementById('carreraCodigo').value
    const rol = document.getElementById('rol').value
    const estado = document.getElementById('estado').value

    const body = {
        "nombres": isEdit === true ? nombres : nombres,
        "apellidos": apellidos,
        "correo": correo,
        "numeroCuenta": numeroCuenta,
        "contraseñaHash": contraseñaHash,
        "carreraCodigo": carreraCodigo,
        "rol": rol,
        "asignaturasAprobadasCodigo": [],
        "estado": estado
    }

    console.log(body)

    try {
        const response = await fetch(URL, {
            method: isEdit === true ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            obtenerUsuarios()
            resetForm()
        }
    } catch (error) {
        console.error(error)
    }
}

async function editarUsuario(correo, flag) {
    const URL = `http://localhost:3000/api/usuarios/${correo}`
    idGlobal = correo
    if (flag === 1) {
        isEdit = true
    } else {
        isEdit = false
    }

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const usuario = data.data

        if (data.success === true) {
            document.getElementById('nombres').value = usuario.nombres
            document.getElementById('apellidos').value = usuario.apellidos
            document.getElementById('correo').value = usuario.correo
            document.getElementById('numeroCuenta').value = usuario.numeroCuenta
            document.getElementById('contraseñaHash').value = 'contraseñaHash'
            document.getElementById('carreraCodigo').value = usuario.carreraCodigo
            document.getElementById('rol').value = usuario.rol
            document.getElementById('estado').value = usuario.estado
        }
    } catch (error) {
        console.error(error)
    }
}

function resetForm() {
    idGlobal = null
    isEdit = false

    document.getElementById('nombres').value = ''
    document.getElementById('apellidos').value = ''
    document.getElementById('correo').value = ''
    document.getElementById('numeroCuenta').value = ''
    document.getElementById('contraseñaHash').value = ''
    document.getElementById('carreraCodigo').value = ''
    document.getElementById('rol').value = ''
    document.getElementById('estado').value = ''
}

let idGlobalAsignatura = null
let isEditAsignatura = null

async function obtenerAsignaturas() {
    const URL = 'http://localhost:3000/api/asignaturas/'
    const contenedor = document.getElementById('tablaAsignaturasBody')
    contenedor.innerHTML = ''

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const asignaturas = data.data
        document.getElementById('totalAsignaturas').textContent = asignaturas.length
        document.getElementById('totalAsignaturasActivas').textContent = asignaturas.filter(a => a.estado === 'activo').length
        console.log(data)

        for (let asignatura of asignaturas) {
            const prerrequisitosTexto = Array.isArray(asignatura.prerrequisitosCodigos)
                ? asignatura.prerrequisitosCodigos.join(', ')
                : ''

            const fila = `<tr>
                <td>${asignatura.codigo}</td>
                <td>${asignatura.nombre}</td>
                <td>${asignatura.carreraCodigo}</td>
                <td>${asignatura.creditos}</td>
                <td>${prerrequisitosTexto}</td>
                <td>${asignatura.estado}</td>
                <td>
                    <button
                        type="button"
                        class="btn btn-outline-primary btn-sm"
                        onclick="editarAsignatura('${asignatura.codigo}', ${1})">
                        Editar
                    </button>
                    <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        onclick="eliminarAsignatura('${asignatura.codigo}')">
                        Eliminar
                    </button>
                </td>
            </tr>`
            contenedor.innerHTML += fila
        }
    } catch (error) {
        console.error(error)
    }
}

async function eliminarAsignatura(codigo) {
    const URL = `http://localhost:3000/api/asignaturas/${codigo}`
    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })
        const data = await response.json()
        console.log(data)
        if (data.success === true) {
            obtenerAsignaturas()
        }
    } catch (error) {
        console.error(error)
    }
}

async function crearAsignatura() {
    const URL = `http://localhost:3000/api/asignaturas/${isEditAsignatura === true ? idGlobalAsignatura : ''}`
    const codigo = document.getElementById('asigCodigo').value
    const nombre = document.getElementById('asigNombre').value
    const creditos = document.getElementById('asigCreditos').value
    const descripcion = document.getElementById('asigDescripcion').value
    const prerrequisitosRaw = document.getElementById('asigPrerrequisitos').value
    const carreraCodigo = document.getElementById('asigCarreraCodigo').value
    const estado = document.getElementById('asigEstado').value

    const prerrequisitosCodigos = prerrequisitosRaw.trim() === ''
        ? []
        : prerrequisitosRaw.split(',').map(item => item.trim()).filter(Boolean)

    const body = {
        "codigo": codigo,
        "nombre": nombre,
        "creditos": creditos,
        "descripcion": descripcion,
        "prerrequisitosCodigos": prerrequisitosCodigos,
        "carreraCodigo": carreraCodigo,
        "estado": estado
    }

    console.log(body)

    try {
        const response = await fetch(URL, {
            method: isEditAsignatura === true ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            obtenerAsignaturas()
            resetFormAsignatura()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function editarAsignatura(codigo, flag) {
    const URL = `http://localhost:3000/api/asignaturas/${codigo}`
    idGlobalAsignatura = codigo
    if (flag === 1) {
        isEditAsignatura = true
    } else {
        isEditAsignatura = false
    }

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const asignatura = data.data

        if (data.success === true) {
            document.getElementById('asigCodigo').value = asignatura.codigo
            document.getElementById('asigNombre').value = asignatura.nombre
            document.getElementById('asigCreditos').value = asignatura.creditos
            document.getElementById('asigDescripcion').value = asignatura.descripcion || ''
            document.getElementById('asigPrerrequisitos').value = Array.isArray(asignatura.prerrequisitosCodigos)
                ? asignatura.prerrequisitosCodigos.join(', ')
                : ''
            document.getElementById('asigCarreraCodigo').value = asignatura.carreraCodigo
            document.getElementById('asigEstado').value = asignatura.estado
        }
    } catch (error) {
        console.error(error)
    }
}

function resetFormAsignatura() {
    idGlobalAsignatura = null
    isEditAsignatura = false

    document.getElementById('asigCodigo').value = ''
    document.getElementById('asigNombre').value = ''
    document.getElementById('asigCreditos').value = ''
    document.getElementById('asigDescripcion').value = ''
    document.getElementById('asigPrerrequisitos').value = ''
    document.getElementById('asigCarreraCodigo').value = ''
    document.getElementById('asigEstado').value = 'activo'
}

async function obtenerCarreras() {
    const URL = 'http://localhost:3000/api/carreras/'
    const contenedor = document.getElementById('tablaCarrerasBody')
    contenedor.innerHTML = ''

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const carreras = data.data
        console.log(data)

        for (let carrera of carreras) {
            const fila = `<tr>
                <td>${carrera.codigo}</td>
                <td>${carrera.nombre}</td>
                <td>${carrera.maximoCreditos}</td>
                <td>${carrera.estado}</td>
                <td>
                    <button
                        type="button"
                        class="btn btn-outline-primary btn-sm"
                        onclick="editarCarrera('${carrera.codigo}', ${1})">
                        Editar
                    </button>
                    <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        onclick="eliminarCarrera('${carrera.codigo}')">
                        Eliminar
                    </button>
                </td>
            </tr>`
            contenedor.innerHTML += fila
        }
    } catch (error) {
        console.error(error)
    }
}

function resetFormCarrera() {
    isEditCarrera = false
    idGlobalCarrera = null

    document.getElementById('crearCarreraCodigo').value = ''
    document.getElementById('carreraNombre').value = ''
    document.getElementById('carreraMaximoCreditos').value = ''
    document.getElementById('carreraDescripcion').value = ''
    document.getElementById('carreraEstado').value = 'activo'
}

let isEditCarrera = null
let idGlobalCarrera = null

async function crearCarrera() {
    const URL = `http://localhost:3000/api/carreras/${isEditCarrera === true ? idGlobalCarrera : ''}`
    const codigo = document.getElementById('crearCarreraCodigo').value
    const nombre = document.getElementById('carreraNombre').value
    const creditos = document.getElementById('carreraMaximoCreditos').value
    const descripcion = document.getElementById('carreraDescripcion').value
    const estado = document.getElementById('carreraEstado').value

    const body = {
        "nombre": nombre,
        "codigo": codigo,
        "descripcion": descripcion,
        "maximoCreditos": creditos,
        "estado": estado
    }

    console.log(body)

    try {
        const response = await fetch(URL, {
            method: isEditCarrera === true ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            obtenerCarreras()
            resetFormCarrera()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function eliminarCarrera(codigo) {
    const URL = `http://localhost:3000/api/carreras/${codigo}`
    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })
        const data = await response.json()
        console.log(data)
        if (data.success === true) {
            obtenerCarreras()
        }
    } catch (error) {
        console.error(error)
    }
}

async function editarCarrera(codigo, flag) {
    const URL = `http://localhost:3000/api/carreras/${codigo}`
    idGlobalCarrera = codigo
    if (flag === 1) {
        isEditCarrera = true
    } else {
        isEditCarrera = false
    }

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const carrera = data.data

        if (data.success === true) {
            document.getElementById('crearCarreraCodigo').value = carrera.codigo
            document.getElementById('carreraNombre').value = carrera.nombre
            document.getElementById('carreraMaximoCreditos').value = carrera.maximoCreditos
            document.getElementById('carreraDescripcion').value = carrera.descripcion || ''
            document.getElementById('carreraEstado').value = carrera.estado || 'activo'
        }
    } catch (error) {
        console.error(error)
    }
}

let isEditPeriodo = null
let idGlobalPeriodo = null

function formatoFechaInput(fecha) {
    if (!fecha) return ''
    return String(fecha).slice(0, 10)
}

async function obtenerPeriodos() {
    const URL = 'http://localhost:3000/api/periodos/'
    const contenedor = document.getElementById('tablaPeriodosBody')
    contenedor.innerHTML = ''

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const periodos = data.data || []
        console.log(data)

        for (let periodo of periodos) {
            const identificador = periodo.nombre || periodo._id
            const fila = `<tr>
                <td>${periodo.nombre}</td>
                <td>${formatoFechaInput(periodo.fechaInicio)}</td>
                <td>${formatoFechaInput(periodo.inicioMatricula)} a ${formatoFechaInput(periodo.finMatricula)}</td>
                <td>${formatoFechaInput(periodo.fechaLimiteCancelacion)}</td>
                <td>${periodo.estado}</td>
                <td>
                    <button
                        type="button"
                        class="btn btn-outline-primary btn-sm"
                        onclick="editarPeriodo('${identificador}', ${1})">
                        Editar
                    </button>
                    <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        onclick="eliminarPeriodo('${identificador}')">
                        Eliminar
                    </button>
                </td>
            </tr>`
            contenedor.innerHTML += fila
        }
    } catch (error) {
        console.error(error)
    }
}

function resetFormPeriodo() {
    isEditPeriodo = false
    idGlobalPeriodo = null

    document.getElementById('periodoNombre').value = ''
    document.getElementById('periodoFechaInicio').value = ''
    document.getElementById('periodoInicioMatricula').value = ''
    document.getElementById('periodoFinMatricula').value = ''
    document.getElementById('periodoFechaLimiteCancelacion').value = ''
    document.getElementById('periodoEstado').value = 'abierto'
}

async function crearPeriodo() {
    const URL = `http://localhost:3000/api/periodos/${isEditPeriodo === true ? idGlobalPeriodo : ''}`
    const nombre = document.getElementById('periodoNombre').value
    const fechaInicio = document.getElementById('periodoFechaInicio').value
    const inicioMatricula = document.getElementById('periodoInicioMatricula').value
    const finMatricula = document.getElementById('periodoFinMatricula').value
    const fechaLimiteCancelacion = document.getElementById('periodoFechaLimiteCancelacion').value
    const estado = document.getElementById('periodoEstado').value

    const body = {
        "nombre": nombre,
        "fechaInicio": fechaInicio,
        "inicioMatricula": inicioMatricula,
        "finMatricula": finMatricula,
        "fechaLimiteCancelacion": fechaLimiteCancelacion,
        "estado": estado
    }

    console.log(body)

    try {
        const response = await fetch(URL, {
            method: isEditPeriodo === true ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            obtenerPeriodos()
            resetFormPeriodo()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function editarPeriodo(identificador, flag) {
    const URL = `http://localhost:3000/api/periodos/${identificador}`
    idGlobalPeriodo = identificador
    isEditPeriodo = flag === 1

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const periodo = data.data

        if (data.success === true) {
            document.getElementById('periodoNombre').value = periodo.nombre || ''
            document.getElementById('periodoFechaInicio').value = formatoFechaInput(periodo.fechaInicio)
            document.getElementById('periodoInicioMatricula').value = formatoFechaInput(periodo.inicioMatricula)
            document.getElementById('periodoFinMatricula').value = formatoFechaInput(periodo.finMatricula)
            document.getElementById('periodoFechaLimiteCancelacion').value = formatoFechaInput(periodo.fechaLimiteCancelacion)
            document.getElementById('periodoEstado').value = periodo.estado || 'abierto'
        }
    } catch (error) {
        console.error(error)
    }
}

async function eliminarPeriodo(identificador) {
    const URL = `http://localhost:3000/api/periodos/${identificador}`
    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })
        const data = await response.json()
        console.log(data)
        if (data.success === true) {
            obtenerPeriodos()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

let isEditSeccion = null
let idGlobalSeccion = null

function armarHorario() {
    const checks = document.querySelectorAll('.sec-dia-check:checked')
    const dias = Array.from(checks).map(c => c.value)
    const rangoHora = document.getElementById('secHora').value.trim()
    const [horaInicio, horaFin] = rangoHora.split('-').map(h => h.trim())

    if (dias.length === 0 || !horaInicio || !horaFin) {
        return []
    }

    return dias.map(dia => ({
        dia,
        horaInicio,
        horaFin
    }))
}

function formatearHorario(horario) {
    if (!Array.isArray(horario) || horario.length === 0) {
        return ''
    }

    return horario.map(h => `${h.dia} ${h.horaInicio}-${h.horaFin}`).join(', ')
}

async function obtenerSecciones() {
    const URL = 'http://localhost:3000/api/secciones/'
    const contenedor = document.getElementById('tablaSeccionesBody')
    contenedor.innerHTML = ''

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const secciones = data.data || []
        console.log(data)

        for (let seccion of secciones) {
            const p = encodeURIComponent(seccion.periodoNombre)
            const a = encodeURIComponent(seccion.asignaturaCodigo)
            const c = encodeURIComponent(seccion.codigoSeccion)

            const fila = `<tr>
                <td>${seccion.asignaturaCodigo}</td>
                <td>${seccion.periodoNombre}</td>
                <td>${seccion.codigoSeccion}</td>
                <td>${seccion.nombreDocente}</td>
                <td>${formatearHorario(seccion.horario)}</td>
                <td>${seccion.aula}</td>
                <td>${seccion.cantidadMatriculados ?? 0}/${seccion.cupo}</td>
                <td>${seccion.estado}</td>
                <td>
                    <button
                        type="button"
                        class="btn btn-outline-primary btn-sm"
                        onclick="editarSeccion('${p}', '${a}', '${c}', ${1})">
                        Editar
                    </button>
                    <button
                        type="button"
                        class="btn btn-outline-danger btn-sm"
                        onclick="eliminarSeccion('${p}', '${a}', '${c}')">
                        Eliminar
                    </button>
                </td>
            </tr>`
            contenedor.innerHTML += fila
        }
    } catch (error) {
        console.error(error)
    }
}

function resetFormSeccion() {
    isEditSeccion = false
    idGlobalSeccion = null

    document.getElementById('secAsignaturaCodigo').value = ''
    document.getElementById('secPeriodoNombre').value = ''
    document.getElementById('secCodigoSeccion').value = ''
    document.getElementById('secNombreDocente').value = ''
    document.getElementById('secAula').value = ''
    document.getElementById('secCupo').value = ''
    document.getElementById('secMatriculados').value = '0'
    document.getElementById('secEstado').value = 'activo'
    document.querySelectorAll('.sec-dia-check').forEach(c => {
        c.checked = false
    })
    document.getElementById('secHora').value = ''
}

async function crearSeccion() {
    const rutaEditar = idGlobalSeccion
        ? `${encodeURIComponent(idGlobalSeccion.periodoNombre)}/${encodeURIComponent(idGlobalSeccion.asignaturaCodigo)}/${encodeURIComponent(idGlobalSeccion.codigoSeccion)}`
        : ''
    const URL = `http://localhost:3000/api/secciones/${isEditSeccion === true ? rutaEditar : ''}`

    const asignaturaCodigo = document.getElementById('secAsignaturaCodigo').value
    const periodoNombre = document.getElementById('secPeriodoNombre').value
    const codigoSeccion = document.getElementById('secCodigoSeccion').value
    const nombreDocente = document.getElementById('secNombreDocente').value
    const aula = document.getElementById('secAula').value
    const cupo = Number(document.getElementById('secCupo').value)
    const cantidadMatriculados = Number(document.getElementById('secMatriculados').value) || 0
    const estado = document.getElementById('secEstado').value
    const horario = armarHorario()

    if (horario.length === 0) {
        alert('Selecciona al menos un día y escribe la hora (Ej. 08:00-10:00)')
        return
    }

    const body = {
        "asignaturaCodigo": asignaturaCodigo,
        "periodoNombre": periodoNombre,
        "codigoSeccion": codigoSeccion,
        "nombreDocente": nombreDocente,
        "horario": horario,
        "aula": aula,
        "cupo": cupo,
        "cantidadMatriculados": cantidadMatriculados,
        "estado": estado
    }

    console.log(body)

    try {
        const response = await fetch(URL, {
            method: isEditSeccion === true ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            obtenerSecciones()
            resetFormSeccion()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function editarSeccion(periodoNombre, asignaturaCodigo, codigoSeccion, flag) {
    const URL = `http://localhost:3000/api/secciones/${periodoNombre}/${asignaturaCodigo}/${codigoSeccion}`
    idGlobalSeccion = {
        periodoNombre: decodeURIComponent(periodoNombre),
        asignaturaCodigo: decodeURIComponent(asignaturaCodigo),
        codigoSeccion: decodeURIComponent(codigoSeccion)
    }

    if (flag === 1) {
        isEditSeccion = true
    } else {
        isEditSeccion = false
    }

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const seccion = data.data

        if (data.success === true && seccion) {
            document.getElementById('secAsignaturaCodigo').value = seccion.asignaturaCodigo || ''
            document.getElementById('secPeriodoNombre').value = seccion.periodoNombre || ''
            document.getElementById('secCodigoSeccion').value = seccion.codigoSeccion || ''
            document.getElementById('secNombreDocente').value = seccion.nombreDocente || ''
            document.getElementById('secAula').value = seccion.aula || ''
            document.getElementById('secCupo').value = seccion.cupo ?? ''
            document.getElementById('secMatriculados').value = seccion.cantidadMatriculados ?? 0
            document.getElementById('secEstado').value = seccion.estado || 'activo'

            const horarioArr = Array.isArray(seccion.horario) ? seccion.horario : []
            document.querySelectorAll('.sec-dia-check').forEach(c => {
                c.checked = horarioArr.some(h => h.dia === c.value)
            })
            document.getElementById('secHora').value = horarioArr.length > 0
                ? `${horarioArr[0].horaInicio}-${horarioArr[0].horaFin}`
                : ''
        } else {
            alert(data.message || 'No se pudo obtener la sección')
        }
    } catch (error) {
        console.error(error)
    }
}

async function eliminarSeccion(periodoNombre, asignaturaCodigo, codigoSeccion) {
    const URL = `http://localhost:3000/api/secciones/${periodoNombre}/${asignaturaCodigo}/${codigoSeccion}`

    try {
        const response = await fetch(URL, {
            method: 'DELETE'
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            obtenerSecciones()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

function verGeneral() {
    document.getElementById('panelGeneral').style.display = 'flex'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'none'
    document.getElementById('apartadoPeriodos').style.display = 'none'
    document.getElementById('apartadoSecciones').style.display = 'none'
}

function verUsuarios() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'block'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'none'
    document.getElementById('apartadoPeriodos').style.display = 'none'
    document.getElementById('apartadoSecciones').style.display = 'none'
}

function verAsignaturas() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'block'
    document.getElementById('apartadoCarreras').style.display = 'none'
    document.getElementById('apartadoPeriodos').style.display = 'none'
    document.getElementById('apartadoSecciones').style.display = 'none'
}

function verCarreras() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'block'
    document.getElementById('apartadoPeriodos').style.display = 'none'
    document.getElementById('apartadoSecciones').style.display = 'none'
}

function verPeriodos() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'none'
    document.getElementById('apartadoPeriodos').style.display = 'block'
    document.getElementById('apartadoSecciones').style.display = 'none'
}

function verSecciones() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'none'
    document.getElementById('apartadoPeriodos').style.display = 'none'
    document.getElementById('apartadoSecciones').style.display = 'block'
}