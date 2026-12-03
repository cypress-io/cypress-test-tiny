// Case 4: the over-limit work is in a hook instead of the test body
// (run with --config testTimeout=2000).
describe('case 4a: before', () => {
  before(() => cy.task('sleep', 5000))
  it('test after slow before', () => {})
  it('second test in suite', () => {})
})

describe('case 4b: beforeEach', () => {
  beforeEach(() => cy.task('sleep', 5000))
  it('test after slow beforeEach', () => {})
  it('second test in suite', () => {})
})

describe('case 4c: afterEach', () => {
  afterEach(() => cy.task('sleep', 5000))
  it('test before slow afterEach', () => {})
  it('second test in suite', () => {})
})

describe('case 4d: after', () => {
  after(() => cy.task('sleep', 5000))
  it('test before slow after', () => {})
})

// Which limit a before() or after() hook gets. Cypress runs these hooks as part
// of the suite's first and last test, but they take their describe's or the
// global limit, not that test's `it` override: 4e and 4f fail at 2s, and 4g's
// hook passes under its describe's 5s.
describe('case 4e: before() under the first test override', () => {
  before(() => {
    cy.task('sleep', 3000)
  })

  it('first test sets 5000', { testTimeout: 5000 }, () => {
    cy.task('sleep', 3000)
  })
  it('second test uses the default', () => {})
})

describe('case 4f: after() under the last test override', () => {
  after(() => {
    cy.task('sleep', 3000)
  })

  it('first test uses the default', () => {})
  it('last test sets 5000', { testTimeout: 5000 }, () => {})
})

describe('case 4g: describe override, which the hooks should follow', { testTimeout: 5000 }, () => {
  before(() => {
    cy.task('sleep', 3000)
  })

  it('first test sets 1000', { testTimeout: 1000 }, () => {})
})

describe('case 4: next suite', () => {
  it('next test runs', () => {})
})
