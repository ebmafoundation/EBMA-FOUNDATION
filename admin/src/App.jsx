import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./component/ProtectedRoute";
import Login from "./pages/Login";
import Blogs from "./pages/Blogs";
import Resources from "./pages/Resources";
import Subscribers from "./pages/Subscribers";
import Doner from "./pages/Doner";
import { useAuthStore } from "./store/authStore";

function App() {
  const { status, error, checkSession } = useAuthStore();
  useEffect(() => { checkSession(); }, [checkSession]);

  if (status === "checking" || status === "unavailable") {
    return (
      <main className="grid min-h-dvh place-items-center p-5">
        <div className="panel text-center">
          {status === "checking" ? <p role="status">Checking your session…</p> : (
            <>
              <p role="alert">{error}</p>
              <button className="primary mt-4" onClick={checkSession}>Try again</button>
            </>
          )}
        </div>
      </main>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/subscribers" element={<Subscribers />} />
          <Route path="/donors" element={<Doner />} />
          <Route path="*" element={<Navigate to="/blogs" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
