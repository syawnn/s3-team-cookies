// Shared setup: The Daily Bite — 2410376
import { doc, runTransaction } from 'firebase/firestore'
import { db } from '../firebase.js'

export async function seedOwnShop(ownerUid) {
  const uid = ownerUid.trim()

  if (!uid || uid.includes('/')) {
    throw new Error('Enter a valid vendor account UID.')
  }

  const response = await fetch('/api/vendors.json')

  if (!response.ok) {
    throw new Error('Could not load vendors.json.')
  }

  const vendors = await response.json()
  const shop = vendors.find(
    (vendor) => vendor.id === '2410376-the-daily-bite'
  )

  if (!shop || !Array.isArray(shop.menu) || shop.menu.length === 0) {
    throw new Error('The Daily Bite or its menu is missing.')
  }

  const ids = shop.menu.map((item) => item.id)

  if (
    ids.some((id) => !id?.startsWith('2410376-') || id.includes('/')) ||
    new Set(ids).size !== ids.length
  ) {
    throw new Error('Menu IDs must be unique and start with 2410376-.')
  }

  const vendorRef = doc(db, 'vendors', shop.id)
  const ownerRef = doc(db, 'users', uid)
  const menuRefs = ids.map((id) =>
    doc(db, 'vendors', shop.id, 'menu', id)
  )

  await runTransaction(db, async (transaction) => {
    const owner = await transaction.get(ownerRef)
    const existingShop = await transaction.get(vendorRef)

    if (!owner.exists() || owner.data().role !== 'vendor') {
      throw new Error('This UID must have an existing vendor profile.')
    }

    if (existingShop.exists()) {
      throw new Error('The shop already exists. No data was overwritten.')
    }

    // Read before writing so existing menu documents are preserved.
    for (const menuRef of menuRefs) {
      const existingItem = await transaction.get(menuRef)

      if (existingItem.exists()) {
        throw new Error('Menu data already exists. No data was overwritten.')
      }
    }

    const { id, menu, ...details } = shop

    transaction.set(vendorRef, {
      ...details,
      ownerUid: uid,
      approved: true,
      prepMinutes: 5,
    })

    menu.forEach(({ id: itemId, ...item }) => {
      transaction.set(
        doc(db, 'vendors', id, 'menu', itemId),
        item
      )
    })
  })

  return shop.menu.length
}