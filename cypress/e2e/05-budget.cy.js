// Case 5: pieces under the limit that add up past it
// (run with --config testTimeout=2000).
describe('case 5: three 0.8s beforeEach hooks and a 0.8s test', () => {
  beforeEach(() => cy.task('sleep', 800))
  beforeEach(() => cy.task('sleep', 800))
  beforeEach(() => cy.task('sleep', 800))

  it('0.8s test', () => {
    cy.task('sleep', 800)
  })

  it('next test runs', () => {})
})

describe('case 5: next suite', () => {
  it('next test runs', () => {})
})
