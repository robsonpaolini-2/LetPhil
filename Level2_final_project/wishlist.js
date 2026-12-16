

const wishlistGrid = document.getElementById("wishlist-grid");
const emptyState = document.getElementById("wishlist-empty");
const statSaved = document.getElementById("stat-saved");
const statRead = document.getElementById("stat-read");
const statUnread = document.getElementById("stat-unread");


function renderStats() {
  const stats = getWishlistStats();
  statSaved.textContent = stats.saved;
  statRead.textContent = stats.read;
  statUnread.textContent = stats.unread;
}

function createWishlistCard(book) {
  const card = document.createElement("article");
  card.className = "book-card";
  if (book.read) card.classList.add("is-read");

 
  const status = document.createElement("span");
  status.className = `status-badge ${book.read ? "status-read" : "status-unread"}`;
  status.textContent = book.read ? "Read" : "Unread";

  const info = createBookInfo(book);
  info.append(status);

  
  const actions = document.createElement("div");
  actions.className = "card-actions";

  const readButton = document.createElement("button");
  readButton.type = "button";
  readButton.className = book.read ? "btn btn-outline" : "btn btn-primary";
  readButton.textContent = book.read ? "Mark unread" : "Mark read";
  readButton.dataset.action = "toggle-read";
  readButton.dataset.bookId = book.id;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "btn btn-ghost";
  removeButton.textContent = "Remove";
  removeButton.dataset.action = "remove";
  removeButton.dataset.bookId = book.id;
  removeButton.setAttribute("aria-label", `Remove ${book.title} from wishlist`);

  actions.append(readButton, removeButton);
  card.append(createCover(book), info, actions);
  return card;
}

function renderWishlist() {
  const books = getWishlist();

  wishlistGrid.replaceChildren(...books.map(createWishlistCard));
  emptyState.hidden = books.length > 0; 
  wishlistGrid.hidden = books.length === 0;
  renderStats();
}

wishlistGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = button.dataset.bookId;

  if (button.dataset.action === "toggle-read") {
    toggleRead(id);
  } else if (button.dataset.action === "remove") {
    removeFromWishlist(id);
  }

  renderWishlist();
});


window.addEventListener("storage", (event) => {
  if (event.key === WISHLIST_KEY) renderWishlist();
});

renderWishlist();
