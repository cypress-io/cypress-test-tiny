// Case 3: the time limit cancels a command that is still running. The next test
// must not see it finish, and the commands queued after it must not run.
// (run with --config testTimeout=2000)
import { sleep } from '../support/spike'

const PORT = Number(Cypress.config('baseUrl').split(':').pop())
const CROSS_ORIGIN = `http://127.0.0.1:${PORT + 1}`

describe('case 3a: late completion', () => {
  it('cancelled while a 4s cy.then is running', () => {
    cy.then({ timeout: 10000 }, async () => {
      await sleep(4000)
      window.lateResolvedDuring = Cypress.currentTest.title
    })

    // Records whether the queue moved past the cancelled command, which the
    // command log can't show if the later commands run without logging.
    cy.wrap('subject from the cancelled test').then(() => {
      window.cancelledQueueRanDuring = Cypress.currentTest.title
    })
  })

  it('next test sees a clean subject and log', { testTimeout: 10000 }, () => {
    cy.wait(3000)
    cy.wrap('own subject').should('equal', 'own subject')
    cy.then(() => {
      expect(window.lateResolvedDuring, 'late callback still ran').to.equal('next test sees a clean subject and log')
      expect(window.cancelledQueueRanDuring, 'cancelled test\'s next commands ran').to.be.undefined
    })
  })
})

describe('case 3b: stopped inside cy.origin', () => {
  it('a 4s cy.then inside cy.origin, then more commands', () => {
    cy.origin(CROSS_ORIGIN, () => {
      const beacon = (event) => navigator.sendBeacon('/__spike/log', JSON.stringify({ spikeEvent: event, at: Date.now() }))

      cy.visit('/')
      cy.then({ timeout: 10000 }, () => new Promise((resolve) => setTimeout(resolve, 4000)))
      cy.then(() => beacon('origin: command after the 4s cy.then ran'))
      cy.get('h1').then(() => beacon('origin: cy.get after it ran'))
    })
  })

  it('next test runs', { testTimeout: 10000 }, () => {
    cy.wait(4000)
    cy.visit('/')
    cy.get('h1')
  })
})
