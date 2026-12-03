export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Blocks the page's main thread, the way an app stuck in a loop or a DevTools
// pause does, so no timer in the page can run until it returns.
export const freeze = (ms) => {
  const end = Date.now() + ms

  while (Date.now() < end) {
    // frozen
  }
}

// Appends a record to results/<SPIKE_LABEL>.jsonl through the config's log
// endpoint. sendBeacon survives the spec window being torn down after the
// last test.
export const logRecord = (record) => {
  navigator.sendBeacon(`${Cypress.config('baseUrl')}/__spike/log`, JSON.stringify(record))
}

export const logEvent = (spikeEvent, data = {}) => {
  logRecord({ spikeEvent, ...data, at: Date.now() })
}
