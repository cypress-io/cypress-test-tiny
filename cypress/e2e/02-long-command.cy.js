// Case 2: stuck inside one long command. Each command's own { timeout } is
// longer than testTimeout, so only the test limit can stop it first.
// Run mode doesn't draw the command log, so this also records each log's last
// state from the same log:changed events the reporter renders from, to show
// what state the stopped command is left in. (run with --config testTimeout=2000)
import { logEvent, sleep } from '../support/spike'

const logs = new Map()

Cypress.on('log:added', (attrs) => logs.set(attrs.id, attrs))
Cypress.on('log:changed', (attrs) => logs.set(attrs.id, attrs))
Cypress.on('test:before:run', () => logs.clear())
Cypress.on('test:after:run', (attrs) => {
  logEvent('command log', {
    title: attrs.title,
    logs: [...logs.values()].filter((l) => l.instrument === 'command').map((l) => `${l.name}: ${l.state}`),
  })
})

describe('case 2a: long retrying query', () => {
  it('cy.get with a 10s timeout', () => {
    cy.visit('/')
    cy.get('#missing', { timeout: 10000 })
  })

  it('next test runs', () => {})
})

describe('case 2b: long cy.then and cy.task', () => {
  it('cy.then promise of 10s', () => {
    cy.then({ timeout: 20000 }, () => sleep(10000))
  })

  it('cy.task sleeping 10s', () => {
    cy.task('sleep', 10000, { timeout: 20000 })
  })

  it('next test runs', () => {})
})

describe('case 2c: slow page load', () => {
  it('cy.visit of a route that responds after 10s', () => {
    cy.visit('/slow?ms=10000', { timeout: 20000 })
  })

  it('next test runs', () => {})
})
