const { execSync } = require('node:child_process')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')

// Spike scenarios for a per-test time limit. Pass the limit with
// --config testTimeout=<ms> (prototype branch only) and label each run with
// --expose SPIKE_LABEL=<name>; every test result is appended to results/<label>.jsonl.

const PORT = Number(process.env.SPIKE_PORT) || 3456
const CROSS_ORIGIN_PORT = PORT + 1
const RESULTS_DIR = path.join(__dirname, 'results')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

fs.mkdirSync(RESULTS_DIR, { recursive: true })

let resultWrites = Promise.resolve()

// Appends one line to results/<label>.jsonl. Writes are chained so lines land
// in the order they were reported.
const appendResult = (label, line) => {
  resultWrites = resultWrites.then(() => {
    return fs.promises.appendFile(path.join(RESULTS_DIR, `${label}.jsonl`), `${line}\n`)
  }).catch((err) => {
    console.error(`[spike] could not write results/${label}.jsonl: ${err.message}`)
  })

  return resultWrites
}

const page = (body) => `<!doctype html><html><body><h1>spike</h1>${body}</body></html>`

const htmlRoutes = {
  // The AUT page freezes its own main thread after a short delay, so the test
  // is already running commands when the browser stops responding.
  '/block': page('<script>setTimeout(() => { while (true) {} }, 500)</script>'),
}

const handler = async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)

  if (url.pathname === '/__spike/log' && req.method === 'POST') {
    let body = ''

    for await (const chunk of req) body += chunk

    await appendResult(label, body)
    res.end('ok')

    return
  }

  res.setHeader('content-type', 'text/html')

  if (url.pathname === '/slow') {
    setTimeout(() => res.end(page('slow')), Number(url.searchParams.get('ms') || 10000))

    return
  }

  res.end(htmlRoutes[url.pathname] ?? page(''))
}

// This session's Chrome processes. Chrome and this config process are both
// children of the Cypress server process, which tells them apart from another
// session's Chrome.
const ownChromeProcesses = () => {
  return execSync('ps -axo pid=,ppid=,command=').toString().split('\n').flatMap((l) => {
    const [pid, ppid, ...command] = l.trim().split(/\s+/)

    if (Number(ppid) !== process.ppid || !l.includes('/browsers/chrome')) return []

    return [{ pid: Number(pid), command: command.join(' ') }]
  })
}

const cypressChromePort = () => {
  const match = ownChromeProcesses()
  .map(({ command }) => command.match(/--remote-debugging-port=(\d+)/))
  .find(Boolean)

  if (!match) throw new Error('no Chrome with a remote debugging port launched by this Cypress session')

  return Number(match[1])
}

// Opens a CDP connection. send() resolves with a command's result, or rejects
// with its error; onEvent() handlers receive every event the target pushes.
const cdp = async (wsUrl) => {
  const ws = new WebSocket(wsUrl)
  const pending = new Map()
  const eventHandlers = []
  let id = 0

  ws.addEventListener('message', (msg) => {
    const data = JSON.parse(msg.data)

    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id)

      pending.delete(data.id)
      data.error ? reject(new Error(data.error.message)) : resolve(data.result)

      return
    }

    eventHandlers.forEach((handle) => handle(data))
  })

  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve)
    ws.addEventListener('error', reject)
  })

  return {
    send: (method, params = {}) => {
      return new Promise((resolve, reject) => {
        const msgId = ++id

        pending.set(msgId, { resolve, reject })
        ws.send(JSON.stringify({ id: msgId, method, params }))
      })
    },
    onEvent: (handle) => eventHandlers.push(handle),
    close: () => ws.close(),
  }
}

// Case 14: #34922's liveness probe (Runtime.evaluate '1', bounded) over a fresh
// CDP connection, as Cypress's own client would send it.
const probeTarget = async (wsUrl, timeoutMs = 3000) => {
  const started = Date.now()
  const client = await cdp(wsUrl)
  const answer = client.send('Runtime.evaluate', { expression: '1', returnByValue: true })
  .then(() => 'alive', (err) => `error: ${err.message}`)
  const result = await Promise.race([answer, sleep(timeoutMs).then(() => 'hung')])

  client.close()

  return `${result} after ${Date.now() - started}ms`
}

const runnerTarget = async () => {
  const port = cypressChromePort()
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
  const target = targets.find((t) => t.type === 'page' && t.url.includes('/__/'))

  if (!target) throw new Error(`no runner page among ${targets.map((t) => t.url).join(', ')}`)

  return target
}

const devtoolsPause = async ({ at = 'debugger', holdMs = 5000, steps = 0, stepHoldMs = 1500, probe = false }) => {
  const target = await runnerTarget()
  const client = await cdp(target.webSocketDebuggerUrl)
  const record = (event) => appendResult(label, JSON.stringify({ cdp: event, at: Date.now() }))
  let handled = false

  client.onEvent(async ({ method, params }) => {
    if (method !== 'Debugger.paused' || handled) return

    handled = true

    const pausedAt = Date.now()

    record(`paused (${params.reason}), holding ${holdMs}ms`)

    if (probe) {
      await sleep(1000)
      record(`probe while paused: ${await probeTarget(target.webSocketDebuggerUrl)}`)
    }

    await sleep(pausedAt + holdMs - Date.now())

    for (let i = 0; i < steps; i++) {
      record(`stepOver ${i + 1}`)
      await client.send('Debugger.stepOver')
      await sleep(stepHoldMs)
    }

    record('resume')
    await client.send('Debugger.resume')
    await client.send('Debugger.disable')
    client.close()
  })

  await client.send('Debugger.enable')
  record(`armed (${at})`)

  if (at === 'now') {
    // Pause once the task's reply has had time to reach the driver, so the
    // pause lands in the spec's next command rather than in this one.
    setTimeout(() => client.send('Debugger.pause').catch(() => {}), 300)
  }

  return null
}

let label = 'unlabelled'
let started = false

module.exports = {
  component: {
    devServer: { bundler: 'vite' },
  },
  e2e: {
    baseUrl: `http://localhost:${PORT}`,
    setupNodeEvents (on, config) {
      label = config.expose.SPIKE_LABEL || 'unlabelled'

      if (!started) {
        // A `cypress open` session on the same project may already serve these ports.
        for (const port of [PORT, CROSS_ORIGIN_PORT]) {
          http.createServer(handler).on('error', () => {}).listen(port)
        }

        started = true
      }

      // Case 16: an after:spec handler that never finishes.
      on('after:spec', (spec) => {
        if (spec.relative.endsWith('16-after-spec.cy.js')) return new Promise(() => {})
      })

      const markers = {}

      on('task', {
        // Case 14: probes the runner page after a delay, so the probe lands
        // while the spec has the page blocked.
        async probeLater (delayMs) {
          const target = await runnerTarget()

          setTimeout(async () => {
            const result = await probeTarget(target.webSocketDebuggerUrl)

            appendResult(label, JSON.stringify({ cdp: `probe while blocked: ${result}`, at: Date.now() }))
          }, delayMs)

          return null
        },
        // Case 15: kills only this session's Chrome, not other Cypress sessions'.
        killOwnBrowser () {
          ownChromeProcesses().forEach(({ pid }) => process.kill(pid, 'SIGKILL'))

          return null
        },
        // Case 13: pause the page the way DevTools does, over a second CDP
        // client on the Cypress-launched Chrome. Resolves once armed; the pause
        // itself happens at the spec's next `debugger` statement (`at: 'debugger'`)
        // or straight away (`at: 'now'`, like clicking DevTools' pause button).
        devtoolsPause (opts) {
          return devtoolsPause(opts)
        },
        log (msg) {
          console.log(`[spike] ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`)

          return null
        },
        async sleep (ms) {
          await sleep(ms)

          return null
        },
        setMarker ({ key, value }) {
          markers[key] = value

          return null
        },
        getMarker (key) {
          return markers[key] ?? null
        },
      })

      return config
    },
  },
}
