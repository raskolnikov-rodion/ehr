# orders

Medication orders. `ordersRouter` serves `GET` and `POST
/api/patients/:id/orders`: both roles can list a patient's orders, and only
doctors can place them.

Placing an order needs an `Idempotency-Key` header. The `IdempotencyStore`
keeps each key with a hash of the request that used it and, once it is done,
the response. A retried request gets the same response again and places no
second order. The same key with a different request is a 422, and one sent
while the first is still in progress is a 409.

## Running unit tests

Run `nx test orders` to execute the unit tests via [Vitest](https://vitest.dev/).
