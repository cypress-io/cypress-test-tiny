// Case 6: does cleanup still run when the time limit fires, and does skipping
// it break the next test? (run with --config testTimeout=2000)
describe('case 6a: test times out, cleanup is quick', () => {
  afterEach(() => {
    cy.log('afterEach cleanup6a')
    cy.task('setMarker', { key: 'cleanup6a', value: Cypress.currentTest.title })
  })

  it('times out mid-test', () => {
    cy.task('sleep', 5000)
  })

  it('afterEach ran for the timed-out test', () => {
    cy.task('getMarker', 'cleanup6a').should('equal', 'times out mid-test')
  })
})

describe('case 6b: test and afterEach each use most of the budget', () => {
  afterEach(() => {
    cy.log('afterEach cleanup6b')
    cy.task('sleep', 1500)
    cy.task('setMarker', { key: 'cleanup6b', value: Cypress.currentTest.title })
  })

  it('1.5s test', () => {
    cy.task('sleep', 1500)
  })

  it('cleanup finished for the previous test', () => {
    cy.task('getMarker', 'cleanup6b').should('equal', '1.5s test')
  })
})
