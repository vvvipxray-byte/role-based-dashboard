# Nexus — Role-Based Dashboard

A web dashboard with three user roles: **Administrator**, **Manager** and **Employee**. Each role sees its own dashboard, menu and data, and can only do what its permissions allow.

It is built with plain HTML, CSS and JavaScript. There is nothing to install and no build step.

## Live demo
After GitHub Pages is enabled, the site is at: `https://vvvipxray-byte.github.io/role-based-dashboard/`

## Run locally
Open `index.html` in any modern browser.

## Demo accounts
| Name | Role | Email | Password |
|---|---|---|---|
| John Israel | Administrator | admin@nexus.io | password123 |
| Clyde Tiu | Manager (Engineering) | manager@nexus.io | password123 |
| John Molejon | Employee (Engineering) | employee@nexus.io | password123 |

You can also create a new account from the **Create account** tab on the sign-in page.

## Features
- **Sign in and registration**
  - Password strength meter and show/hide password
  - Form validation (email format, duplicate emails, password length and match, Terms checkbox)
  - Optional admin approval of new accounts
- **Role-based access**
  - A permission list for each role controls the menu, the buttons and every action
  - Pages a role can't open show a 403 "Access denied" page
- **Role-based data**
  - Admins see the whole organization
  - Managers see their own department
  - Employees see only the tasks assigned to them
- **Dashboards:** a different dashboard for each role, with summary numbers, charts and recent activity
- **Tasks:** create, assign, edit and delete tasks; change their status; search and filter
- **Users:** create, edit, delete and approve accounts; change a user's role
- **Reports:** completion statistics and CSV export
- **Audit log:** a record of actions taken in the app
- **Settings:** permission table, registration toggles and a reset for the demo data
- **Display:** dark and light mode, and a layout that works on phones

## What each role can do
| Permission | Admin | Manager | Employee |
|---|:-:|:-:|:-:|
| View dashboard | ✅ | ✅ | ✅ |
| View tasks | All | Department | Own |
| Create, assign and edit tasks | ✅ | ✅ | — |
| Update task status | ✅ | ✅ | ✅ |
| View users | ✅ | Department | — |
| Manage users and roles | ✅ | — | — |
| Reports and CSV export | ✅ | ✅ | — |
| Audit log and settings | ✅ | — | — |

## Project structure
```
index.html   page shell
styles.css   design system (light and dark themes)
app.js       sign-in, permissions, data store, pages, charts
```

## Note
This is a front-end demo. All data, including passwords, is saved in the browser's `localStorage`. Anyone who opens the browser's developer tools can get around the role checks. Real use needs a server that handles sign-in, stores passwords securely and checks permissions on every request.
