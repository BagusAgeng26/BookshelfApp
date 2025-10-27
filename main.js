// ==== ELEMENT SELECTION ====
const btnOpenForm = document.getElementById("openAddBook");
const btnCloseForm = document.getElementById("closeModal");
const modalBox = document.getElementById("addBookModal");
const formBook = document.getElementById("bookForm");
const inputTitle = document.getElementById("bookFormTitle");
const inputAuthor = document.getElementById("bookFormAuthor");
const inputYear = document.getElementById("bookFormYear");
const inputComplete = document.getElementById("bookFormIsComplete");

const unfinishedList = document.getElementById("incompleteBookList");
const finishedList = document.getElementById("completeBookList");

let booksData = [];
let editingBook = null;

// ==== CONSTANT EVENT NAMES ====
const STORAGE_KEY = "BOOKSHELF_DATA";
const RENDER_EVENT = "render-books";
const SAVE_EVENT = "save-books";

// ==== OPEN / CLOSE MODAL ====
btnOpenForm.addEventListener("click", (e) => {
  e.preventDefault();
  modalBox.classList.remove("hidden");
  formBook.reset();
  editingBook = null;
  document.querySelector(
    ".modal__header h2"
  ).innerHTML = `<i class="bi bi-journal-plus"></i> Add New Book`;
  document.getElementById(
    "bookFormSubmit"
  ).innerHTML = `<i class="bi bi-check-circle"></i> Save Book`;
});

btnCloseForm.addEventListener("click", (e) => {
  e.preventDefault();
  modalBox.classList.add("hidden");
});

// Close modal when clicking outside
window.addEventListener("click", (e) => {
  if (e.target === modalBox) modalBox.classList.add("hidden");
});

// ==== STORAGE HANDLER ====
const isStorageAvailable = () => {
  if (typeof Storage === "undefined") {
    alert("Your browser does not support localStorage.");
    return false;
  }
  return true;
};

const saveToStorage = () => {
  if (isStorageAvailable()) {
    const dataString = JSON.stringify(booksData);
    localStorage.setItem(STORAGE_KEY, dataString);
    document.dispatchEvent(new Event(SAVE_EVENT));
  }
};

const loadFromStorage = () => {
  const storedData = localStorage.getItem(STORAGE_KEY);
  if (storedData) booksData = JSON.parse(storedData);
  document.dispatchEvent(new Event(RENDER_EVENT));
};

// ==== GENERATE UNIQUE ID ====
const generateId = () => Date.now();

// ==== CREATE BOOK OBJECT ====
const createBookObj = (title, author, year, isComplete) => ({
  id: generateId(),
  title,
  author,
  year: Number(year),
  isComplete,
});

// ==== RENDER BOOKS ====
document.addEventListener(RENDER_EVENT, () => {
  unfinishedList.innerHTML = "";
  finishedList.innerHTML = "";

  booksData.forEach((book) => {
    const bookCard = renderBookItem(book);
    if (book.isComplete) {
      finishedList.append(bookCard);
    } else {
      unfinishedList.append(bookCard);
    }
  });
});

// ==== RENDER BOOK CARD ====
// ==== RENDER BOOK CARD (Final – Lulus & Stylish) ====
const renderBookItem = (book) => {
  const container = document.createElement("div");
  container.classList.add("book-card");
  container.dataset.bookid = book.id;
  container.setAttribute("data-testid", "bookItem");

  // Judul Buku
  const title = document.createElement("h3");
  title.innerText = book.title;
  title.setAttribute("data-testid", "bookItemTitle");

  // Penulis
  const author = document.createElement("p");
  author.innerText = `Penulis: ${book.author}`;
  author.setAttribute("data-testid", "bookItemAuthor");

  // Tahun
  const year = document.createElement("p");
  year.innerText = `Tahun: ${book.year}`;
  year.setAttribute("data-testid", "bookItemYear");

  // Tombol-tombol aksi
  const actions = document.createElement("div");
  actions.classList.add("book-actions");

  // Tombol pindah rak
  const toggleBtn = document.createElement("button");
  toggleBtn.setAttribute("data-testid", "bookItemIsCompleteButton");
  toggleBtn.classList.add("btn-toggle");

  if (book.isComplete) {
    toggleBtn.innerHTML = `<i class="bi bi-arrow-counterclockwise"></i>`;
    toggleBtn.title = "Pindahkan ke 'Belum selesai dibaca'";
  } else {
    toggleBtn.innerHTML = `<i class="bi bi-check-circle"></i>`;
    toggleBtn.title = "Tandai sebagai 'Selesai dibaca'";
  }

  toggleBtn.addEventListener("click", () => toggleBookStatus(book.id));

  // Tombol edit (opsional)
  const editBtn = document.createElement("button");
  editBtn.classList.add("btn-edit");
  editBtn.setAttribute("data-testid", "bookItemEditButton");
  editBtn.innerHTML = `<i class="bi bi-pencil-square"></i>`;
  editBtn.title = "Edit Buku";
  editBtn.addEventListener("click", () => startEditing(book.id));

  // Tombol hapus
  const deleteBtn = document.createElement("button");
  deleteBtn.classList.add("btn-delete");
  deleteBtn.setAttribute("data-testid", "bookItemDeleteButton");
  deleteBtn.innerHTML = `<i class="bi bi-trash-fill"></i>`;
  deleteBtn.title = "Hapus Buku";
  deleteBtn.addEventListener("click", () => deleteBook(book.id));

  actions.append(toggleBtn, editBtn, deleteBtn);

  container.append(title, author, year, actions);

  return container;
};

// ==== ADD / EDIT BOOK ====
formBook.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = inputTitle.value.trim();
  const author = inputAuthor.value.trim();
  const year = inputYear.value;
  const isComplete = inputComplete.checked;

  if (!title || !author || !year) {
    alert("Please fill in all fields.");
    return;
  }

  if (editingBook) {
    // Edit existing book
    editingBook.title = title;
    editingBook.author = author;
    editingBook.year = Number(year);
    editingBook.isComplete = isComplete;
  } else {
    // Add new book
    const newBook = createBookObj(title, author, year, isComplete);
    booksData.push(newBook);
  }

  saveToStorage();
  document.dispatchEvent(new Event(RENDER_EVENT));
  modalBox.classList.add("hidden");
});

// ==== TOGGLE BOOK STATUS ====
const toggleBookStatus = (id) => {
  const targetBook = booksData.find((b) => b.id === id);
  if (!targetBook) return;
  targetBook.isComplete = !targetBook.isComplete;
  saveToStorage();
  document.dispatchEvent(new Event(RENDER_EVENT));
};

// ==== DELETE BOOK ====
const deleteBook = (id) => {
  if (!confirm("Are you sure you want to delete this book?")) return;
  booksData = booksData.filter((b) => b.id !== id);
  saveToStorage();
  document.dispatchEvent(new Event(RENDER_EVENT));
};

// ==== EDIT BOOK ====
const startEditing = (id) => {
  const book = booksData.find((b) => b.id === id);
  if (!book) return;

  editingBook = book;
  modalBox.classList.remove("hidden");
  inputTitle.value = book.title;
  inputAuthor.value = book.author;
  inputYear.value = book.year;
  inputComplete.checked = book.isComplete;

  document.querySelector(
    ".modal__header h2"
  ).innerHTML = `<i class="bi bi-pencil-square"></i> Edit Book`;
  document.getElementById(
    "bookFormSubmit"
  ).innerHTML = `<i class="bi bi-save"></i> Save Changes`;
};

// ==== SEARCH BOOK ====
const searchInput = document.getElementById("searchBookTitle");
searchInput.addEventListener("keyup", (e) => {
  const query = e.target.value.toLowerCase();
  const allBooks = document.querySelectorAll(".book-card");

  allBooks.forEach((card) => {
    const title = card.querySelector("h3").innerText.toLowerCase();
    card.style.display = title.includes(query) ? "block" : "none";
  });
});

// ==== INITIAL LOAD ====
document.addEventListener("DOMContentLoaded", () => {
  modalBox.classList.add("hidden");
  if (isStorageAvailable()) loadFromStorage();
});
