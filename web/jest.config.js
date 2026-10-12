const config = {
  clearMocks: true,
  coverageProvider: "v8",
  roots: ["<rootDir>"],
  testEnvironment: 'node',
  testPathIgnorePatterns: ['/node_modules/', '/tests/integration'],
  setupFilesAfterEnv: ["jest-extended/all"]
}
require('dotenv').config()

module.exports = config
