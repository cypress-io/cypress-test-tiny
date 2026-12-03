// Case 7: does each retry attempt get a fresh budget?
// (run with --config testTimeout=2000)
describe('case 7a: busy test with one retry', { retries: 1 }, () => {
  let attempt = 0

  it('slow on the first attempt only', () => {
    attempt += 1
    cy.task('sleep', attempt === 1 ? 5000 : 1500)
  })
})

// afterEach takes 1.5s on both attempts, so it passes on the second attempt
// only if its budget was restarted for that attempt.
describe('case 7b: afterEach budget on retry', { retries: 1 }, () => {
  let attempt = 0

  afterEach(() => {
    cy.task('sleep', 1500)
    cy.task('log', `afterEach finished after attempt ${attempt}`)
  })

  it('times out on the first attempt only', () => {
    attempt += 1
    cy.task('sleep', attempt === 1 ? 5000 : 100, { timeout: 20000 })
  })
})
