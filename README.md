# TravelBudget

TravelBudget is a React web application for students, independent travelers and families who want to plan a trip budget, record spending and estimate costs in other currencies. It was built for the CPIT405 course.

**Live demo:** https://munthir76.github.io/TravelBudget/

## Demo account
New users can try the app without registering by signing in at https://munthir76.github.io/TravelBudget/#/login with this test account:

| Field | Value |
|---|---|
| Email | `demo@travelbudget.app` |
| Password | `Demo@2026` |

This account is for testing only. Do not enter personal or sensitive data in it.

## Documents
- [Project Report (PDF)](docs/TravelBudget-Report.pdf)
- [Project Proposal (PDF)](docs/TravelBudget-Proposal.pdf)

## Features
- Email/password sign-up, sign-in and sign-out with Firebase Authentication.
- Protected `/dashboard` route that only signed-in users can open.
- Create, edit and delete trips with destination, dates, budget and currency.
- Add, edit, delete, search and filter expenses. Choosing the **Other** category opens a text box to describe the expense.
- Automatic totals, category breakdown and overspending warning.
- Currency converter using ExchangeRate-API, with caching, timeout and error messages.
- Responsive layout with keyboard support: `Enter` submits forms, `Esc` closes the trip form, cancels expense editing or clears the search.
- Shared trips: the owner invites friends by email, so several accounts see the same trip in real time. Every member can add expenses and dispute an expense with a reason; the dispute is shown on the expense until someone presses Resolve. Only the owner can add members or delete the trip.
- Public `/demo` page with temporary sample data.

## Screenshots

### Home
![Home page](docs/screenshots/home.png)

### Sign in
![Sign-in page](docs/screenshots/login.png)

### Dashboard
![Dashboard with a trip, its totals and category breakdown](docs/screenshots/dashboard.png)

### Shared trips
![A shared trip with its members, an expense dispute and an Other expense](docs/screenshots/shared-trips.png)

### Currency converter
![Currency converter showing SAR to USD](docs/screenshots/converter.png)

### Mobile layout
![Dashboard on a phone-sized screen](docs/screenshots/mobile.png)

## Build and run
Install [Node.js](https://nodejs.org/) 22 or newer, then in the project folder:

```bash
npm install
npm run dev
```

Open the address printed in the terminal.

Other commands:

```bash
npm test
npm run build
npm run preview
```

## Firebase setup
Sign-in needs a Firebase project. The home page, converter and demo work without it.

1. Create a project in the [Firebase console](https://console.firebase.google.com/) and register a Web app.
2. In Authentication > Sign-in method, enable Email/Password.
3. Copy `.env.example` to `.env` and fill in the values from the Firebase Web configuration:

```dotenv
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
```

4. Restart `npm run dev`.

`.env` is ignored by Git. Never commit service-account keys or passwords.

### Shared trips (Firestore)
Shared trips are stored in Cloud Firestore. In the Firebase console open Build > Firestore Database > Create database, then open the Rules tab, paste the contents of [`firestore.rules`](firestore.rules) and press Publish. Private trips keep working without this step.

## Deployment (GitHub Pages)
The workflow in `.github/workflows/deploy.yml` runs the tests, builds the app and publishes it on every push to `main`.

1. In the repository, open Settings > Secrets and variables > Actions > Variables and create the four `VITE_FIREBASE_*` variables.
2. In Settings > Pages, choose **GitHub Actions** as the source.
3. Push to `main`, or run the workflow from the Actions tab.
4. In Firebase, add `USERNAME.github.io` under Authentication > Settings > Authorized domains.

## Routes
| URL | Page | Access |
|---|---|---|
| `#/` | Home | Public |
| `#/login` | Sign in | Public |
| `#/register` | Sign up | Public |
| `#/converter` | Currency converter | Public |
| `#/demo` | Example workspace | Public, sample data only |
| `#/dashboard` | Personal trips and expenses | Signed-in users |

## Project structure
| Folder | Contents |
|---|---|
| `src/pages` | Home, sign-in, dashboard and converter pages |
| `src/components` | Layout, route guard, trip card, trip form, trip details and expense form |
| `src/context` | Authentication context |
| `src/lib` | Budget calculations, Firebase setup, shared-trip database access and exchange-rate requests |
| `tests` | Unit tests |
| `docs` | Project report, proposal, screenshots and testing guide |

## API
`GET https://open.er-api.com/v6/latest/{base}` returns daily rates for the base currency. Successful results are cached until the next update. Rates are indicative, not bank quotes. Attribution: [Rates By Exchange Rate API](https://www.exchangerate-api.com/).

## Data and limitations
Private trips are stored in the browser's `localStorage` under each user's ID. They are not synced between devices or encrypted, so do not enter sensitive data. Shared trips are stored in Firestore and are visible only to the emails listed on the trip. Each trip uses one currency; convert foreign amounts before recording them.

## Team
| Member | Main role | Work |
|---|---|---|
| Munthir Saleem Alfarsi | API, budget logic, testing and deployment | Currency converter and ExchangeRate-API integration, expense management and totals, unit tests, GitHub Pages workflow |
| Ali Battiyyah | Authentication, routing and trip data | Firebase Authentication, protected routing, per-user storage, trip management |
| Nawaf Osama Baryan | React UI, responsive styling and user experience | Responsive and keyboard-accessible layout, home and demo pages, tables, cards and alerts, screenshots |

## References
- [React](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Firebase Authentication](https://firebase.google.com/docs/auth/web/password-auth)
- [ExchangeRate-API documentation](https://www.exchangerate-api.com/docs/free)
- [Vite static deployment](https://vite.dev/guide/static-deploy)
