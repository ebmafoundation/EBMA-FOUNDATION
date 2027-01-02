import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function Login() {
  const { status, busy, error, login } = useAuthStore();
  const [visible, setVisible] = useState(false);
  const { state } = useLocation();

  if (status === "authenticated") {
    const destination = ["/resources", "/subscribers", "/donors"].includes(state?.from) ? state.from : "/blogs";
    return <Navigate replace to={destination} />;
  }

  function submit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    login(data.get("email"), data.get("password"));
  }

  return (
    <main className="flex min-h-dvh items-start justify-center px-4 py-[10vh]">
      <section className="panel w-full max-w-sm sm:p-8">
        <img className="mx-auto h-20 object-contain" src="/logo.png" alt="EBMA Foundation" />
        <h1 className="mb-6 mt-3 text-center text-2xl font-semibold tracking-tight">Admin sign in</h1>
        <form onSubmit={submit} className="space-y-5">
          <label className="field">
            Email
            <input type="email" name="email" autoComplete="username" required />
          </label>
          <div>
            <label className="field" htmlFor="password">Password</label>
            <div className="relative mt-1.5">
              <input id="password" className="pr-16" type={visible ? "text" : "password"} name="password"
                required autoComplete="current-password" />
              <button type="button" className="absolute inset-y-0 right-0 px-3 text-sm font-semibold text-teal-800"
                aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
                {visible ? "Hide" : "Show"}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="error">{error}</p>}
          <button disabled={busy} className="primary w-full">{busy ? "Signing in…" : "Sign in"}</button>
        </form>
      </section>
    </main>
  );
}
