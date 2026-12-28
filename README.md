# CampusEats — Team Cookies

BICS 3301: Cross-Platform Software Development  
Section: 3  
Group: 6  
Repository: s3-team-cookies

## About

A group food-ordering app where students can browse shops,
view menus and place orders.

Base app: CampusEats Week 5 starter.

## Group Members

| Matric  | Shop      | Feature         | Branch                    | Folder                          |
| ------- | --------- | --------------- | ------------------------- | ------------------------------- |
| 2410376 | The Daily Bite | Ratings and reviews | `feature-reviews` | `src/features/reviews/` |  
| 2417740 | Mamak Mia | Queue estimator | `feature-queue-estimator` | `src/features/queue-estimator/` |
| 2415896 | Minha Cafe | Vendor insights | `feature-vendorInsights` | `src/features/vendorInsights/` |
| 2413672 | Ivory Cafe | Favourites | `feature-favourites` | `src/features/favourites/` |
| 2415644 | Arest Cafe | Halal and Allergens | 'feature-halal-allergens' | 'src/features/halal-allergens/' |

## Run Locally

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add the shared group's Firebase configuration privately.
4. Run `npm run dev`.

## Group Workflow

Create a branch for each change, commit with your matric number,
push your branch and open a pull request.
A groupmate reviews the changes before merging.

## Firebase 

Firebase project: s3-team-cookies

## Live Website

https://s3-team-cookies.web.app

## Offline behaviour (v1.1)

| Queue Estimator data | queue-estimator-data | StaleWhileRevalidate | 2417740 |
| Queue Estimator screen | Firestore cache | Saved copy, writes queued | 2417740 |

## Shared PWA setup

- The service worker caches the app shell for offline loading.
- Firestore keeps previously loaded data on this device.
- An offline banner explains when a connection is unavailable.
- Login, registration, checkout and student order changes require a connection.
- Each member documents their feature’s caching and offline behaviour separately.

### Checks completed

- 25 automated tests passed.
- Production build passed.
- Manifest icons loaded successfully.
- Service worker activated and running.
- Saved orders remained visible offline.
- Checkout and student order controls were disabled offline.


## Ratings and Reviews PWA — 2410376

| Data | Storage / strategy | Offline behaviour |
| --- | --- | --- |
| Ratings guide JSON | Service worker: StaleWhileRevalidate; cache ratings-guide-2410376; maximum 1 entry, 30 days | Previously loaded guide remains available offline. |
| Reviews | Firestore persistent local cache | Previously loaded reviews remain readable with a saved-data notice. |
| Review saves and deletions | Firestore queued writes | Changes appear locally and show a waiting-to-sync message until confirmed after reconnection. |

Manual checks passed: offline review save, offline deletion, reconnection sync, and cached guide after offline refresh.