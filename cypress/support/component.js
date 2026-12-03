// Mounts plain DOM: the time-limit cases only need the component runner,
// not a framework.
Cypress.Commands.add('mount', (html) => {
  const root = document.querySelector('[data-cy-root]')

  root.innerHTML = html

  return cy.wrap(root)
})
