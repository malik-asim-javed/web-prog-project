import React from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function LogoutButton() {
  const nav = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post("/api/auth/logout");
      localStorage.removeItem("loggedIn");
    } catch (err) {
      console.error("Logout failed", err);
    } finally {
      nav("/login");
    }
  };

  return (
    <button
      onClick={handleLogout}
      className="button is-light"
      style={{ position: "absolute", top: "1rem", left: "1rem", zIndex: 1000 }}
    >
      Log out
    </button>
  );
}
