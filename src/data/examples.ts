import type { ExampleScenario } from '../types'

export const examples: ExampleScenario[] = [
  {
    id: 'shopping-cart',
    title: 'Shopping cart total',
    category: 'Web UI',
    description: 'The total is not recalculated when the quantity reaches zero.',
    input: 'When the product quantity is set to zero in the shopping cart, the cart total is not recalculated and still shows the previous amount. I expected the total to update immediately.',
    mode: 'ui',
  },
  {
    id: 'api-error',
    title: 'Unexpected API error',
    category: 'API',
    description: 'A list endpoint returns HTTP 500 instead of a successful response.',
    input: 'GET /users unexpectedly returns HTTP 500. I expected a 200 response with the list of users.',
    mode: 'api',
  },
  {
    id: 'mobile-save',
    title: 'Mobile save button',
    category: 'Web UI',
    description: 'The Save button ignores taps when a required field is empty.',
    input: 'On mobile devices, the Save button does not respond when the required field is empty. I expected a validation message next to the field.',
    mode: 'ui',
  },
]
