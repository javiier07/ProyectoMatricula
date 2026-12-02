let idGlobal = null
let isEdit = null

function guardarSesion(usuario) {
    localStorage.setItem('alumnoActivo', JSON.stringify(usuario))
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

function verGeneral() {
    document.getElementById('panelGeneral').style.display = 'flex'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'none'
}

function verUsuarios() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'block'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'none'
}

function verAsignaturas() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'block'
    document.getElementById('apartadoCarreras').style.display = 'none'
}

function verCarreras() {
    document.getElementById('panelGeneral').style.display = 'none'
    document.getElementById('apartadoUsuarios').style.display = 'none'
    document.getElementById('apartadoAsignaturas').style.display = 'none'
    document.getElementById('apartadoCarreras').style.display = 'block'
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