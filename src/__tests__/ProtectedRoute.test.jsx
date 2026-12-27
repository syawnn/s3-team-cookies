import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  MemoryRouter,
  Routes,
  Route,
  useLocation,
} from "react-router";

import ProtectedRoute from "../components/ProtectedRoute.jsx";
import { useAuth } from "../hooks/useAuth.js";

// Test route behaviour without connecting to Firebase.
vi.mock("../hooks/useAuth.js", () => ({
  useAuth: vi.fn(),
}));

// A predictable loading component for the route tests.
vi.mock("../components/Status.jsx", () => ({
  Loading: () => <p role="status">Loading account</p>,
}));

function LoginPageForTest() {
  const location = useLocation();

  return (
    <>
      <p>Login page</p>
      <p>Requested page: {location.state?.from}</p>
    </>
  );
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<LoginPageForTest />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/orders" element={<p>Orders page</p>} />
          <Route path="/cart" element={<p>Cart page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  it.each(["/cart", "/orders"])(
    "redirects guests from %s and remembers the destination",
    (path) => {
      useAuth.mockReturnValue({
        user: null,
        loading: false,
      });

      renderAt(path);

      expect(screen.getByText("Login page")).toBeInTheDocument();

      expect(
        screen.getByText(`Requested page: ${path}`)
      ).toBeInTheDocument();
    }
  );

  it("shows orders to a signed-in user", () => {
    useAuth.mockReturnValue({
      user: { uid: "student-test" },
      loading: false,
    });

    renderAt("/orders");

    expect(screen.getByText("Orders page")).toBeInTheDocument();
    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
  });

  it("waits for authentication before redirecting", () => {
    useAuth.mockReturnValue({
      user: null,
      loading: true,
    });

    renderAt("/orders");

    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading account"
    );

    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
    expect(screen.queryByText("Orders page")).not.toBeInTheDocument();
  });
});