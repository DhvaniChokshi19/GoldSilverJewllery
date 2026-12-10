const WISHLIST_KEY = "gsj-wishlist";

let cachedWishlist = null;

const getWishlistSet = () => {
  if (cachedWishlist) return cachedWishlist;
  try {
    const saved = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");
    cachedWishlist = new Set(Array.isArray(saved) ? saved : []);
  } catch {
    cachedWishlist = new Set();
  }
  return cachedWishlist;
};

export const isItemWishlisted = (id) => Boolean(id && getWishlistSet().has(id));

export const toggleWishlistItem = (id) => {
  const set = getWishlistSet();
  let nextState;
  if (set.has(id)) {
    set.delete(id);
    nextState = false;
  } else {
    set.add(id);
    nextState = true;
  }
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Ignore storage quota errors
  }
  return nextState;
};
