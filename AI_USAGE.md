| Week | Matric | What I asked | What AI gave | What I changed |

| W9 | 2417740 | How to branch and structure my shop IDs for the group repo. | Git branch commands (`shop-2417740`) and matric-prefix naming format. | Applied my own shop and menu data from Week 6 with `2417740-` prefixes. |
| W10 | 2417740 | How to build Queue Estimator (`useQueueEstimator`, `QueueBadge`, `PrepTimeEditor`), `firestore.rules`, and integrate into `VendorPage.jsx`. | Hook/component scaffolding using `onSnapshot` and `updateDoc`, `firestore.rules` for `vendors`/`orders`, and `VendorPage.jsx` JSX. | Exported `db` in `src/firebase.js`, fixed `useAuth` import path, gated `PrepTimeEditor` with `user?.uid && user.uid === vendor.ownerUid`, and updated `QueueBadge` wording. |
