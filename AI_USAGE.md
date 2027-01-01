# AI Usage Log

## 2410376

| Week | Matric | What I asked | What AI gave | What I changed |
| --- | --- | --- | --- | --- |
| W9 | 2410376 | How to set up and integrate the group project, connect cafés and menus to Firestore, manage account roles and build my Ratings and Reviews feature. | Provided code examples and explanations for Firestore listeners, user profiles, role checks, review functions and Git branches and pull requests. | Added my café and reviews feature, connected the group cafés and menus to Firestore and checked their owner accounts. Integrated the changes through reviewed pull requests. |
| W10 | 2410376 | How to complete the shared dashboard and ordering features, test Firestore rules and improve application performance. | Suggested code for menu management, live orders, private orders and public queue entries, student café applications, admin approval and student order actions. Also provided testing and performance guidance. | Integrated the group features into the dashboard without adding dietary tags. Added student applications, order actions and profile updates. Ran rules tests and added 25 automated tests. Applied lazy loading and reduced menu renders during cart updates. |
| W11 | 2410376 | How to configure the shared PWA and make my Ratings and Reviews feature work offline. Also asked for help with errors, caching checks and layout spacing. | Suggested manifest and icon configuration, service-worker caching, persistent Firestore cache, an offline banner, connection guards and pending-sync messages. Provided a ratings guide component and a StaleWhileRevalidate route. | Completed the shared PWA setup and corrected the online-status hook placement. Tested installation and offline behaviour on my phone. Added cached-review notices, queued review saves and deletions, and a cached ratings guide. Adjusted its width and spacing. Tested reconnection sync, checked Cache Storage and confirmed that the existing 25 tests and production build passed. |

## 2417740

| Week | Matric | What I asked | What AI gave | What I changed |
| --- | --- | --- | --- | --- |
| W9 | 2417740 | How to branch and structure my shop IDs for the group repo. | Git branch commands (`shop-2417740`) and matric-prefix naming format. | Applied my own shop and menu data from Week 6 with `2417740-` prefixes. |
| W10 | 2417740 | How to build Queue Estimator (`useQueueEstimator`, `QueueBadge`, `PrepTimeEditor`), `firestore.rules`, and integrate into `VendorPage.jsx`. | Hook/component scaffolding using `onSnapshot` and `updateDoc`, `firestore.rules` for `vendors`/`orders`, and `VendorPage.jsx` JSX. | Exported `db` in `src/firebase.js`, fixed `useAuth` import path, gated `PrepTimeEditor` with `user?.uid && user.uid === vendor.ownerUid`, and updated `QueueBadge` wording. |

## 2415896

| Week | Matric | What I asked | What AI gave | What I changed |
| --- | --- | --- | --- | --- |
| W9 | 2415896 | I asked how to add my vendor and push the pull request in the group repo. | AI give me a step by step instruction on how should i write the vendor content in the vendors.json file so i can prevent error. Other than that AI taught me how to create a branch for my shop and pull request when i done putting my vendor in vendors.json | I add my vendor, update README, push pull request, and review my members code and merge them. |
| W10 | 2415896 | I asked to explain on how should i structured my personal features including, what functions should i build, who are allowed to make changes or read according to my feature rules, and how should i do the calculation on best selling menu and busy hours so the applications does not crash. | AI give me a brief step by step instruction and idea on how should i write the code and plan the path where the functions i write can connect correctly. AI also help me dubgging my mistakes in the code such as typing error and scattered interface. | I add new imports in the VendorPage which is VendorInsights and call my features so it can connect to the vendor owner through ownerUid. I also make changes to the interface of the platforms such as gap size, box size and more. |
| w13 | 2415896 | I asked to explain how to fix an error that is occur due to some undefine variable in queue estimator, how to test it offline, and why the vendor dashboard was not showing up on the live site. | AI show me where the error occur and where it should be mentioned inside the code. They also explained how to redeploy to Firebase Hosting using the correct command, clear the old service worker and check the cache storage. Additionally, they help me to fix where can i regain my vendor owner identity so i can see my dashboard and test my personal feature honestly. | I add the code where it miss in the program. The code that miss is an error state in queue estimator fetures so i fix that part and run the program again so i can see the real result and take a  screen shot of it when offline. I also unregistered the old service worker once to test offline caching, and checked my Firestore users and vendors documents so the role is accurate with my own vendor. |

## 2415644

| Week | Matric | What I asked | What AI gave | What I changed |
| --- | --- | --- | --- | --- |
| W10 | 2415644 | How to implement the Halal & Allergens feature, including `HalalAllergenEditor.jsx`, `AllergenBadges.jsx`, `AllergenFilter.jsx`, and Firestore security rules. | Provided React component guidance for displaying halal status and allergen information, implementing allergen filtering, creating a vendor editor, and updating Firestore security rules to restrict vendor updates to `halalStatus` and `allergens`. | Implemented and integrated the Halal & Allergens components into CampusEats, adjusted the UI to match the existing project structure, and added Firestore security rules with comments identifying my contribution (`Halal and Allergens 2415644`). |

## 2413672

| Week | Matric | What I asked | What AI gave | What I changed |
| --- | --- | --- | --- | --- |
| W9 | 2413672 | How to add Ivory Cafe to the group repo and open a pull request. | Explained the shop ID format, how to stage and commit the files, and how to push `shop-2413672` and open a pull request. | Added Ivory Cafe and its menu to `public/api/vendors.json` and opened a pull request. |
| W10 | 2413672 | How to build and debug the Favourites feature and test it locally before merging. | Provided help for adding the heart button, Firestore save, and the scrollable Favourites box. Helped diagnose missing Firestore imports, an undefined `vendorId`, and the incorrect `request.auth.id` check. | Fixed the imports, passed the shop ID correctly, and updated the rule to use `request.auth.uid`. Added the Favourites box and spaced the heart below Add to cart. Tested the feature with the Firebase emulators and confirmed it worked with shared Firebase after merging. |
