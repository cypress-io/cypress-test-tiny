// Case 8: how testTimeout overrides apply (run with --config testTimeout=2000).
describe('case 8a: it-level override raises the limit', () => {
  it('3s task under a 5s override', { testTimeout: 5000 }, () => {
    cy.task('sleep', 3000)
  })
})

describe('case 8b: describe-level override raises the limit', { testTimeout: 5000 }, () => {
  it('3s task under a 5s suite override', () => {
    cy.task('sleep', 3000)
  })
})

describe('case 8c: Cypress.config at runtime', () => {
  it('rejects Cypress.config("testTimeout", n)', () => {
    Cypress.config('testTimeout', 5000)
  })

  it('next test runs', () => {})
})
