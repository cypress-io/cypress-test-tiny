// Case 14: does a page answer #34922's liveness probe (Runtime.evaluate over
// CDP) while paused at a breakpoint, and while blocked by its own code?
// (run with --browser chrome --config testTimeout=0)
import { freeze } from '../support/spike'

describe('case 14: liveness probe', () => {
  it('a: probe while paused at a debugger statement', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { holdMs: 5000, probe: true })
    cy.then(() => {
      // eslint-disable-next-line no-debugger
      debugger
    })
  })

  it('b: probe while paused by the DevTools pause button', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { at: 'now', holdMs: 5000, probe: true })
    cy.task('sleep', 1500)
  })

  it('c: probe while the page blocks its main thread', () => {
    cy.visit('/')
    cy.task('probeLater', 1000)
    cy.then(() => freeze(5000))
  })

  it('next test runs', () => {})
})
