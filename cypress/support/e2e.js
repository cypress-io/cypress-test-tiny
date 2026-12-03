// Records each test attempt's outcome to the config's /__spike/log endpoint, so
// a run's results don't have to be scraped from the terminal.
import { logRecord } from './spike'

let failHandlerFired = false

Cypress.on('test:before:run', () => {
  failHandlerFired = false
})

// Cases 17 and 19 measure a spec's own fail handler, so this tracker (which rethrows)
// must stay out of the way there.
if (!Cypress.expose('SPIKE_NO_FAIL_TRACKING')) {
  Cypress.on('fail', (err) => {
    failHandlerFired = true
    throw err
  })
}

Cypress.on('test:after:run', (attrs, runnable) => {
  const record = {
    label: Cypress.expose('SPIKE_LABEL'),
    browser: Cypress.browser.name,
    spec: Cypress.spec.name,
    title: attrs.title,
    fullTitle: runnable?.fullTitle?.(),
    attempt: attrs.currentRetry,
    state: attrs.state,
    duration: attrs.duration,
    error: attrs.err?.message?.split('\n')[0],
    codeFrame: attrs.err?.codeFrame ? `${attrs.err.codeFrame.relativeFile}:${attrs.err.codeFrame.line}` : null,
    failedFromHook: runnable?.failedFromHookName,
    failHandlerFired,
    timings: runnable?.timings,
  }

  logRecord(record)
})
