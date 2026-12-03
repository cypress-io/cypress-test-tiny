// Case 10: a command that never settles before the first page load runs with no
// command timeout at all (repro from PR #34998). (run with --config testTimeout=2000)
Cypress.Commands.add('never', () => new Cypress.Promise(() => {}))

describe('case 10: first command hang', () => {
  beforeEach(() => cy.never())

  it('test after hanging beforeEach', { defaultCommandTimeout: 1000 }, () => {})
})

describe('case 10: next suite', () => {
  it('next test runs', () => {})
})
