const fs = require('fs');
const path = require('path');

const nativeLoaderPath = path.join(__dirname, '..', 'node_modules', 'rollup', 'dist', 'native.js');
const wasmNativePath = path.join(__dirname, '..', 'node_modules', '@rollup', 'wasm-node', 'dist', 'native.js');

if (!fs.existsSync(nativeLoaderPath) || !fs.existsSync(wasmNativePath)) {
  process.exit(0);
}

const shim = "module.exports = require('@rollup/wasm-node/dist/native.js');\n";
const current = fs.readFileSync(nativeLoaderPath, 'utf8');

if (current !== shim) {
  fs.writeFileSync(nativeLoaderPath, shim);
}