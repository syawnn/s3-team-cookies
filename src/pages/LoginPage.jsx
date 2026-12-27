import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router";

import { useAuth } from "../hooks/useAuth.js";
import { useOnlineStatus } from "../hooks/useOnlineStatus.js";
import { authErrorMessage } from "../authErrors.js";

function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const online = useOnlineStatus();

  const navigate = useNavigate();
  const location = useLocation();
  const goTo = location.state?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy) return;

    if (!online) {
      setError("You need a connection to log in.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await login(email, password);
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    if (busy) return;

    if (!online) {
      setError("You need a connection to log in.");
      return;
    }

    setError("");
    setBusy(true);

    try {
      await loginWithGoogle();
      navigate(goTo, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-page">
      <form className="card form" onSubmit={handleSubmit}>
        <h2>Log in</h2>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          disabled={busy}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={busy}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {!online && (
          <p className="muted" role="status">
            You need a connection to log in.
          </p>
        )}

        {online && error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn"
          disabled={busy || !online}
        >
          {busy ? "Logging in…" : "Log in"}
        </button>

        <button
          type="button"
          className="btn btn-outline"
          disabled={busy || !online}
          onClick={handleGoogle}
        >
          Continue with Google
        </button>

        <p className="muted">
          No account?{" "}
          <Link to="/register" state={location.state}>
            Register
          </Link>
        </p>
      </form>
    </section>
  );
}

export default LoginPage;