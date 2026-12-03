// Case 15 (#17893): the browser process is killed mid-test. Chrome only (in
// Electron the browser is the Cypress process). Run alone with a kill deadline,
// in both `cypress run` and `cypress open`.
// (run with --browser chrome --config testTimeout=2000)
describe('case 15: browser killed', () => {
  it('kills its own browser', () => {
    cy.visit('/')
    cy.task('killOwnBrowser')
    cy.get('h1')
  })

  it('next test runs', () => {})
})
