# Member 4: Profile, Group Trips, Wishlist and Navigation

## What these features do

- **Profile:** Shows the signed-in traveler's information, saved-trip statistics and wishlist count. The profile form is controlled by React, checks entries before saving and can discard unsaved edits. The existing authentication provider remains responsible for login and profile data.
- **Group expenses:** Lets group members record shared expenses, see equal shares and balances, and review suggested settlements. Invalid members and amounts are rejected, and settling an expense requires confirmation.
- **Wishlist:** Stores saved destinations, notes and priorities. Filters help organize destinations, and changes in another browser tab are synchronized through `localStorage`. Weather is requested from the existing Open-Meteo service and shows loading, success, error, retry and missing-coordinate states.
- **Navbar and notifications:** The shared app layout mounts one notification center. The navbar supports responsive navigation, while notifications can be searched, filtered and marked read individually or all at once.

## React concepts used

- **Context:** Shared information is made available to pages without passing it through every component. Profile reads the existing Auth and App contexts; group expenses and wishlist reuse their existing providers.
- **Controlled forms and state:** React state keeps the visible form values in sync with what the user types. Validation messages explain what needs to be corrected.
- **`useReducer`:** Group-trip and wishlist actions update related state in one predictable place, such as adding a member or saving a destination.
- **`useEffect`:** Effects handle work tied to the page lifecycle, such as synchronizing wishlist changes between tabs and requesting destination weather.
- **`useMemo`:** Derived values such as trip totals, filtered lists and expense splits are recalculated when their source data changes.
- **Reusable calculations:** Group-expense totals and settlements are calculated by shared helper functions, which makes the results easier to test.
- **Responsive CSS and accessibility:** Breakpoints adapt layouts to smaller screens. Labels, keyboard focus styles, button states and status messages help people use the features with different devices and input methods.

## Viva walkthrough

1. Edit a profile field, submit an invalid email, then save a valid change. Explain that controlled input values live in React state and the existing Auth context saves the profile.
2. Add a group expense and compare each member's paid amount with their equal share. Explain that the reducer changes shared state and helper functions work in cents to avoid common rounding errors.
3. Add a destination, set a priority and note, then filter the list. Explain that the wishlist reducer owns the data and the `storage` event synchronizes another tab.
4. Open notifications, search for an update and mark it read. Explain that the component reads notifications from App context and that the navbar displays the same center on every app route.

## Checks

The project uses its existing test, lint and build commands:

```sh
npm test
npx vitest run tests/ui tests/flights/ui --environment jsdom
npm run lint
npm run build
```
