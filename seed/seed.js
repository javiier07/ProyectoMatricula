const fs = require('fs')
const path = require('path')
const { MongoClient, ObjectId } = require('mongodb')
require('dotenv').config({ path: path.resolve(__dirname, '../.env') })

const MONGO_URI =
  process.env.MONGO_URI ||
  process.env.MONGODB_URI ||
  'mongodb://127.0.0.1:27017/test'

const DB_NAME = process.env.DB_NAME || 'test'
const DATA_DIR = path.join(__dirname, 'data')

const COLECCIONES = [
  { coleccion: 'carreras', archivo: 'test.carreras.json' },
  { coleccion: 'periodos', archivo: 'test.periodos.json' },
  { coleccion: 'usuarios', archivo: 'test.usuarios.json' },
  { coleccion: 'asignaturas', archivo: 'test.asignaturas.json' },
  { coleccion: 'seccions', archivo: 'test.seccions.json' },
  { coleccion: 'matriculas', archivo: 'test.matriculas.json' },
  { coleccion: 'eventomatriculas', archivo: 'test.eventomatriculas.json' }
]

function revivirExtendedJson(valor) {
  if (Array.isArray(valor)) {
    return valor.map(revivirExtendedJson)
  }

  if (valor && typeof valor === 'object') {
    const keys = Object.keys(valor)

    if (keys.length === 1 && typeof valor.$oid === 'string') {
      return new ObjectId(valor.$oid)
    }

    if (keys.length === 1 && typeof valor.$date === 'string') {
      return new Date(valor.$date)
    }

    const convertido = {}
    for (const k of keys) {
      convertido[k] = revivirExtendedJson(valor[k])
    }
    return convertido
  }

  return valor
}

function leerColeccionJson(nombreArchivo) {
  const ruta = path.join(DATA_DIR, nombreArchivo)
  if (!fs.existsSync(ruta)) {
    throw new Error(`No se encontró el archivo: ${ruta}`)
  }

  const raw = fs.readFileSync(ruta, 'utf-8').trim()
  if (!raw) return []

  const parsed = JSON.parse(raw)
  if (!Array.isArray(parsed)) {
    throw new Error(`El archivo ${nombreArchivo} no contiene un arreglo JSON válido`)
  }

  return parsed.map(revivirExtendedJson)
}

async function runSeed() {
  const client = new MongoClient(MONGO_URI)

  try {
    await client.connect()
    const db = client.db(DB_NAME)
    console.log(`Conectado a MongoDB -> Base de datos: "${DB_NAME}"`)

    for (const { coleccion, archivo } of COLECCIONES) {
      const docs = leerColeccionJson(archivo)
      const col = db.collection(coleccion)

      await col.deleteMany({})

      if (docs.length > 0) {
        await col.insertMany(docs)
      }

      console.log(`✔ "${coleccion}": ${docs.length} documento(s) cargado(s) desde ${archivo}`)
    }

    console.log('Seed completado correctamente.')
  } catch (error) {
    console.error('✖ Error ejecutando el seed:', error.message)
    process.exitCode = 1
  } finally {
    await client.close()
  }
}

runSeed()