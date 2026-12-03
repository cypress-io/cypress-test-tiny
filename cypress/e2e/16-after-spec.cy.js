// Case 16 (#9350, #8206): a hang after the last test. The config's
// after:spec handler never settles for this spec. Run alone with a kill deadline.
// (run with --config testTimeout=2000)
describe('case 16: hang after the spec', () => {
  it('passes', () => {})
})
