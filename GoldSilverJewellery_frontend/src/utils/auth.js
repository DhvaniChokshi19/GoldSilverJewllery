const AUTH_EVENT = "gsj-auth-change";

export const getAuthSession = () => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");
    const isLoggedIn = Boolean(token) || localStorage.getItem("isLoggedIn") === "true";
    return { isLoggedIn, user: user || {} };
  } catch {
    return { isLoggedIn: false, user: {} };
  }
};

export const saveAuthSession = ({ token, user }) => {
  if (token) localStorage.setItem("token", token);
  if (user) localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("isLoggedIn", "true");
  window.dispatchEvent(new Event(AUTH_EVENT));
};

export const clearAuthSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("isLoggedIn");
  window.dispatchEvent(new Event(AUTH_EVENT));
};

export const subscribeAuthChange = (callback) => {
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
};
