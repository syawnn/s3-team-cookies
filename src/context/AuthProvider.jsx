// Shared authentication and user profiles
// Owner: 2410376

import { useEffect, useState } from "react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";

import { auth } from "../firebase.js";
import { AuthContext } from "./auth-context.js";

import {
  ensureUserProfile,
  subscribeToProfile,
} from "../services/users.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roleError, setRoleError] = useState(null);

  useEffect(() => {
    let session = 0;
    let stopProfile = () => {};

    function handleOnline() {
      const currentUser = auth.currentUser;

      if (currentUser) {
        void ensureUserProfile(currentUser).catch((error) => {
        console.warn("Could not prepare profile after reconnecting:", error);
        });
      }
    }

    window.addEventListener("online", handleOnline);

    const stopAuth = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        const currentSession = ++session;

        stopProfile();
        stopProfile = () => {};

        setUser(firebaseUser);
        setProfile(null);
        setRole(null);
        setRoleError(null);
        setLoading(true);

        if (!firebaseUser) {
          setLoading(false);
          return;
        }

        try {
          await ensureUserProfile(firebaseUser);

          // Ignore results from a previous login session.
          if (currentSession !== session) return;

          stopProfile = subscribeToProfile(
            firebaseUser.uid,
            (nextProfile) => {
              if (currentSession !== session) return;

              const nextRole = nextProfile?.role;
              const validRole = [
                "student",
                "vendor",
                "admin",
              ].includes(nextRole);

              setProfile(nextProfile);
              setRole(validRole ? nextRole : null);
              setRoleError(
                validRole
                  ? null
                  : "Your account role is missing or invalid."
              );
              setLoading(false);
            },
            (error) => {
              if (currentSession !== session) return;

              console.error(
                "Could not read user profile:",
                error
              );

              setProfile(null);
              setRole(null);
              setRoleError(
                "Could not load your account role. Please log in again."
              );
              setLoading(false);
            }
          );
        } catch (error) {
          if (currentSession !== session) return;

          console.error(
            "Could not prepare user profile:",
            error
          );

          setProfile(null);
          setRole(null);
          setRoleError(
            validRole
              ? null
              : !nextProfile && !navigator.onLine
                ? "Your account profile is not saved on this device. Connect online once to load it."
                : "Your account role is missing or invalid."
          );
          setLoading(false);
        }
      }
    );

    return () => {
      session++;
      stopAuth();
      stopProfile();
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    await updateProfile(credential.user, {
      displayName: name,
    });

    // Save the name even if the auth listener ran before
    // updateProfile finished.
    await ensureUserProfile(credential.user, name);

    setUser((currentUser) =>
      currentUser?.uid === credential.user.uid
        ? { ...currentUser, displayName: name }
        : currentUser
    );
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider());
  }

  function logout() {
    return signOut(auth);
  }

  const value = {
    user,
    profile,
    role,
    loading,
    roleError,
    register,
    login,
    loginWithGoogle,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}