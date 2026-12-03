// Case 9: Cypress lifecycle steps that never settle (repro from PR #34999's
// fixture): one before a test, one between tests. (run with --config testTimeout=2000)
const neverSettles = () => new Cypress.Promise(() => {})

describe('case 9: lifecycle hang', { retries: 1 }, () => {
  it('a registers a never-settling test:before:run:async', () => {
    Cypress.once('test:before:run:async', neverSettles)
  })

  it('b registers a never-settling test:after:run:async', () => {
    Cypress.once('test:after:run:async', neverSettles)
  })

  it('next test runs', () => {})
})
