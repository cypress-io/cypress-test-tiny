// Case 19: how a failure Cypress raises outside the command chain looks today
// when a fail handler rethrows. A req.reply() with a missing fixture fails in
// the server, and the driver reports it through cy.fail(err, { async: true })
// (net-stubbing/events/index.ts).
// (run with testTimeout off; once with SPIKE_NO_FAIL_TRACKING=1, once without)
describe('case 19: async cy.fail today', () => {
  it('intercept replies with a fixture that does not exist', () => {
    cy.intercept('/data', (req) => {
      req.reply({ fixture: 'does-not-exist.json' })
    })

    cy.visit('/')
    cy.window().then((win) => {
      win.fetch('/data').catch(() => {})
    })

    cy.wait(3000)
  })
})
