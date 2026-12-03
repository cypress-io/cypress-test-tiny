// Case 21: a healthy test that sends the server no messages for 10s. The
// watchdog must check the page here and leave it alone, whatever its wait.
// (run with --config testTimeout=2000; the describe turns the limit off)
describe('case 21: quiet but healthy', { testTimeout: 0 }, () => {
  it('10s cy.task', () => {
    cy.visit('/')
    cy.task('sleep', 10000, { timeout: 20000 })
  })

  it('10s cy.wait', () => {
    cy.visit('/')
    cy.wait(10000)
  })

  it('10s promise in cy.then', () => {
    cy.visit('/')
    cy.then({ timeout: 20000 }, () => new Promise((resolve) => setTimeout(resolve, 10000)))
  })
})
