// Case 1 (also run with testTimeout 0 to compare): busy test of quick retrying assertions
// that never idles but runs ~6s in total.
const waitUntil = (ms) => {
  let until

  cy.then(() => {
    until = Date.now() + ms
  })

  cy.wrap(null).should(() => {
    expect(Date.now()).to.be.gte(until)
  })
}

describe('case 1: busy test', () => {
  it('six 1s retrying assertions', () => {
    for (let i = 0; i < 6; i++) waitUntil(1000)
  })

  it('next test runs', () => {})
})
