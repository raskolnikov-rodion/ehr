# Sign in

Route: `/login`

The demo has no passwords. You pick one of two synthetic users and sign in as them:

- **Dr Nathan Harrison**, a doctor, who can place medication orders.
- **Nurse Ariel Porter**, a nurse, who can see everything else but can't place orders.

Each user is a card that works as a single button. While signing in, both cards are disabled. If sign-in fails, an error appears under the cards. The session is kept in the browser, so it survives a reload, until you log out.

A note at the bottom reminds you that every record you open is logged in that patient's access history.

## Desktop

| Light                                                                   | Dark                                                                  |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| ![Sign in, desktop, light theme](screenshots/sign-in-desktop-light.png) | ![Sign in, desktop, dark theme](screenshots/sign-in-desktop-dark.png) |

## Mobile

On narrow screens the cards become full-width rows with a chevron.

| Light                                                                 | Dark                                                                |
| --------------------------------------------------------------------- | ------------------------------------------------------------------- |
| ![Sign in, mobile, light theme](screenshots/sign-in-mobile-light.png) | ![Sign in, mobile, dark theme](screenshots/sign-in-mobile-dark.png) |
