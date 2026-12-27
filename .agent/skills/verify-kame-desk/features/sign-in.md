# Sign in as a seeded user

Staff sign in on `/login` with email and password. The owner lands on `/dashboard`; reception (shown as Secretary)
lands on `/dashboard/waiting-room` with a shorter sidebar.

## Sub-features

- Email and password form, show password, Forgot password link, Create a clinic link
- Landing page by role; signed-in `/` redirects to `/dashboard`

## How to get to it (user POV)

Open the app signed out and go to `/login`, fill Email and Password, click **Sign in**.

## Driving it with control.mjs

Preconditions: `doctor` is `ok`.

| Action               | Command                                                      | Proof                                                                                    |
| -------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| Sign in as owner     | `node $C login owner`                                        | `"user": "demo@example.com"`, `"url"` ends `/dashboard`, `errors` empty                  |
| See who is signed in | `node $C snapshot`                                           | `paragraph: Makati Family Clinic`, `link "Insights"` in `navigation "Main"`              |
| Sign in as reception | `node $C down`, `node $C up`, then `node $C login reception` | `"url"` ends `/dashboard/waiting-room`; snapshot has no `link "Insights"` in the sidebar |
| Capture              | `node $C screenshot`                                         | PNG of the landing page                                                                  |

## Gotchas

- `login` clears local and session storage first. Switching users with a second `login` in the same browser can fail
  (https://github.com/sprmke/kame-desk/issues/21): run `down` and `up` before `login reception`.
- It waits for the form to hydrate before typing; on failure it says it is still on `/login`.
- Output never contains the seed password; it is read from `apps/api/app/seed/constants.py` at run time.
- `/login` has a looping product tour, which is ignored when waiting for the layout to settle.
