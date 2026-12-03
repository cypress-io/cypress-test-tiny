// Case 22: cases 1, 2 and 4 in component testing (run with --config testTimeout=2000)
import { sleep } from '../support/spike'

describe('case 22/1: busy component test', () => {
  it('six 1s retrying assertions', () => {
    cy.mount('<button>count 0</button>')
    for (let i = 0; i < 6; i++) {
      cy.then(() => sleep(1000))
      cy.get('button').should('contain', 'count')
    }
  })

  it('next test runs', () => {})
})

describe('case 22/2: long retrying query', () => {
  it('cy.get with a 10s timeout', () => {
    cy.mount('<p>no button here</p>')
    cy.get('#missing', { timeout: 10000 })
  })

  it('next test runs', () => {})
})

describe('case 22/4: slow beforeEach', () => {
  beforeEach(() => {
    cy.then({ timeout: 10000 }, () => sleep(5000))
  })

  it('test after slow beforeEach', () => {})
})

describe('case 22: next suite', () => {
  it('next test runs', () => {})
})
