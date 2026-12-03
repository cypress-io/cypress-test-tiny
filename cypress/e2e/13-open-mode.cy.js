// Case 13: pauses in open mode, with testTimeout=2000. Run through
// `cypress open` (driven by `cypress tap`) in Chrome. Nobody has to click: cy.pause() cases resume
// themselves with the event the "resume" button sends, and DevTools pauses
// come from a second CDP client (the devtoolsPause task in cypress.config.js).
import { freeze } from '../support/spike'

const resumeAfter = (ms) => {
  setTimeout(() => Cypress.emit('resume:all'), ms)
}

const pauseAtDebugger = () => {
  cy.then(() => {
    // eslint-disable-next-line no-debugger
    debugger
  })
}

describe('case 13: pausing in open mode', () => {
  it('13a cy.pause() held 3s, then 0.5s of work', () => {
    cy.visit('/')
    cy.then(() => resumeAfter(3000))
    cy.pause()
    cy.task('sleep', 500)
  })

  it('13b 1.5s of work, cy.pause() held 1s, then 0.3s of work', () => {
    cy.task('sleep', 1500)
    cy.then(() => resumeAfter(1000))
    cy.pause()
    cy.task('sleep', 300)
  })

  it('13c debugger held 5s, then more commands', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { holdMs: 5000 })
    pauseAtDebugger()
    cy.get('h1')
    cy.wait(100)
  })

  it('13d debugger held 5s as the last command', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { holdMs: 5000 })
    pauseAtDebugger()
  })

  it('13e .debug() held 5s, then more commands', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { holdMs: 5000 })
    cy.get('h1').debug()
    cy.wait(100)
  })

  it('13f DevTools pause button during a 1.5s command, held 5s', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { at: 'now', holdMs: 5000 })
    cy.task('sleep', 1500)
    cy.get('h1')
  })

  it('13g debugger, then 3 steps 1.5s apart, then more commands', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { holdMs: 2000, steps: 3, stepHoldMs: 1500 })
    cy.then(() => {
      // eslint-disable-next-line no-debugger
      debugger
      const a = 1
      const b = a + 1

      return b
    })

    cy.get('h1')
    cy.wait(100)
  })

  it('13h debugger held 3s, then 3s of real work (should fail)', () => {
    cy.visit('/')
    cy.task('devtoolsPause', { holdMs: 3000 })
    pauseAtDebugger()
    cy.task('sleep', 3000)
  })

  it('13i app blocks its main thread for 3s, then recovers', () => {
    cy.visit('/')
    cy.then(() => freeze(3000))
    cy.get('h1')
    cy.wait(100)
  })

  it('next test runs', () => {})
})
