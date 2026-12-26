// Shared setup: The Daily Bite — 2410376
import { useState } from 'react'
import { seedOwnShop } from '../services/seedOwnShop.js'

function SeedOwnShopPage() {
  const [ownerUid, setOwnerUid] = useState('')
  const [itemCount, setItemCount] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function checkMenu() {
    setBusy(true)
    setError('')
    setMessage('')
    setItemCount(null)

    try {
      const response = await fetch('/api/vendors.json')

      if (!response.ok) {
        throw new Error('Could not load vendors.json.')
      }

      const vendors = await response.json()
      const shop = vendors.find(
        (vendor) => vendor.id === '2410376-the-daily-bite'
      )

      if (!shop || !Array.isArray(shop.menu)) {
        throw new Error('The Daily Bite menu was not found.')
      }

      setItemCount(shop.menu.length)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function handleSeed(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    try {
      const count = await seedOwnShop(ownerUid)
      setMessage(`Created The Daily Bite with ${count} menu items.`)
      setItemCount(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card">
      <h2 className="section-title">Set up The Daily Bite</h2>

      <button type="button" onClick={checkMenu} disabled={busy}>
        Check menu first
      </button>

      {itemCount !== null && (
        <p>
          Found {itemCount} menu items.
          {itemCount !== 19 && ' Expected 19. Update the menu before seeding.'}
        </p>
      )}

      <form onSubmit={handleSeed}>
        <p>
          <label htmlFor="shop-owner">Vendor account UID</label>
          <input
            id="shop-owner"
            value={ownerUid}
            onChange={(event) => setOwnerUid(event.target.value)}
            disabled={busy}
            required
          />
        </p>

        <p>Use your regular vendor account’s UID.</p>

        <button
          type="submit"
          disabled={busy || itemCount !== 19 || !ownerUid.trim()}
        >
          {busy ? 'Working...' : 'Create shop and menu'}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export default SeedOwnShopPage