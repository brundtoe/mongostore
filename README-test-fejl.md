# Fejl som konsekvens af opgradering af MongoDB fra 7.2 til 7.8

Appolikatione fungerede og Cypress test med vitedemo som frontend fungerede.

Test af applikationen med Jest fungerede ikke længere efter opgraderingen af MongoDB fra 7.2 til 7.8. Der er en fejl i klientmetadata, der ikke bliver bygget korrekt under Jest. 

## Her er svaret fra Claude AI


Configured authentication: JetBrains

Client metadata builds correctly under Jest, so the problem is somewhere else. Next I'll run the actual test.

My shell uses Node 24, which doesn't have `Temporal`. WebStorm probably runs a newer Node, so I'll look for that one.

I reproduced it with Node 26.13, the same as WebStorm. Now I'll check whether the client metadata differs between Jest and plain Node 26.

Outside Jest the connection works, and the metadata object is the same in both cases. So the difference must come from how the handshake command gets serialized inside Jest. I'll check that next.

Jest hung at the end, most likely because the open MongoClient keeps the process alive. Your `npm test` script uses `--forceExit` for this, so I'll run it the same way:

The fix is one change in the application, `web/dbs/index.js`. The test case didn't need to change. With the fix, all 8 tests in `authors.spec.js` pass.

**Cause:** your `package.json` changes move `mongodb` from `~7.2` to `~7.8`. Version 7.8 loads Node's `os` module with a dynamic `import('os')`. Jest runs each test inside a `vm` sandbox, and dynamic `import()` fails there unless Node is started with `--experimental-vm-modules`. The driver swallows that error and sends an empty `client` metadata document (`{}`) in the handshake. The server then rejects it with code 183, "Missing required sub-document 'driver'". I confirmed that under Jest the metadata comes out as `{}`, while in plain Node it's complete. That's why the app and Cypress work but Jest fails, and why your variables looked correct in the debugger.

**Fix:** pass the `os` module to the driver yourself through its `runtimeAdapters` option, so it never needs the dynamic import:

```js
const os = require('os')
...
const options = {
  authMechanism: dbConfig.authMechanism,
  authSource: dbConfig.authSource,
  runtimeAdapters: { os }
}
```

This changes nothing for the running app. The driver marks `runtimeAdapters` as experimental, so it may change in a future release.

**Alternatives** if you'd rather not touch the code:
- Pin `mongodb` back to `~7.2`.
- Run Jest with `NODE_OPTIONS=--experimental-vm-modules`, though that flag is also experimental.

**Other things I noticed:**
- **Jest hangs:** run Jest with `--forceExit`, as your `npm test` script does. Without it, Jest never exits because the MongoClient stays open. The cleaner fix is an `afterAll` that closes the client, which would need a `close()` export in `dbs/index.js`.
- **Node version:** the tests need Node 26 (`/usr/bin/node`). `lib/dateTimeDaDk` uses `Temporal`, which Node 24 doesn't have.
- **Misleading log:** `establishConnection` catches its own errors, so `getConnection` logs "Connection established" even when connecting fails. That's the misleading message you saw next to the error. Let it throw, or only log when `db` is set.
