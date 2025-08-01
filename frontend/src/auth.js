export function isLoggedIn() {
  return localStorage.getItem("loggedIn") === "1";
}
