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

function validarSesionDocente() {
    const sesion = obtenerSesion()

    if (!sesion) {
        window.location.href = 'index.html'
        return null
    }

    if (sesion.rol !== 'docente') {
        alert('Acceso exclusivo para docentes')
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
    } else if (usuario.rol === 'docente') {
        window.location.href = 'docente.html'
    } else {
        alert('Acceso no autorizado para este rol')
        cerrarSesion()
    }
}

async function cargarCarrerasRegistroModal() {
    const select = document.getElementById('regCarreraCodigo')
    if (!select) return

    try {
        const res = await fetch('http://localhost:3000/api/carreras/')
        const data = await res.json()
        const carreras = data.data || []

        select.innerHTML = '<option value="">Seleccione una carrera...</option>'
        for (let car of carreras) {
            const option = document.createElement('option')
            option.value = car.codigo
            option.textContent = `${car.codigo} - ${car.nombre}`
            select.appendChild(option)
        }
    } catch (error) {
        console.error(error)
    }
}

async function registrarEstudiante(event) {
    if (event) event.preventDefault()

    const URL = 'http://localhost:3000/api/usuarios/'

    const nombres = document.getElementById('regNombres').value.trim()
    const apellidos = document.getElementById('regApellidos').value.trim()
    const correo = document.getElementById('regCorreo').value.trim().toLowerCase()
    const numeroCuenta = document.getElementById('regNumeroCuenta').value.trim().toUpperCase()
    const contrasena = document.getElementById('regContrasena').value
    const carreraCodigo = document.getElementById('regCarreraCodigo').value.trim().toUpperCase()

    if (!nombres || !apellidos || !correo || !numeroCuenta || !contrasena || !carreraCodigo) {
        alert('todos los campos son obligatorios')
        return
    }

    if (contrasena.length < 8) {
        alert('El password debe ser mayor de 8 caracteres')
        return
    }

    const body = {
        nombres,
        apellidos,
        correo,
        numeroCuenta,
        contraseñaHash: contrasena,
        carreraCodigo,
        rol: 'alumno',
        estado: 'activo'
    }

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
            document.getElementById('formRegistroEstudiante').reset()

            const modalEl = document.getElementById('modalRegistroEstudiante')
            const modalInst = bootstrap.Modal.getOrCreateInstance(modalEl)
            modalInst.hide()

            document.getElementById('numeroCuenta').value = numeroCuenta
            alert('Cuenta creada correctamente. Ya puedes iniciar sesión.')
        } else {
            const errMsg = String(data.error || data.message || '')
            if (errMsg.includes('E11000') && errMsg.includes('numeroCuenta')) {
                alert('Ya existe un usuario con ese número de cuenta')
            } else if (errMsg.includes('E11000') && errMsg.includes('correo')) {
                alert('Ya existe un usuario con ese correo electrónico')
            } else {
                alert(data.error || data.message || 'No se pudo crear el usuario')
            }
        }
    } catch (error) {
        console.error(error)
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const modalReg = document.getElementById('modalRegistroEstudiante')
    if (modalReg) {
        modalReg.addEventListener('show.bs.modal', cargarCarrerasRegistroModal)
    }
})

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
    const prerrequisitosCodigos = obtenerPrerrequisitosSeleccionados()
    const carreraCodigo = document.getElementById('asigCarreraCodigo').value
    const estado = document.getElementById('asigEstado').value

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

async function cargarSelectPrerrequisitos(codigoActual = '') {
    const URL = 'http://localhost:3000/api/asignaturas/'
    const contenedor = document.getElementById('asigPrerrequisitos')

    if (!contenedor) return

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const asignaturas = data.data || []

        contenedor.innerHTML = ''

        for (let asig of asignaturas) {
            const codigo = asig.codigo || asig.asignaturaCodigo || ''
            if (!codigo) continue
            if (codigoActual && codigo.toUpperCase() === codigoActual.toUpperCase()) continue

            const nombre = asig.nombre || asig.nombreAsignatura || ''
            const idCheck = `prerreq_${codigo.replace(/[^a-zA-Z0-9_-]/g, '_')}`

            contenedor.innerHTML += `
                <div class="form-check">
                    <input class="form-check-input asig-prerreq-check" type="checkbox" value="${codigo}" id="${idCheck}">
                    <label class="form-check-label" for="${idCheck}">
                        ${nombre ? `${codigo} - ${nombre}` : codigo}
                    </label>
                </div>
            `
        }

        if (contenedor.innerHTML === '') {
            contenedor.innerHTML = '<small class="text-muted">No hay asignaturas disponibles</small>'
        }
    } catch (error) {
        console.error(error)
    }
}

function obtenerPrerrequisitosSeleccionados() {
    const checks = document.querySelectorAll('.asig-prerreq-check:checked')
    return Array.from(checks).map(c => c.value)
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
            document.getElementById('asigCarreraCodigo').value = asignatura.carreraCodigo
            document.getElementById('asigEstado').value = asignatura.estado

            await cargarSelectPrerrequisitos(asignatura.codigo)
            const seleccionados = Array.isArray(asignatura.prerrequisitosCodigos)
                ? asignatura.prerrequisitosCodigos.map(c => String(c).toUpperCase())
                : []

            document.querySelectorAll('.asig-prerreq-check').forEach(c => {
                c.checked = seleccionados.includes(String(c.value).toUpperCase())
            })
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
    document.getElementById('asigCarreraCodigo').value = ''
    document.getElementById('asigEstado').value = 'activo'

    document.querySelectorAll('.asig-prerreq-check').forEach(c => {
        c.checked = false
    })
}

async function cargarSelectCarrerasAsignatura() {
    const URL = 'http://localhost:3000/api/carreras/'
    const select = document.getElementById('asigCarreraCodigo')

    if (!select) return

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const carreras = data.data || []

        select.innerHTML = '<option value="">Seleccione una carrera...</option>'

        for (let carrera of carreras) {
            if (carrera.estado && String(carrera.estado).toLowerCase() !== 'activo') {
                continue
            }

            const codigo = carrera.codigo || carrera.codigoCarrera || ''
            const nombre = carrera.nombre || carrera.nombreCarrera || ''

            const option = document.createElement('option')
            option.value = codigo
            option.textContent = nombre ? `${codigo} - ${nombre}` : codigo
            select.appendChild(option)
        }
    } catch (error) {
        console.error(error)
    }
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

async function cargarCarrerasSelect() {
    const URL = 'http://localhost:3000/api/carreras/'
    const selectUsuario = document.getElementById('carreraCodigo')
    const selectAsignatura = document.getElementById('asigCarreraCodigo')

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const carreras = data.data || []

        const llenarSelect = (select) => {
            if (!select || select.tagName !== 'SELECT') return
            select.innerHTML = '<option value="">Seleccione una carrera...</option>'

            for (let carrera of carreras) {
                if (carrera.estado && String(carrera.estado).toLowerCase() !== 'activo') {
                    continue
                }
                const codigo = carrera.codigo || carrera.codigoCarrera || ''
                const nombre = carrera.nombre || carrera.nombreCarrera || ''
                const option = document.createElement('option')
                option.value = codigo
                option.textContent = nombre ? `${codigo} - ${nombre}` : codigo
                select.appendChild(option)
            }
        }

        llenarSelect(selectUsuario)
        llenarSelect(selectAsignatura)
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
    if (!contenedor) return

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

            const cupoTotal = Number(seccion.cupo) || 0
            const matriculados = Number(seccion.cantidadMatriculados ?? seccion.matriculados) || 0
            const cuposDisponibles = Math.max(0, cupoTotal - matriculados)

            const fila = `<tr>
                <td>${seccion.asignaturaCodigo}</td>
                <td>${seccion.periodoNombre}</td>
                <td>${seccion.codigoSeccion}</td>
                <td>${seccion.nombreDocente}</td>
                <td>${typeof formatearHorario === 'function' ? formatearHorario(seccion.horario) : ''}</td>
                <td>${seccion.aula}</td>
                <td>${cuposDisponibles}/${cupoTotal}</td>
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

async function cargarSelectAsignaturasSeccion() {
    const URL = 'http://localhost:3000/api/asignaturas/'
    const select = document.getElementById('secAsignaturaCodigo')

    if (!select) return

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const asignaturas = data.data || []

        select.innerHTML = '<option value="">Seleccione una asignatura...</option>'

        for (let asig of asignaturas) {
            if (asig.estado && String(asig.estado).toLowerCase() !== 'activo') {
                continue
            }

            const codigo = asig.codigo || asig.asignaturaCodigo || ''
            const nombre = asig.nombre || asig.nombreAsignatura || ''

            const option = document.createElement('option')
            option.value = codigo
            option.textContent = nombre ? `${codigo} - ${nombre}` : codigo
            select.appendChild(option)
        }
    } catch (error) {
        console.error(error)
    }
}

async function cargarSelectDocentesSeccion() {
    const URL = 'http://localhost:3000/api/usuarios/'
    const select = document.getElementById('secNombreDocente')

    if (!select) return

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const usuarios = data.data || []

        select.innerHTML = '<option value="">Seleccione un docente...</option>'

        for (let usuario of usuarios) {
            if (String(usuario.rol || '').toLowerCase() !== 'docente') {
                continue
            }

            const nombreCompleto = `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim()
            const option = document.createElement('option')
            option.value = nombreCompleto
            option.textContent = usuario.numeroCuenta ? `${nombreCompleto} (${usuario.numeroCuenta})` : nombreCompleto
            select.appendChild(option)
        }
    } catch (error) {
        console.error(error)
    }
}

async function cargarSelectPeriodosSeccion() {
    const URL = 'http://localhost:3000/api/periodos/'
    const select = document.getElementById('secPeriodoNombre')

    if (!select) return

    try {
        const response = await fetch(URL, {
            method: 'GET'
        })

        const data = await response.json()
        const periodos = data.data || []

        select.innerHTML = '<option value="">Seleccione un periodo...</option>'

        for (let periodo of periodos) {
            const nombre = periodo.nombre || periodo.periodoNombre || ''
            const option = document.createElement('option')
            option.value = nombre
            option.textContent = periodo.estado ? `${nombre} (${periodo.estado})` : nombre
            select.appendChild(option)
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

let ofertaAcademicaCache = []

async function obtenerOfertaAcademica() {
    const URL_SECCIONES = 'http://localhost:3000/api/secciones/'
    const URL_ASIGNATURAS = 'http://localhost:3000/api/asignaturas/'
    const contenedor = document.getElementById('tablaOfertaBody')

    if (!contenedor) return

    const sesion = typeof validarSesionAlumno === 'function'
        ? validarSesionAlumno()
        : (typeof obtenerSesion === 'function' ? obtenerSesion() : null)

    if (!sesion) return

    contenedor.innerHTML = ''

    try {
        const [resSec, resAsig] = await Promise.all([
            fetch(URL_SECCIONES, { method: 'GET' }),
            fetch(URL_ASIGNATURAS, { method: 'GET' })
        ])

        const dataSec = await resSec.json()
        const dataAsig = await resAsig.json()

        const secciones = dataSec.data || []
        const asignaturas = dataAsig.data || []

        const mapaAsig = {}
        for (let asig of asignaturas) {
            const cod = String(asig.codigo || '').trim().toUpperCase()
            if (cod) mapaAsig[cod] = asig
        }

        ofertaAcademicaCache = secciones.map(sec => {
            const codigo = String(sec.asignaturaCodigo || '').trim().toUpperCase()
            const infoAsig = mapaAsig[codigo] || {}

            return {
                codigo,
                asignatura: infoAsig.nombre || codigo,
                creditos: infoAsig.creditos ?? sec.creditos ?? '-',
                horario: sec.horario
                    ? (typeof formatearHorario === 'function' ? formatearHorario(sec.horario) : '-')
                    : '-'
            }
        })

        renderizarOfertaAcademica(ofertaAcademicaCache)
    } catch (error) {
        console.error(error)
    }
}

function renderizarOfertaAcademica(lista) {
    const contenedor = document.getElementById('tablaOfertaBody')
    if (!contenedor) return

    contenedor.innerHTML = ''

    if (!lista || lista.length === 0) {
        contenedor.innerHTML = `<tr>
            <td colspan="4" class="text-center text-muted py-4">No hay asignaturas en la oferta académica</td>
        </tr>`
        return
    }

    for (let item of lista) {
        const fila = `<tr>
            <td class="ps-4 fw-semibold">${item.codigo}</td>
            <td>${item.asignatura}</td>
            <td>${item.creditos}</td>
            <td class="pe-4">${item.horario}</td>
        </tr>`
        contenedor.innerHTML += fila
    }
}

function filtrarOfertaAcademica() {
    const input = document.getElementById('buscarOferta') || document.querySelector('input[type="text"], input[type="search"]')
    const q = (input ? input.value : '').trim().toLowerCase()

    if (!q) {
        renderizarOfertaAcademica(ofertaAcademicaCache)
        return
    }

    const filtrada = ofertaAcademicaCache.filter(item =>
        String(item.codigo).toLowerCase().includes(q) ||
        String(item.asignatura).toLowerCase().includes(q) ||
        String(item.creditos).toLowerCase().includes(q) ||
        String(item.horario).toLowerCase().includes(q)
    )

    renderizarOfertaAcademica(filtrada)
}

function limpiarFiltroOferta() {
    const input = document.getElementById('buscarOferta') || document.querySelector('input[type="text"], input[type="search"]')
    if (input) input.value = ''
    renderizarOfertaAcademica(ofertaAcademicaCache)
}

let seccionesMatriculaCache = []
let matriculaAlumnoActual = null

function obtenerCuentaActual() {
    const sesion = typeof obtenerSesion === 'function' ? obtenerSesion() : null
    return String(sesion?.numeroCuenta || sesion?.cuenta || '').trim().toUpperCase()
}

function renderizarSeccionesMatricular(lista) {
    const contenedor = document.getElementById('tablaSeccionesMatricularBody')
    if (!contenedor) return

    contenedor.innerHTML = ''

    if (lista.length === 0) {
        contenedor.innerHTML = `<tr>
            <td colspan="10" class="text-center text-muted py-4">No hay secciones disponibles para matricular</td>
        </tr>`
        return
    }

    const matriculadasCodigos = (matriculaAlumnoActual?.asignaturas || []).map(a =>
        String(a.asignaturaCodigo || '').trim().toUpperCase()
    )

    for (let sec of lista) {
        const cupoTotal = Number(sec.cupo) || 0
        const matriculados = Number(sec.cantidadMatriculados) || 0
        const disponibles = Math.max(0, cupoTotal - matriculados)
        const codAsig = String(sec.asignaturaCodigo || '').trim().toUpperCase()
        const yaInscrita = matriculadasCodigos.includes(codAsig)
        const creditos = Number(sec.creditos) || 0
        const prerreq = Array.isArray(sec.prerrequisitosCodigos) ? sec.prerrequisitosCodigos : []

        const prerreqHtml = prerreq.length > 0
            ? prerreq.map(p => `<span class="badge bg-info-subtle text-info-emphasis me-1 mb-1">${p}</span>`).join('')
            : '<span class="text-muted small">Ninguno</span>'

        const fila = `<tr>
            <td class="fw-semibold">${sec.asignaturaCodigo}${sec.nombreAsignatura ? ` - ${sec.nombreAsignatura}` : ''}</td>
            <td class="text-nowrap">${sec.periodoNombre}</td>
            <td>${sec.codigoSeccion}</td>
            <td>${sec.nombreDocente}</td>
            <td class="small">${typeof formatearHorario === 'function' ? formatearHorario(sec.horario) : ''}</td>
            <td class="text-nowrap">${sec.aula}</td>
            <td class="text-nowrap">${disponibles} / ${cupoTotal}</td>
            <td class="text-nowrap">${creditos}</td>
            <td>${prerreqHtml}</td>
            <td class="text-nowrap">
                <button
                    type="button"
                    class="btn ${yaInscrita ? 'btn-secondary' : 'btn-primary'} btn-sm"
                    ${yaInscrita ? 'disabled' : ''}
                    onclick="matricularAsignatura('${encodeURIComponent(sec.asignaturaCodigo)}', '${encodeURIComponent(sec.codigoSeccion)}', '${encodeURIComponent(sec.periodoNombre)}', ${creditos})">
                    ${yaInscrita ? 'Matriculada' : 'Matricular'}
                </button>
            </td>
        </tr>`
        contenedor.innerHTML += fila
    }
}

async function matricularAsignatura(asignaturaCodigoEnc, codigoSeccionEnc, periodoNombreEnc, creditos) {
    const numeroCuenta = obtenerCuentaActual()
    if (!numeroCuenta) return

    const asignaturaCodigo = decodeURIComponent(asignaturaCodigoEnc).toUpperCase()
    const codigoSeccion = decodeURIComponent(codigoSeccionEnc).toUpperCase()
    const periodoNombre = decodeURIComponent(periodoNombreEnc).toUpperCase()

    const asignaturasBase = matriculaAlumnoActual && matriculaAlumnoActual.periodoNombre === periodoNombre
        ? [...(matriculaAlumnoActual.asignaturas || [])]
        : []

    if (asignaturasBase.some(a => String(a.asignaturaCodigo || '').toUpperCase() === asignaturaCodigo)) {
        alert('Ya tienes matriculada esta asignatura')
        return
    }

    asignaturasBase.push({
        asignaturaCodigo,
        codigoSeccion,
        creditos: Number(creditos) || 1,
        estado: 'activa'
    })

    const totalCreditos = asignaturasBase.reduce((acc, item) => acc + (Number(item.creditos) || 0), 0)
    const MAX_CREDITOS = 25

    if (totalCreditos > MAX_CREDITOS) {
        alert(`No puedes matricular esta asignatura porque excede el límite máximo de ${MAX_CREDITOS} créditos (total: ${totalCreditos}).`)
        return
    }

    const esActualizacion = Boolean(matriculaAlumnoActual && matriculaAlumnoActual.periodoNombre === periodoNombre)
    const codigoMatricula = esActualizacion
        ? matriculaAlumnoActual.codigoMatricula
        : `MAT-${periodoNombre}-${numeroCuenta}`

    const URL = `http://localhost:3000/api/matriculas/${esActualizacion ? encodeURIComponent(codigoMatricula) : ''}`

    const body = {
        codigoMatricula,
        numeroCuenta,
        periodoNombre,
        estado: 'confirmada',
        totalCreditos,
        asignaturas: asignaturasBase
    }

    try {
        const response = await fetch(URL, {
            method: esActualizacion ? 'PUT' : 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            await actualizarCupoSeccion(asignaturaCodigo, periodoNombre, codigoSeccion, 1)
            await cargarMatriculaYSecciones()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function retirarAsignaturaMatricula(asignaturaCodigoEnc) {
    if (!matriculaAlumnoActual) return

    const asignaturaCodigo = decodeURIComponent(asignaturaCodigoEnc).toUpperCase()
    const seccionRetirada = (matriculaAlumnoActual.asignaturas || []).find(
        a => String(a.asignaturaCodigo || '').toUpperCase() === asignaturaCodigo
    )

    const asignaturasFiltradas = (matriculaAlumnoActual.asignaturas || []).filter(
        a => String(a.asignaturaCodigo || '').toUpperCase() !== asignaturaCodigo
    )
    const totalCreditos = asignaturasFiltradas.reduce((acc, item) => acc + (Number(item.creditos) || 0), 0)

    const URL = `http://localhost:3000/api/matriculas/${encodeURIComponent(matriculaAlumnoActual.codigoMatricula)}`

    const body = {
        ...matriculaAlumnoActual,
        totalCreditos,
        asignaturas: asignaturasFiltradas
    }

    try {
        const response = await fetch(URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        })

        const data = await response.json()
        console.log(data)

        if (data.success === true) {
            if (seccionRetirada && typeof actualizarCupoSeccion === 'function') {
                await actualizarCupoSeccion(
                    asignaturaCodigo,
                    matriculaAlumnoActual.periodoNombre,
                    seccionRetirada.codigoSeccion,
                    -1
                )
            }
            await cargarMatriculaYSecciones()
        } else {
            alert(data.message)
        }
    } catch (error) {
        console.error(error)
    }
}

async function obtenerSeccionesMatricular() {
    const URL_SECCIONES = 'http://localhost:3000/api/secciones/'
    const URL_ASIGNATURAS = 'http://localhost:3000/api/asignaturas/'

    try {
        const [resSec, resAsig] = await Promise.all([
            fetch(URL_SECCIONES, { method: 'GET' }),
            fetch(URL_ASIGNATURAS, { method: 'GET' })
        ])

        const dataSec = await resSec.json()
        const dataAsig = await resAsig.json()

        const secciones = dataSec.data || []
        const asignaturas = dataAsig.data || []

        const mapaCreditos = {}
        const mapaNombres = {}
        const mapaPrerreq = {}

        for (let asig of asignaturas) {
            const cod = String(asig.codigo || '').trim().toUpperCase()
            if (cod) {
                mapaCreditos[cod] = Number(asig.creditos) || 0
                mapaNombres[cod] = asig.nombre || ''
                mapaPrerreq[cod] = Array.isArray(asig.prerrequisitosCodigos)
                    ? asig.prerrequisitosCodigos.map(p => String(p).trim().toUpperCase()).filter(Boolean)
                    : []
            }
        }

        seccionesMatriculaCache = secciones.map(sec => {
            const cod = String(sec.asignaturaCodigo || '').trim().toUpperCase()
            return {
                ...sec,
                nombreAsignatura: sec.nombreAsignatura || mapaNombres[cod] || '',
                creditos: sec.creditos ?? mapaCreditos[cod] ?? 0,
                prerrequisitosCodigos: mapaPrerreq[cod] || []
            }
        })

        renderizarSeccionesMatricular(seccionesMatriculaCache)
    } catch (error) {
        console.error(error)
    }
}

async function cargarMatriculaYSecciones() {
    const URL = 'http://localhost:3000/api/matriculas/'
    const contenedor = document.getElementById('tablaMatriculaAlumnoBody')
    const badge = document.getElementById('matriculaEstadoBadge')
    const codigoEl = document.getElementById('matriculaCodigo')
    const periodoEl = document.getElementById('matriculaPeriodo')
    const creditosEl = document.getElementById('matriculaCreditos')

    const cuentaAlumno = obtenerCuentaActual()
    if (!cuentaAlumno) return

    try {
        const response = await fetch(URL, { method: 'GET' })
        const data = await response.json()
        const matriculas = data.data || []

        const delAlumno = matriculas.filter(
            m => String(m.numeroCuenta || '').trim().toUpperCase() === cuentaAlumno
        )

        matriculaAlumnoActual = delAlumno.length > 0 ? delAlumno[delAlumno.length - 1] : null

        if (contenedor) {
            contenedor.innerHTML = ''

            if (!matriculaAlumnoActual || (matriculaAlumnoActual.asignaturas || []).length === 0) {
                if (badge) {
                    badge.textContent = matriculaAlumnoActual ? matriculaAlumnoActual.estado : 'Sin matrícula'
                    badge.className = matriculaAlumnoActual ? 'badge bg-success' : 'badge bg-secondary'
                }
                if (codigoEl) codigoEl.textContent = matriculaAlumnoActual?.codigoMatricula || '-'
                if (periodoEl) periodoEl.textContent = matriculaAlumnoActual?.periodoNombre || '-'
                if (creditosEl) creditosEl.textContent = matriculaAlumnoActual?.totalCreditos ?? 0

                contenedor.innerHTML = `<tr>
                    <td colspan="5" class="text-center text-muted">Sin asignaturas matriculadas</td>
                </tr>`
            } else {
                if (badge) {
                    badge.textContent = matriculaAlumnoActual.estado || 'confirmada'
                    badge.className = 'badge bg-success'
                }
                if (codigoEl) codigoEl.textContent = matriculaAlumnoActual.codigoMatricula
                if (periodoEl) periodoEl.textContent = matriculaAlumnoActual.periodoNombre
                if (creditosEl) creditosEl.textContent = matriculaAlumnoActual.totalCreditos ?? 0

                for (let asig of matriculaAlumnoActual.asignaturas) {
                    const fila = `<tr>
                        <td class="fw-semibold">${asig.asignaturaCodigo}</td>
                        <td>${asig.codigoSeccion}</td>
                        <td>${asig.creditos}</td>
                        <td>${asig.estado || 'activa'}</td>
                        <td>
                            <button
                                type="button"
                                class="btn btn-outline-danger btn-sm"
                                onclick="retirarAsignaturaMatricula('${encodeURIComponent(asig.asignaturaCodigo)}')">
                                Retirar
                            </button>
                        </td>
                    </tr>`
                    contenedor.innerHTML += fila
                }
            }
        }

        await obtenerSeccionesMatricular()
    } catch (error) {
        console.error(error)
    }
}

async function actualizarCupoSeccion(asignaturaCodigo, periodoNombre, codigoSeccion, delta) {
    const URL_SECCIONES = 'http://localhost:3000/api/secciones/'

    try {
        const codAsig = String(asignaturaCodigo || '').trim().toUpperCase()
        const periodo = String(periodoNombre || '').trim()
        const codSec = String(codigoSeccion || '').trim()

        if (!codAsig || !periodo || !codSec) return

        const endpoint = `${URL_SECCIONES}${encodeURIComponent(periodo)}/${encodeURIComponent(codAsig)}/${encodeURIComponent(codSec)}`

        const resGet = await fetch(endpoint, { method: 'GET' })
        const dataGet = await resGet.json()
        const seccion = dataGet.data

        if (!seccion) return

        const cupoMax = Number(seccion.cupo) || 0
        const actual = Number(seccion.cantidadMatriculados) || 0
        const nuevoValor = Math.max(0, Math.min(cupoMax, actual + Number(delta || 0)))

        const bodySeccion = {
            asignaturaCodigo: seccion.asignaturaCodigo,
            periodoNombre: seccion.periodoNombre,
            codigoSeccion: seccion.codigoSeccion,
            nombreDocente: seccion.nombreDocente,
            aula: seccion.aula,
            cupo: cupoMax,
            cantidadMatriculados: nuevoValor,
            estado: seccion.estado,
            horario: seccion.horario
        }

        const resPut = await fetch(endpoint, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(bodySeccion)
        })

        const dataPut = await resPut.json()
        console.log(dataPut)
    } catch (error) {
        console.error(error)
    }
}

async function cargarDatosUsuarioForma03(sesion = null, matricula = null) {
    const cuenta = (
        String(sesion?.numeroCuenta || sesion?.cuenta || '').trim().toUpperCase() ||
        String(matricula?.numeroCuenta || '').trim().toUpperCase() ||
        (typeof obtenerCuentaActual === 'function' ? String(obtenerCuentaActual() || '').trim().toUpperCase() : '')
    )

    let usuario = sesion && typeof sesion === 'object' ? { ...sesion } : {}

    try {
        if (cuenta || usuario.correo) {
            const res = await fetch('http://localhost:3000/api/usuarios/', { method: 'GET' })
            const data = await res.json()
            const listaUsuarios = Array.isArray(data.data) ? data.data : []

            const encontrado = listaUsuarios.find(u => {
                const matchCuenta = cuenta && String(u.numeroCuenta || '').trim().toUpperCase() === cuenta
                const matchCorreo = usuario.correo &&
                    String(u.correo || '').trim().toLowerCase() === String(usuario.correo).trim().toLowerCase()
                return matchCuenta || matchCorreo
            })

            if (encontrado) {
                usuario = { ...usuario, ...encontrado }
            }
        }
    } catch (error) {
        console.error('Error al cargar datos del usuario en Forma 03:', error)
    }

    const nombreCompleto = usuario.nombreCompleto
        || usuario.nombre
        || [usuario.nombres, usuario.apellidos].filter(Boolean).join(' ').trim()
        || 'No disponible'

    const setTexto = (id, valor) => {
        const el = document.getElementById(id)
        if (el) el.textContent = valor || 'No disponible'
    }

    setTexto('f03NombreUsuario', nombreCompleto)
    setTexto('f03NumeroCuenta', usuario.numeroCuenta || cuenta || 'No disponible')
    setTexto('f03CarreraCodigo', usuario.carreraCodigo || usuario.carrera || usuario.codigoCarrera || 'No disponible')
    setTexto('f03CorreoUsuario', usuario.correo || usuario.email || 'No disponible')

    const estadoRol = [usuario.rol, usuario.estado].filter(Boolean).join(' · ') || 'Estudiante'
    setTexto('f03EstadoRol', estadoRol)

    const fechaRaw = matricula?.fechaMatricula || matricula?.createdAt
    const fechaTexto = fechaRaw
        ? new Date(fechaRaw).toLocaleDateString('es-HN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
        : 'Sin fecha registrada'
    setTexto('f03FechaMatricula', fechaTexto)
}

async function cargarForma03() {
    const URL_MATRICULAS = 'http://localhost:3000/api/matriculas/'
    const URL_SECCIONES = 'http://localhost:3000/api/secciones/'
    const URL_ASIGNATURAS = 'http://localhost:3000/api/asignaturas/'

    const tbody = document.querySelector('#tablaForma03 tbody')
    const datosEl = document.getElementById('datosForma03')
    const totalCreditosEl = document.getElementById('totalCreditosForma03')

    if (!tbody) return

    const sesion = typeof validarSesionAlumno === 'function'
        ? validarSesionAlumno()
        : (typeof obtenerSesion === 'function' ? obtenerSesion() : null)

    if (!sesion) return

    const cuentaAlumno = String(sesion.numeroCuenta || sesion.cuenta || '').trim().toUpperCase()
    tbody.innerHTML = ''
    if (totalCreditosEl) totalCreditosEl.textContent = '0'

    try {
        const [resMat, resSec, resAsig] = await Promise.all([
            fetch(URL_MATRICULAS, { method: 'GET' }),
            fetch(URL_SECCIONES, { method: 'GET' }),
            fetch(URL_ASIGNATURAS, { method: 'GET' })
        ])

        const dataMat = await resMat.json()
        const dataSec = await resSec.json()
        const dataAsig = await resAsig.json()

        const matriculas = dataMat.data || []
        const secciones = dataSec.data || []
        const asignaturasCatalogo = dataAsig.data || []

        const delAlumno = matriculas.filter(
            m => String(m.numeroCuenta || '').trim().toUpperCase() === cuentaAlumno
        )
        const matricula = delAlumno.length > 0 ? delAlumno[delAlumno.length - 1] : null

        await cargarDatosUsuarioForma03(sesion, matricula)

        if (!matricula || !(matricula.asignaturas || []).length) {
            if (datosEl) {
                datosEl.textContent = `Alumno: ${sesion.nombres || ''} ${sesion.apellidos || ''} (${cuentaAlumno}) — Sin matrícula registrada`
            }
            tbody.innerHTML = `<tr>
                <td colspan="7" class="text-center text-muted py-4">No tienes clases matriculadas en este momento</td>
            </tr>`
            return
        }

        if (datosEl) {
            datosEl.textContent = `Matrícula: ${matricula.codigoMatricula} | Periodo: ${matricula.periodoNombre} | Estado: ${matricula.estado || 'confirmada'}`
        }

        const mapaAsig = {}
        for (let asig of asignaturasCatalogo) {
            const cod = String(asig.codigo || '').trim().toUpperCase()
            if (cod) mapaAsig[cod] = asig
        }

        const mapaSec = {}
        for (let sec of secciones) {
            const key = `${String(sec.asignaturaCodigo || '').trim().toUpperCase()}|${String(sec.periodoNombre || '').trim().toUpperCase()}|${String(sec.codigoSeccion || '').trim().toUpperCase()}`
            mapaSec[key] = sec
        }

        const periodo = String(matricula.periodoNombre || '').trim().toUpperCase()
        let sumaCreditos = 0

        for (let item of matricula.asignaturas) {
            const codAsig = String(item.asignaturaCodigo || '').trim().toUpperCase()
            const codSec = String(item.codigoSeccion || '').trim().toUpperCase()
            const cred = Number(item.creditos) || 0
            sumaCreditos += cred

            const infoAsig = mapaAsig[codAsig] || {}
            const infoSec = mapaSec[`${codAsig}|${periodo}|${codSec}`] || {}

            const horarioTxt = infoSec.horario
                ? (typeof formatearHorario === 'function' ? formatearHorario(infoSec.horario) : '-')
                : '-'

            const fila = `<tr>
                <td class="ps-4 fw-semibold">${codAsig}</td>
                <td>${infoAsig.nombre || '-'}</td>
                <td>${codSec}</td>
                <td>${horarioTxt}</td>
                <td>${infoSec.aula || '-'}</td>
                <td>${cred}</td>
                <td class="pe-4">${item.estado || 'activa'}</td>
            </tr>`
            tbody.innerHTML += fila
        }

        if (totalCreditosEl) {
            totalCreditosEl.textContent = matricula.totalCreditos ?? sumaCreditos
        }
    } catch (error) {
        console.error(error)
    }
}

async function retirarClaseForma03(asignaturaCodigoEnc) {
    if (typeof retirarAsignaturaMatricula === 'function') {
        await retirarAsignaturaMatricula(asignaturaCodigoEnc)
        await cargarForma03()
    }
}

async function cargarKpisPanelAlumno() {
    const URL_MATRICULAS = 'http://localhost:3000/api/matriculas/'
    const URL_PERIODOS = 'http://localhost:3000/api/periodos/'

    const periodoEl = document.getElementById('kpiPeriodo') || document.getElementById('periodoAcademico')
    const estadoEl = document.getElementById('kpiEstadoMatricula') || document.getElementById('estadoMatricula')
    const creditosEl = document.getElementById('kpiCreditos') || document.getElementById('creditosMatriculados')
    const clasesEl = document.getElementById('kpiClases') || document.getElementById('clasesMatriculadas')

    const sesion = typeof validarSesionAlumno === 'function'
        ? validarSesionAlumno()
        : (typeof obtenerSesion === 'function' ? obtenerSesion() : null)

    if (!sesion) return

    const cuentaAlumno = String(sesion.numeroCuenta || sesion.cuenta || '').trim().toUpperCase()

    try {
        const [resMat, resPer] = await Promise.all([
            fetch(URL_MATRICULAS, { method: 'GET' }),
            fetch(URL_PERIODOS, { method: 'GET' })
        ])

        const dataMat = await resMat.json()
        const dataPer = await resPer.json()

        const matriculas = dataMat.data || []
        const periodos = dataPer.data || []

        const delAlumno = matriculas.filter(
            m => String(m.numeroCuenta || '').trim().toUpperCase() === cuentaAlumno
        )
        const matricula = delAlumno.length > 0 ? delAlumno[delAlumno.length - 1] : null

        const periodoAbierto = periodos.find(p => String(p.estado || '').toLowerCase() === 'abierto')
        const periodoTexto = matricula?.periodoNombre || periodoAbierto?.nombre || '-'

        const asignaturas = matricula?.asignaturas || []
        const totalCreditos = matricula?.totalCreditos ?? asignaturas.reduce(
            (acc, item) => acc + (Number(item.creditos) || 0),
            0
        )
        const totalClases = asignaturas.length
        const estadoTexto = matricula
            ? (matricula.estado || 'confirmada')
            : (totalClases > 0 ? 'confirmada' : 'Sin matrícula')

        if (periodoEl) periodoEl.textContent = periodoTexto
        if (estadoEl) estadoEl.textContent = estadoTexto
        if (creditosEl) creditosEl.textContent = totalCreditos
        if (clasesEl) clasesEl.textContent = totalClases
    } catch (error) {
        console.error(error)
    }
}

async function cargarDatosUsuarioForma03(matricula = null) {
    const sesion = typeof obtenerSesion === 'function' ? obtenerSesion() : null
    const cuenta = (
        (typeof obtenerCuentaActual === 'function' ? obtenerCuentaActual() : '') ||
        matricula?.numeroCuenta ||
        ''
    ).trim().toUpperCase()

    let usuario = sesion && typeof sesion === 'object' ? { ...sesion } : {}

    try {
        if (cuenta || usuario.correo) {
            const res = await fetch('http://localhost:3000/api/usuarios/', { method: 'GET' })
            const data = await res.json()
            const listaUsuarios = Array.isArray(data.data) ? data.data : []

            const encontrado = listaUsuarios.find(u => {
                const matchCuenta = cuenta && String(u.numeroCuenta || '').trim().toUpperCase() === cuenta
                const matchCorreo = usuario.correo &&
                    String(u.correo || '').trim().toLowerCase() === String(usuario.correo).trim().toLowerCase()
                return matchCuenta || matchCorreo
            })

            if (encontrado) {
                usuario = { ...usuario, ...encontrado }
            }
        }
    } catch (error) {
        console.error('Error al obtener datos del usuario para Forma 03:', error)
    }

    const nombreCompleto = usuario.nombreCompleto
        || usuario.nombre
        || [usuario.nombres, usuario.apellidos].filter(Boolean).join(' ')
        || 'No disponible'

    const setTexto = (id, valor) => {
        const el = document.getElementById(id)
        if (el) el.textContent = valor || 'No disponible'
    }

    setTexto('f03NombreUsuario', nombreCompleto)
    setTexto('f03NumeroCuenta', usuario.numeroCuenta || cuenta || 'No disponible')
    setTexto('f03CarreraCodigo', usuario.carreraCodigo || usuario.carrera || 'No disponible')
    setTexto('f03CorreoUsuario', usuario.correo || 'No disponible')

    const estadoRol = [usuario.rol, usuario.estado].filter(Boolean).join(' · ') || 'Estudiante'
    setTexto('f03EstadoRol', estadoRol)

    const fechaRaw = matricula?.fechaMatricula || matricula?.createdAt
    const fechaTexto = fechaRaw
        ? new Date(fechaRaw).toLocaleDateString('es-HN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        })
        : 'Actual'
    setTexto('f03FechaMatricula', fechaTexto)
}

// APARTADO PARA EL DOCENTE Y SUS FUNCIONES

let registrosAlumnosDocente = []

function normalizarTextoDocente(valor) {
    return String(valor || '').trim().toLowerCase()
}

async function cargarPanelDocente() {
    const sesion = validarSesionDocente(); if (!sesion) 
        return

    if (!sesion || normalizarTextoDocente(sesion.rol) !== 'docente') {
        window.location.href = 'index.html'
        return
    }

    const nombreCompleto = `${sesion.nombres || ''} ${sesion.apellidos || ''}`.trim()
    const headerEl = document.getElementById('nombreDocenteHeader')
    const bienvenidaEl = document.getElementById('bienvenidaDocente')
    const detalleEl = document.getElementById('detalleDocente')

    if (headerEl) headerEl.textContent = `${nombreCompleto} (${sesion.rol})`
    if (bienvenidaEl) bienvenidaEl.textContent = `Bienvenido, ${nombreCompleto || 'Docente'}`
    if (detalleEl) {
        detalleEl.textContent = sesion.correo
            ? `Correo: ${sesion.correo} · Carrera: ${sesion.carreraCodigo || 'General'}`
            : 'Consulta tus secciones asignadas y los estudiantes matriculados'
    }

    const URL_SECCIONES = 'http://localhost:3000/api/secciones/'
    const URL_MATRICULAS = 'http://localhost:3000/api/matriculas/'
    const URL_ASIGNATURAS = 'http://localhost:3000/api/asignaturas/'
    const URL_USUARIOS = 'http://localhost:3000/api/usuarios/'

    try {
        const [resSec, resMat, resAsig, resUsr] = await Promise.all([
            fetch(URL_SECCIONES, { method: 'GET' }),
            fetch(URL_MATRICULAS, { method: 'GET' }),
            fetch(URL_ASIGNATURAS, { method: 'GET' }),
            fetch(URL_USUARIOS, { method: 'GET' })
        ])

        const dataSec = await resSec.json()
        const dataMat = await resMat.json()
        const dataAsig = await resAsig.json()
        const dataUsr = await resUsr.json()

        const todasSecciones = dataSec.data || []
        const matriculas = dataMat.data || []
        const asignaturas = dataAsig.data || []
        const usuarios = dataUsr.data || []

        const nombreDocenteNorm = normalizarTextoDocente(nombreCompleto)
        const correoDocenteNorm = normalizarTextoDocente(sesion.correo)

        const seccionesDocente = todasSecciones.filter(sec => {
            const docSec = normalizarTextoDocente(sec.nombreDocente || sec.docente)
            if (!docSec) return false
            return (
                (nombreDocenteNorm && (docSec === nombreDocenteNorm || docSec.includes(nombreDocenteNorm))) ||
                (correoDocenteNorm && docSec === correoDocenteNorm)
            )
        })

        const mapaAsig = {}
        for (let asig of asignaturas) {
            const cod = String(asig.codigo || '').trim().toUpperCase()
            if (cod) mapaAsig[cod] = asig.nombre || ''
        }

        const mapaUsuarios = {}
        for (let usr of usuarios) {
            const cuenta = String(usr.numeroCuenta || usr.cuenta || '').trim().toUpperCase()
            if (cuenta) {
                mapaUsuarios[cuenta] = `${usr.nombres || ''} ${usr.apellidos || ''}`.trim() || cuenta
            }
        }

        renderizarSeccionesDocente(seccionesDocente, mapaAsig)
        poblarFiltroSeccionesDocente(seccionesDocente, mapaAsig)

        const clavesSeccionesDocente = new Set(
            seccionesDocente.map(sec =>
                `${String(sec.asignaturaCodigo || '').trim().toUpperCase()}|${String(sec.periodoNombre || '').trim().toUpperCase()}|${String(sec.codigoSeccion || '').trim().toUpperCase()}`
            )
        )

        registrosAlumnosDocente = []

        for (let mat of matriculas) {
            const cuenta = String(mat.numeroCuenta || '').trim().toUpperCase()
            const periodo = String(mat.periodoNombre || '').trim().toUpperCase()
            const nombreAlumno = mapaUsuarios[cuenta] || mat.nombreAlumno || cuenta

            for (let item of (mat.asignaturas || [])) {
                const codAsig = String(item.asignaturaCodigo || '').trim().toUpperCase()
                const codSec = String(item.codigoSeccion || '').trim().toUpperCase()
                const clave = `${codAsig}|${periodo}|${codSec}`

                if (clavesSeccionesDocente.has(clave)) {
                    registrosAlumnosDocente.push({
                        cuenta,
                        nombreAlumno,
                        asignaturaCodigo: codAsig,
                        nombreAsignatura: mapaAsig[codAsig] || '',
                        periodoNombre: periodo,
                        codigoSeccion: codSec,
                        estado: item.estado || mat.estado || 'activa',
                        claveSeccion: clave
                    })
                }
            }
        }

        const kpiSec = document.getElementById('kpiSeccionesDocente')
        const kpiAlu = document.getElementById('kpiAlumnosDocente')
        const kpiPer = document.getElementById('kpiPeriodoDocente')

        if (kpiSec) kpiSec.textContent = seccionesDocente.length
        if (kpiAlu) kpiAlu.textContent = registrosAlumnosDocente.length
        if (kpiPer) {
            kpiPer.textContent = seccionesDocente[0]?.periodoNombre || registrosAlumnosDocente[0]?.periodoNombre || '-'
        }

        renderizarAlumnosDocente(registrosAlumnosDocente)

        const filtroEl = document.getElementById('filtroSeccionDocente')
        if (filtroEl) {
            filtroEl.onchange = () => {
                const seleccionada = filtroEl.value
                if (!seleccionada) {
                    renderizarAlumnosDocente(registrosAlumnosDocente)
                } else {
                    renderizarAlumnosDocente(
                        registrosAlumnosDocente.filter(r => r.claveSeccion === seleccionada)
                    )
                }
            }
        }
    } catch (error) {
        console.error(error)
    }
}

function renderizarSeccionesDocente(secciones, mapaAsig = {}) {
    const tbody = document.getElementById('tablaSeccionesDocenteBody')
    if (!tbody) return

    tbody.innerHTML = ''

    if (!secciones || secciones.length === 0) {
        tbody.innerHTML = `<tr>
            <td colspan="6" class="text-center text-muted py-4">No tienes secciones asignadas actualmente</td>
        </tr>`
        return
    }

    for (let sec of secciones) {
        const codAsig = String(sec.asignaturaCodigo || '').trim().toUpperCase()
        const nombreAsig = mapaAsig[codAsig] ? ` - ${mapaAsig[codAsig]}` : ''
        const horarioTxt = sec.horario
            ? (typeof formatearHorario === 'function' ? formatearHorario(sec.horario) : '-')
            : '-'
        const matriculados = Number(sec.cantidadMatriculados) || 0
        const cupo = Number(sec.cupo) || 0

        const fila = `<tr>
            <td class="ps-4 fw-semibold">${codAsig}${nombreAsig}</td>
            <td>${sec.periodoNombre}</td>
            <td>${sec.codigoSeccion}</td>
            <td>${horarioTxt}</td>
            <td>${sec.aula || '-'}</td>
            <td class="pe-4">${matriculados} / ${cupo}</td>
        </tr>`
        tbody.innerHTML += fila
    }
}

function poblarFiltroSeccionesDocente(secciones, mapaAsig = {}) {
    const select = document.getElementById('filtroSeccionDocente')
    if (!select) return

    select.innerHTML = '<option value="">Todas mis secciones</option>'

    for (let sec of secciones) {
        const codAsig = String(sec.asignaturaCodigo || '').trim().toUpperCase()
        const periodo = String(sec.periodoNombre || '').trim().toUpperCase()
        const codSec = String(sec.codigoSeccion || '').trim().toUpperCase()
        const clave = `${codAsig}|${periodo}|${codSec}`

        const option = document.createElement('option')
        option.value = clave
        option.textContent = `${codAsig} · Sec ${codSec} (${periodo})`
        select.appendChild(option)
    }
}

function renderizarAlumnosDocente(lista) {
    const tbody = document.getElementById('tablaAlumnosDocenteBody')
    if (!tbody) return

    tbody.innerHTML = ''

    if (!lista || lista.length === 0) {
        tbody.innerHTML = `<tr>
            <td colspan="6" class="text-center text-muted py-4">No hay alumnos matriculados en las secciones seleccionadas</td>
        </tr>`
        return
    }

    for (let al of lista) {
        const fila = `<tr>
            <td class="ps-4 fw-semibold">${al.cuenta}</td>
            <td>${al.nombreAlumno}</td>
            <td>${al.asignaturaCodigo}${al.nombreAsignatura ? ` - ${al.nombreAsignatura}` : ''}</td>
            <td>${al.periodoNombre}</td>
            <td><span class="badge bg-primary-subtle text-primary-emphasis">${al.codigoSeccion}</span></td>
            <td class="pe-4">${al.estado}</td>
        </tr>`
        tbody.innerHTML += fila
    }
}