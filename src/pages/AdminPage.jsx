// Shared group setup — 2410376
import { useState } from 'react'
import { doc, runTransaction } from 'firebase/firestore'
import { db } from '../firebase.js'
import PendingShopApplications from '../components/PendingShopApplications.jsx'

function AdminPage() {
  const [uid, setUid] = useState('')
  const [selectedRole, setSelectedRole] = useState('vendor')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSave(event) {
    event.preventDefault()

    const targetUid = uid.trim()
    if (!targetUid) {
      setError('Enter the user UID.')
      return
    }

    setSaving(true)
    setMessage('')
    setError('')

    try {
      const profileRef = doc(db, 'users', targetUid)

      await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(profileRef)

        if (!snapshot.exists()) {
          throw new Error(
            'Profile not found. Ask this user to log in to the updated app first.'
          )
        }

        if (snapshot.data().role === 'admin') {
          throw new Error('This page cannot change an admin account.')
        }

        transaction.update(profileRef, {
          role: selectedRole,
        })
      })

      setMessage(`Role for ${targetUid} changed to ${selectedRole}.`)
    } catch (err) {
      setError(err.message || 'Could not update the role.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <PendingShopApplications />

      <h2 className="section-title">Account roles</h2>

      <p>
        Copy the member’s UID from Firebase Authentication.
        Check that it belongs to the correct account before saving.
      </p>

      <form onSubmit={handleSave} className="card">
        <p>
          <label htmlFor="member-uid">Member UID</label>
          <input
            id="member-uid"
            value={uid}
            onChange={(event) => setUid(event.target.value)}
            disabled={saving}
            required
          />
        </p>

        <p>
          <label htmlFor="member-role">Role</label>
          <select
            id="member-role"
            value={selectedRole}
            onChange={(event) => setSelectedRole(event.target.value)}
            disabled={saving}
          >
            <option value="vendor">Vendor</option>
            <option value="student">Student</option>
          </select>
        </p>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save role'}
        </button>

        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
      </form>
    </section>
  )
}

export default AdminPage