# cypress-test-tiny

> Tiny Cypress E2E test case

## Per-test time limit spike

This branch holds the scenarios for the `testTimeout` spike. Each spec in `cypress/e2e` (and `cypress/component/22-ct.cy.js`) is one case, and the case number is in its file name. Letters in describe titles (`case 4e`) mark the variants within a case. The `testTimeout` option exists only on the cypress repo's `spike/test-time-limit` branch, so run Cypress in dev mode from that checkout:

```sh
env -u ELECTRON_RUN_AS_NODE node_modules/.bin/cypress run --dev \
  --project <path-to-cypress-test-tiny> \
  --spec <path-to-cypress-test-tiny>/cypress/e2e/02-long-command.cy.js \
  --config testTimeout=2000 --expose SPIKE_LABEL=proto-02
```

`cypress/support/e2e.js` appends every test attempt's result to `results/<SPIKE_LABEL>.jsonl`, which is gitignored.

| Switch | Values (default first) | What it does |
|---|---|---|
| `--config testTimeout` | ms, `0` = off | The limit. The test and its `beforeEach` hooks share one budget, `afterEach` hooks a second, and `before`/`after` hooks get their own |
| `--expose SPIKE_CASE` | case key | Cases 18 and 20: which case to run. The spec lists the keys if this is missing |
| `--expose SPIKE_LABEL` | name | Names the results file |
| `--expose SPIKE_NO_FAIL_TRACKING` | `1` | Turns off the support file's rethrowing `fail` handler. Cases 17 and 19 need it, because they measure the spec's own handlers |
| `SPIKE_PORT` (env var) | `3456` | Port of the scenario server; the cross-origin server uses the next port |

Run these specs alone with a kill deadline, because they hang the run: 11, 12, 15, 16, 20, and 18 with `SPIKE_CASE=N5-mocha-timer-off`. Case 13 runs in `cypress open` in Chrome, driven by `cypress tap`. Cases 14 and 15 need Chrome too.

Build status | Name | Description
:--- | :--- | :---
[![CircleCI](https://dl.circleci.com/status-badge/img/gh/cypress-io/cypress-test-tiny/tree/master.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/gh/cypress-io/cypress-test-tiny/tree/master) | CircleCI | Linux & Mac & Win 64

## Important

Note that this project **DOES NOT** include Cypress dependency in the [package.json](package.json). The reason for such omission is that we use this project to test every Cypress build and do not want to spend time installing `cypress@x.x.x` just to immediately install and test `cypress@y.y.y`. Which means when submitting pull requests with a bug report, please save the problematic version of Cypress in `package.json`. Simply run `npm install --save-dev cypress` or `npm i -D cypress@x.x.x` and commit the change before submitting a pull request.
