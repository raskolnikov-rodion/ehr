# auth

Fake authentication for the EHR demo API. There are no passwords: a client signs in as one of two hard-coded users.

- `authRouter(sessions)` — mount at `/api/auth`. `POST /login` with `{ userId }` returns a `LoginResponse`; `POST /logout` ends the session for the Bearer token.
- `requireAuth(sessions)` — middleware that reads `Authorization: Bearer <token>` and sets `req.user`, or responds 401.
- `InMemorySessionStore` — sessions in a `Map<token, User>`, lost when the API restarts.

Run `nx test auth` to run the tests.
