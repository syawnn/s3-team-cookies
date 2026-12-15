| Week | Matric | What I asked | What AI gave | What I changed |

| W9 | 2417740 | How to branch and structure my shop IDs for the group repo. | Git branch commands (`shop-2417740`) and matric-prefix naming format. | Applied my own shop and menu data from Week 6 with `2417740-` prefixes. |
| W10 | 2417740 | How to build Queue Estimator (`useQueueEstimator`, `QueueBadge`, `PrepTimeEditor`), `firestore.rules`, and integrate into `VendorPage.jsx`. | Hook/component scaffolding using `onSnapshot` and `updateDoc`, `firestore.rules` for `vendors`/`orders`, and `VendorPage.jsx` JSX. | Exported `db` in `src/firebase.js`, fixed `useAuth` import path, gated `PrepTimeEditor` with `user?.uid && user.uid === vendor.ownerUid`, and updated `QueueBadge` wording. |


| Week | Matric | What I asked | What AI gave | What I changed |

| W10 | 2415644 | How to implement the Halal & Allergens feature, including `HalalAllergenEditor.jsx`, `AllergenBadges.jsx`, `AllergenFilter.jsx`, and Firestore security rules. | Provided React component guidance for displaying halal status and allergen information, implementing allergen filtering, creating a vendor editor, and updating Firestore security rules to restrict vendor updates to `halalStatus` and `allergens`. | Implemented and integrated the Halal & Allergens components into CampusEats, adjusted the UI to match the existing project structure, and added Firestore security rules with comments identifying my contribution (`Halal and Allergens 2415644`). |