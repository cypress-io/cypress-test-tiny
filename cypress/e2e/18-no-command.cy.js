// Case 18: the time limit fires while no command runs (N), or in a body with
// no commands after a hook ran some (S). Some hang (N5), so each run holds
// one case, picked with SPIKE_CASE:
// --config testTimeout=2000 --expose SPIKE_CASE=N1-promise
// Run once with SPIKE_NO_FAIL_TRACKING=1 and once without, to compare a
// rethrowing fail handler with none.
import { sleep } from '../support/spike'

const withHook = (hook, register) => {
  describe('hook', () => {
    beforeEach(hook)
    register()
  })
}

const CASES = {
  'N1-promise': () => {
    it('N1 returns a promise that never settles', () => {
      return new Promise(() => {})
    })
  },
  'N2-done': () => {
    it('N2 done() never called', (done) => {})
  },
  'N3-done-after-command': () => {
    it('N3 done() never called after a command finished', (done) => {
      cy.wrap('finished')
    })
  },
  'N4-async': () => {
    it('N4 async test awaits 5s', async () => {
      await sleep(5000)
    })
  },
  'N5-mocha-timer-off': () => {
    it('N5 Mocha timer off, promise never settles', function () {
      this.timeout(0)

      return new Promise(() => {})
    })
  },
  'N6-hook-promise': () => {
    withHook(() => new Promise(() => {}), () => {
      it('N6 beforeEach returns a promise that never settles', () => {})
    })
  },
  'S1-body-after-hook': () => {
    withHook(() => {
      cy.visit('/')
    }, () => {
      it('S1 body returns a promise that never settles', () => {
        return new Promise(() => {})
      })
    })
  },
  'S2-done-after-hook': () => {
    withHook(() => {
      cy.visit('/')
    }, () => {
      it('S2 body never calls done()', (done) => {})
    })
  },
}

const selected = Cypress.expose('SPIKE_CASE')

if (!CASES[selected]) {
  throw new Error(`Set --expose SPIKE_CASE to one of: ${Object.keys(CASES).join(', ')}`)
}

describe(`case 18 ${selected}`, { defaultCommandTimeout: 10000 }, () => {
  CASES[selected]()

  it('next test runs', { testTimeout: 0 }, () => {})
})
