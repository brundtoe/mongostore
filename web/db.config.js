/**
 * konfiguration af applikationen
 *
 * MongoDB >= 7.8 loads 'os' via dynamic import(), which fails inside Jest's vm sandbox
 * and results in an empty client metadata document (server error code 183).
 */

const os = require('os')

module.exports = {
  dbUrl: () => {
    if (process.env.PLATFORM === 'docker') {
      return process.env.DOCKER_DB_URI
    }
    if (process.env.PLATFORM === 'controller') {
      return process.env.VICTORIA_DB_URI
    }
    return process.env.KVM_URI
  },
  dbName: 'bookstore-mysql',
  authMechanism: 'SCRAM-SHA-256',
  authSource: 'bookstore-mysql',
  runtimeAdapters: { os }

}

