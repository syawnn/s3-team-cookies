import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import {
  doc,
  runTransaction,
  onSnapshot,
} from 'firebase/firestore'
import { auth, db } from '../firebase.js'
import { AuthContext } from './auth-context.js'

// Shared group setup — 2410376
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  const [loading, setLoading] = useState(true)
  const [roleError, setRoleError] = useState(null)

  useEffect(() => {
    let session = 0
    let stopProfile = () => {}

    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      const currentSession = ++session

      stopProfile()
      stopProfile = () => {}

      setUser(firebaseUser)
      setRole(null)
      setRoleError(null)
      setLoading(true)

      if (!firebaseUser) {
        setLoading(false)
        return
      }

      const profileRef = doc(db, 'users', firebaseUser.uid)

      try {
        // Create missing profiles without overwriting existing roles.
        await runTransaction(db, async (transaction) => {
          const snapshot = await transaction.get(profileRef)

          if (!snapshot.exists()) {
            transaction.set(profileRef, {
              role: 'student',
            })
          }
        })

        // Ignore results belonging to a previous login session.
        if (currentSession !== session) return

        stopProfile = onSnapshot(
          profileRef,
          (snapshot) => {
            if (currentSession !== session) return

            const nextRole = snapshot.data()?.role
            const validRole = ['student', 'vendor', 'admin'].includes(nextRole)

            setRole(validRole ? nextRole : null)
            setRoleError(
              validRole ? null : 'Your account role is missing or invalid.'
            )
            setLoading(false)
          },
          (error) => {
            if (currentSession !== session) return

            console.error('Could not read account role:', error)
            setRole(null)
            setRoleError('Could not load your account role. Please log in again.')
            setLoading(false)
          }
        )
      } catch (error) {
        if (currentSession !== session) return

        console.error('Could not prepare user profile:', error)
        setRole(null)
        setRoleError('Could not load your account role. Please log in again.')
        setLoading(false)
      }
    })

    return () => {
      session++
      stopAuth()
      stopProfile()
    }
  }, [])

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    )

    await updateProfile(credential.user, { displayName: name })

    setUser((currentUser) =>
      currentUser?.uid === credential.user.uid
        ? { ...currentUser, displayName: name }
        : currentUser
    )
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  function logout() {
    return signOut(auth)
  }

  const value = {
    user,
    role,
    loading,
    roleError,
    register,
    login,
    loginWithGoogle,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}