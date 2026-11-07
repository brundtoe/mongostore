const os = require('os')
const MongoClient = require('mongodb').MongoClient
const dbConfig = require('../db.config.js')
const options = {
  authMechanism: dbConfig.authMechanism,
  authSource: dbConfig.authSource,
  // mongodb >= 7.8 loads 'os' via dynamic import(), which fails inside Jest's vm sandbox
  // and results in an empty client metadata document (server error code 183).
  runtimeAdapters: { os }
}
const uri = dbConfig.dbUrl()
let db

async function establishConnection() {
  const client = new MongoClient(uri, options)
  try {
    await client.connect()
    db = client.db(dbConfig.dbName)
  } catch (err) {
    console.log(err)
  }
}

async function getConnection () {
  if (!db) {
    try {
      await establishConnection()
    } catch (err) {
      console.log(err)
    }
  }
  return db
}

module.exports = {
  getConnection: getConnection
}
