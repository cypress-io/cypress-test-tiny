// Case 17: a fail handler that swallows errors. Does a time-limit failure
// still fail the test? (run with --config testTimeout=2000 --expose SPIKE_NO_FAIL_TRACKING=1)
import { sleep } from '../support/spike'

describe('case 17: fail handler swallows every error', () => {
  it('cy.on("fail") returns false, test hangs in a 5s cy.then', () => {
    cy.on('fail', () => false)
    cy.then({ timeout: 20000 }, () => sleep(5000))
    cy.task('log', 'case 17: command after the hang ran')
  })

  it('next test runs', () => {})
})
