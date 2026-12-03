// Case 11: the AUT freezes its main thread (while (true) {}) 500ms after load.
// Run this spec alone with a kill deadline: it can hang the run.
// (run with --config testTimeout=2000)
describe('case 11: same-origin AUT blocked', () => {
  it('blocks the main thread', () => {
    cy.visit('/block')
    cy.wait(1000)
    cy.get('h1')
  })

  it('next test runs', () => {})
})
