import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./login";
import SignupPage from "./signup";
import MapPage from "./components/MapPage"; // your heatmap + click logic
import { isLoggedIn } from "./auth"; // a simple util that checks the cookie

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route
        path="/"
        element={isLoggedIn() ? <MapPage /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
