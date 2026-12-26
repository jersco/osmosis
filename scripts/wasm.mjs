// node scripts/wasm.mjs program.wasm          runs a wasm32-wasip1 program
// node scripts/wasm.mjs --time ticks.wasm     and times what lies between the lines it writes to standard error: a line
//                                             with a name starts a scene, each "." ends one of its steps.
import { WASI } from 'node:wasi'
import { readFileSync } from 'node:fs'

const timing = process.argv[2] === '--time'
const wasi = new WASI({ version: 'preview1', args: ['program'], env: {} })
const module = await WebAssembly.compile(readFileSync(process.argv[timing ? 3 : 2]))
const imports = wasi.getImportObject()
const scenes = []
let memory
if (timing) {
  const write = imports.wasi_snapshot_preview1.fd_write
  let last = 0n
  imports.wasi_snapshot_preview1.fd_write = (fd, list, count, written) => {
    if (fd !== 2) return write(fd, list, count, written)
    const now = process.hrtime.bigint()
    const view = new DataView(memory.buffer)
    let text = ''
    let length = 0
    for (let i = 0; i < count; i++) {
      const at = view.getUint32(list + i * 8, true)
      const size = view.getUint32(list + i * 8 + 4, true)
      text += Buffer.from(memory.buffer, at, size).toString()
      length += size
    }
    view.setUint32(written, length, true)
    for (const line of text.split('\n')) {
      if (line === '.') scenes.at(-1).steps.push(Number(now - last) / 1e6)
      else if (line) scenes.push({ name: line, steps: [] })
    }
    last = process.hrtime.bigint()
    return 0
  }
}
const instance = await WebAssembly.instantiate(module, imports)
memory = instance.exports.memory
if (timing) {
  const write = process.stdout.write.bind(process.stdout)
  wasi.start(instance)
  for (const { name, steps } of scenes) {
    const sorted = [...steps].sort((a, b) => a - b)
    const at = (share) => sorted[Math.floor(sorted.length * share)].toFixed(3)
    const mean = steps.reduce((a, b) => a + b, 0) / steps.length
    write(`${name}: typical ${at(0.5)} ms, p99 ${at(0.99)} ms, worst ${sorted.at(-1).toFixed(3)} ms, mean ${mean.toFixed(3)} ms (wasm)\n`)
  }
  write(`memory ${(memory.buffer.byteLength / 1048576).toFixed(1)} MB\n`)
} else {
  wasi.start(instance)
}
