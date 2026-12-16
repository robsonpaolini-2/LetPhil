
const THEME_KEY = "mybooks-theme";
const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;
  } catch (error) {
    
  }
  const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return systemPrefersDark ? "dark" : "light";
}

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  if (themeToggle) {
    const label = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
    themeToggle.setAttribute("aria-label", label);
  }
}

function toggleTheme() {
  const newTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(newTheme);
  try {
    localStorage.setItem(THEME_KEY, newTheme);
  } catch (error) {
    
  }
}


applyTheme(getInitialTheme());
if (themeToggle) themeToggle.addEventListener("click", toggleTheme);



const OPEN_LIBRARY = "https://openlibrary.org";


function getCoverUrl(coverId, size = "M") {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}


function createCover(book) {
  const cover = document.createElement("div");
  cover.className = "book-cover";

  if (book.coverId) {
    const img = document.createElement("img");
    img.src = getCoverUrl(book.coverId);
    img.alt = `Cover of ${book.title}`;
    img.loading = "lazy"; 

    img.addEventListener("error", () => {
      cover.replaceChildren(createPlaceholder());
    });
    cover.append(img);
  } else {
    cover.append(createPlaceholder());
  }
  return cover;
}

function createPlaceholder() {
  const span = document.createElement("span");
  span.textContent = "📖";
  span.setAttribute("aria-hidden", "true");
  return span;
}

function createBookInfo(book) {
  const info = document.createElement("div");
  info.className = "book-info";

  const title = document.createElement("h3");
  title.className = "book-title";
  title.textContent = book.title;
  title.title = book.title;

  const meta = document.createElement("p");
  meta.className = "book-meta";
  meta.textContent = book.year ? `${book.author} · ${book.year}` : book.author;

  info.append(title, meta);
  return info;
}


const searchForm = document.getElementById("search-form");

if (searchForm) {
  const searchInput = document.getElementById("book-title");
  const searchStatus = document.getElementById("search-results");
  const searchGrid = document.getElementById("search-grid");

  const recommendForm = document.getElementById("recommend-form");
  const genreSelect = document.getElementById("genre");
  const recommendStatus = document.getElementById("recommend-status");
  const recommendGrid = document.getElementById("recommend-results");


  
  function fromSearchResult(doc) {
    return {
      id: doc.key,
      title: doc.title || "Untitled",
      author: doc.author_name ? doc.author_name[0] : "Unknown author",
      year: doc.first_publish_year || null,
      coverId: doc.cover_i || null,
    };
  }

  
  function fromSubjectWork(work) {
    return {
      id: work.key,
      title: work.title || "Untitled",
      author: work.authors && work.authors.length ? work.authors[0].name : "Unknown author",
      year: work.first_publish_year || null,
      coverId: work.cover_id || null,
    };
  }


  
  function updateWishlistButton(button, saved) {
    button.textContent = saved ? "Saved" : "Add to wishlist";
    button.classList.toggle("btn-saved", saved);
    button.classList.toggle("btn-outline", !saved);
    button.setAttribute("aria-pressed", String(saved));
    button.title = saved ? "Click to remove from wishlist" : "";
  }

  function createWishlistButton(book) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-wishlist";
    updateWishlistButton(button, isInWishlist(book.id));

    
    button.addEventListener("click", () => {
      if (isInWishlist(book.id)) {
        removeFromWishlist(book.id);
      } else {
        addToWishlist(book);
      }
      
      refreshButtonsFor(book.id);
    });

    button.dataset.bookId = book.id;
    return button;
  }

  function refreshButtonsFor(id) {
    const saved = isInWishlist(id);
    document.querySelectorAll(".btn-wishlist").forEach((btn) => {
      if (btn.dataset.bookId === id) updateWishlistButton(btn, saved);
    });
  }

  function createBookCard(book) {
    const card = document.createElement("article");
    card.className = "book-card";
    card.append(createCover(book), createBookInfo(book), createWishlistButton(book));
    return card;
  }

  function renderBooks(grid, books) {
    grid.replaceChildren(...books.map(createBookCard));
  }

  
  function setLoading(form, isLoading) {
    const button = form.querySelector("button[type='submit']");
    button.disabled = isLoading;
    button.classList.toggle("is-loading", isLoading);
  }


  async function searchBooks(title) {
    
    const url =
      `${OPEN_LIBRARY}/search.json?title=${encodeURIComponent(title)}` +
      `&fields=key,title,author_name,first_publish_year,cover_i&limit=12`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    return data.docs.map(fromSearchResult);
  }

  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault(); 
    const title = searchInput.value.trim();
    if (!title) return;

    setLoading(searchForm, true);
    searchStatus.textContent = "Searching…";
    searchGrid.replaceChildren();

    try {
      const books = await searchBooks(title);
      if (books.length === 0) {
        searchStatus.textContent = `No books found for "${title}". Try another title.`;
      } else {
        searchStatus.textContent = `${books.length} result${books.length > 1 ? "s" : ""} for "${title}".`;
        renderBooks(searchGrid, books);
      }
    } catch (error) {
      console.error(error);
      searchStatus.textContent = "Something went wrong. Check your connection and try again.";
    } finally {
      setLoading(searchForm, false); 
    }
  });


  async function getBooksByGenre(genre) {
    const url = `${OPEN_LIBRARY}/subjects/${encodeURIComponent(genre)}.json?limit=8`;

    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    return data.works.map(fromSubjectWork);
  }

  recommendForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const genre = genreSelect.value;
    const genreName = genreSelect.options[genreSelect.selectedIndex].text;

    setLoading(recommendForm, true);
    recommendStatus.textContent = `Finding ${genreName} books…`;
    recommendGrid.replaceChildren();

    try {
      const books = await getBooksByGenre(genre);
      if (books.length === 0) {
        recommendStatus.textContent = `No ${genreName} books found right now.`;
      } else {
        recommendStatus.textContent = `Popular in ${genreName}:`;
        renderBooks(recommendGrid, books);
      }
    } catch (error) {
      console.error(error);
      recommendStatus.textContent = "Could not load recommendations. Please try again.";
    } finally {
      setLoading(recommendForm, false);
    }
  });
}
