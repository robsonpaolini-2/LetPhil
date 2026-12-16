
const WISHLIST_KEY = "mybooks-wishlist";
const MESSAGES_KEY = "mybooks-messages";


function readJSON(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : fallback;
  } catch (error) {
    console.warn(`Could not read "${key}" from storage.`, error);
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Could not save "${key}" to storage.`, error);
    return false;
  }
}


function getWishlist() {
  const list = readJSON(WISHLIST_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveWishlist(list) {
  return writeJSON(WISHLIST_KEY, list);
}

function isInWishlist(id) {
  return getWishlist().some((book) => book.id === id);
}

function addToWishlist(book) {
  const list = getWishlist();
  if (list.some((item) => item.id === book.id)) return;

  list.push({
    id: book.id,
    title: book.title,
    author: book.author,
    year: book.year,
    coverId: book.coverId,
    read: false,
    addedAt: new Date().toISOString(),
  });
  saveWishlist(list);
}

function removeFromWishlist(id) {
  const list = getWishlist().filter((book) => book.id !== id);
  saveWishlist(list);
}

function toggleRead(id) {
  const list = getWishlist().map((book) =>
    book.id === id ? { ...book, read: !book.read } : book
  );
  saveWishlist(list);
}

function getWishlistStats() {
  const list = getWishlist();
  const read = list.filter((book) => book.read).length;
  return { saved: list.length, read: read, unread: list.length - read };
}


function saveContactMessage(message) {
  const messages = readJSON(MESSAGES_KEY, []);
  messages.push({ ...message, sentAt: new Date().toISOString() });
  return writeJSON(MESSAGES_KEY, messages);
}
