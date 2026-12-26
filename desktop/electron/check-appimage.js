/* The AppImage holds the same program as the .deb, which test.js drives; this checks that nothing is missing from it. */
const fs = require('node:fs'), path = require('node:path'), root = process.argv[2];
const need = ['slidebeta', 'AppRun', 'resources/app/main.js', 'resources/web/index.html', 'resources/web/scripts/core/app-core.js', 'resources/web/mcp-server/src/bin.js', 'resources/web/mcp-server/node_modules/@modelcontextprotocol/sdk/package.json'];
const missing = need.filter((f) => !fs.existsSync(path.join(root, f)));
console.log(missing.length ? 'Missing from the AppImage: ' + missing : 'The AppImage is complete'); process.exit(missing.length ? 1 : 0);
