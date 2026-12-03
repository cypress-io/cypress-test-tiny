// Case 12: case 11's freeze, but in a cross-site AUT (127.0.0.1 vs localhost), which
// site isolation can put in a separate renderer process from the spec frame.
// Run alone with a kill deadline. (run with --config testTimeout=2000)
const CROSS_ORIGIN = `http://127.0.0.1:${Number(Cypress.config('baseUrl').split(':').pop()) + 1}`

describe('case 12: cross-origin AUT blocked', () => {
  it('blocks the main thread', () => {
    cy.origin(CROSS_ORIGIN, () => {
      cy.visit('/block')
      cy.wait(1000)
      cy.get('h1')
    })
  })

  it('next test runs', () => {})
})
