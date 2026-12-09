# GlobeGo PE-III demo — Member 1

## Run the project

Use Node.js 24. From the extracted project folder, run:

```sh
npm ci
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

The Vite development server is sufficient for the home portal demo. The weather reel uses Open-Meteo and needs internet access. The team’s separate flight API is documented in the project README. For production, build to `dist` and configure the host to serve `index.html` for client-side routes such as `/explore` and `/wishlist`.

## Individual demo and viva

| Annexure A criterion | What to demonstrate |
| --- | --- |
| UI design, responsive styling and JavaScript (8) | Resize the search form from a desktop layout to a narrow viewport. Tab through the native date and number inputs. Explain the CSS Grid breakpoints and how the code validates and converts browser strings into a search payload. |
| React architecture, routing and state (10) | Submit without a destination, then correct the field. Try equal dates and more rooms than travelers. Search for Tokyo via Hotels and then Flights. Explain how the form hook owns draft values, Redux owns submitted search intent and Context owns the shared wishlist. Save a weekend deal and open Wishlist. |
| REST API and asynchronous workflows (5) | Pause the destination reel and switch cities. Trace the Open-Meteo request from the React component through the Redux thunk to fetch. Explain loading, success, missing data, timeout, retry and the per-city cache. |
| Testing, code quality, GitHub and deployment (7) | Run the tests and production build. Show the search and weather tests. Explain how below-fold images load on demand and why the hero waits to load slides until they are shown. Show your commits in the team repository and demonstrate the deployed site if available. |
| Individual viva and contribution (5) | Explain one decision about validation, one about state ownership and one about handling API responses. Be prepared to make and explain a small change yourself. |
| Presentation (5) | Start with the portal’s role in the existing group project, then show one search, one wishlist action and one weather request. |

Explore uses the destination catalogue. Non-flight service tabs carry search intent into Explore, and the home data contains sample offers. The Flights tab hands off to the team’s existing flight flow.

The circular requires regular team GitHub updates and significant personal contribution for AI-assisted work. Use this copy to review and test the changes, then make and document your own contribution in the team repository.

## Bonus feature demo

1. Type a city in the home search field and choose a suggestion with the arrow keys and Enter. Try a query with no matches.
2. Set a maximum nightly price, turn on VIP Access only, and change the sort order. Use a low price to show the empty state, then reset the filters.
3. Choose Winter escapes in the hero reel. The carousel pauses so you can inspect the new selection. Use Next to switch within the theme and select the destination name to open it in Explore.
4. Open the menu on a narrow viewport. Select Sign up, create a test account, then open Profile. Log out, try a wrong password, then log back in with the test account.

Login and signup share a small form. The account provider handles browser-only persistence and password verification. Accounts and sessions stay in local storage on the current browser, and password verifiers use Web Crypto. Run on localhost or HTTPS. This flow is for the classroom demo. Use a test password.
