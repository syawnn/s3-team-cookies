# CampusEats — Team Cookies

**BICS 3301:** Cross-Platform Software Development  
**Section:** 3  
**Group:** 6  
**Repository:** `s3-team-cookies`

## About

A group food-ordering app where students can browse shops, view menus and place orders.

Base app: CampusEats Week 5 starter.

## Group Members

| Matric | Shop | Feature | Branch | Folder |
|---|---|---|---|---|
| 2410376 | The Daily Bite | Ratings and reviews | `feature-reviews` | `src/features/reviews/` |
| 2417740 | Mamak Mia | Queue estimator | `feature-queue-estimator` | `src/features/queue-estimator/` |
| 2415896 | Minha Cafe | Vendor insights | `feature-vendorInsights` | `src/features/vendorInsights/` |
| 2413672 | Ivory Cafe | Favourites | `feature-favourites` | `src/features/favourites/` |
| 2415644 | Arest Cafe | Halal and Allergens | `feature-halal-allergens` | `src/features/halal-allergens/` |

## Run Locally

1. Run `npm install`.
2. Copy `.env.example` to `.env.local`.
3. Add the shared group's Firebase configuration privately.
4. Run `npm run dev`.

## Group Workflow

Create a branch for each change, commit with your matric number, push your branch and open a pull request.

A groupmate reviews the changes before merging.

## Firebase

Firebase project: `s3-team-cookies`

## Live Website

https://s3-team-cookies.web.app

## Offline Behaviour (v1.1)

| Feature | Cache name / Storage | Strategy / Offline behaviour | Owner |
|---|---|---|---|
| Queue Estimator data | `queue-estimator-data` | StaleWhileRevalidate | 2417740 |
| Queue Estimator screen | Firestore cache | Saved copy, writes queued | 2417740 |
| Halal & Allergens data | `halal-allergens-data-2415644` | StaleWhileRevalidate | 2415644 |
| Halal & Allergens screen | Firestore cache + Workbox | Saved data available offline | 2415644 |
| Favourites help text | favourites-data | StaleWhileRevalidate | 2413672 |
| Favourites box | Firestore cache | Shows the saved list and a cache notice offline | 2413672 |

## Shared PWA Setup

- The service worker caches the app shell for offline loading.
- Firestore keeps previously loaded data on this device.
- An offline banner explains when a connection is unavailable.
- Login, registration, checkout and student order changes require a connection.
- Each member documents their feature's caching and offline behaviour separately.

### Checks Completed

- 25 automated tests passed.
- Production build passed.
- Manifest icons loaded successfully.
- Service worker activated and running.
- Saved orders remained visible offline.
- Checkout and student order controls were disabled offline.

---

## Ratings and Reviews PWA — 2410376

| Data | Storage / Strategy | Offline Behaviour |
|---|---|---|
| Ratings guide JSON | Service worker: StaleWhileRevalidate; cache `ratings-guide-2410376`; maximum 1 entry, 30 days | Previously loaded guide remains available offline. |
| Reviews | Firestore persistent local cache | Previously loaded reviews remain readable with a saved-data notice. |
| Review saves and deletions | Firestore queued writes | Changes appear locally and show a waiting-to-sync message until confirmed after reconnection. |

Manual checks passed: offline review save, offline deletion, reconnection sync, and cached guide after offline refresh.

---

## Halal & Allergens PWA — 2415644

### Feature Overview

The Halal & Allergens feature allows vendors to manage halal status and allergen information for their menu items.

Customers can view Halal status and allergen information, while vendors can update the information through the CampusEats application.

### Files Implemented

| File | Purpose |
|---|---|
| `public/data/halal-allergens.json` | Stores Halal status descriptions and common allergen options. |
| `src/features/halal-allergens/useHalalAllergens.js` | Fetches Halal and allergen data from the JSON file. |
| `src/features/halal-allergens/AllergenFilter.jsx` | Allows customers to filter menu items based on allergens they want to avoid. |
| `src/features/halal-allergens/HalalAllergenEditor.jsx` | Allows vendors to update Halal status and allergen information. |
| `src/features/halal-allergens/AllergenBadges.jsx` | Displays Halal status and allergen badges for menu items. |

### Offline Caching Strategy

| Data | Storage / Strategy | Offline Behaviour |
|---|---|---|
| Halal and allergen reference data | Workbox runtime cache: `halal-allergens-data-2415644`; StaleWhileRevalidate | Previously cached JSON data remains accessible offline. |
| Halal and allergen options | Cached JSON file: `/data/halal-allergens.json` | Halal status descriptions and nine common allergen options remain available from the cached response. |
| Vendor-specific Halal and allergen information | Firestore offline cache | Previously loaded information can be accessed using Firestore's offline cache. |
| Halal and allergen updates | Firestore `updateDoc()` | Offline writes can be queued locally and synchronised when connectivity returns, subject to Firestore configuration and security rules. |

### Caching Implementation

The Halal & Allergens JSON file uses the Workbox `StaleWhileRevalidate` strategy.

- Previously cached data is returned immediately when available.
- Workbox checks for an updated response in the background.
- Updated data is stored in the runtime cache for subsequent visits.
- The dedicated cache name is `halal-allergens-data-2415644`.

### Manual Testing

The following checks were performed:

- Production build completed successfully.
- Service worker registered, activated and running.
- Halal & Allergens JSON file successfully stored in Cache Storage.
- Dedicated runtime cache created.
- Halal status dropdown remained accessible offline.
- All nine allergen options remained visible offline.
- Previously selected allergen options remained displayed offline.
- Halal & Allergens editor remained accessible during offline testing.