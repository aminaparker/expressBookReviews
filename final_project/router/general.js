const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


const doesExist = (username) => {
  return users.some((user) => user.username === username);
};

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  if (doesExist(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res.status(201).json({ message: "User successfully registered. Now you can login" });
});

// Helper using Promise for ISBN lookup (Task 11)
const getBookByIsbnAsync = (isbn) => {
  return new Promise((resolve, reject) => {
    const book = books[isbn];
    if (book) {
      resolve(book);
    } else {
      reject(new Error('Book not found'));
    }
  });
};
// Helper using Promise for title lookup (Task 13)
const getBooksByTitleAsync = (title) => {
  return new Promise((resolve, reject) => {
    const keys = Object.keys(books);
    const matchingBooks = [];

    for (const key of keys) {
      if (books[key].title === title) {
        matchingBooks.push(books[key]);
      }
    }

    if (matchingBooks.length > 0) {
      resolve(matchingBooks);
    } else {
      reject(new Error('No books found for this title'));
    }
  });
};
// Helper using Promise for author lookup (Task 12)
const getBooksByAuthorAsync = (author) => {
  return new Promise((resolve, reject) => {
    const keys = Object.keys(books);
    const matchingBooks = [];

    for (const key of keys) {
      if (books[key].author === author) {
        matchingBooks.push(books[key]);
      }
    }

    if (matchingBooks.length > 0) {
      resolve(matchingBooks);
    } else {
      reject(new Error('No books found for this author'));
    }
  });
};
// Helper using Promise for book list (Task 10)
const fetchBooksAsync = () => {
  return new Promise((resolve, reject) => {
    if (books) {
      resolve(books);
    } else {
      reject(new Error('Books list is unavailable'));
    }
  });
};
// Get the book list available in the shop (Task 10: async/await)
public_users.get('/', async function (req, res) {
  try {
    const bookList = await fetchBooksAsync();
    return res.status(200).send(JSON.stringify({ books: bookList }, null, 4));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Get book details based on ISBN (Task 11: async/await)
public_users.get('/isbn/:isbn', async function (req, res) {
  const isbn = req.params.isbn;
  try {
    const book = await getBookByIsbnAsync(isbn);
    return res.status(200).json(book);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});
// Get book details based on author (Task 12: async/await)
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const matchingBooks = await getBooksByAuthorAsync(author);
    return res.status(200).json(matchingBooks);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Get all books based on title (Task 13: async/await)
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const matchingBooks = await getBooksByTitleAsync(title);
    return res.status(200).json(matchingBooks);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});
// Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  const book = books[isbn];

  if (book) {
    return res.status(200).json(book.reviews);
  }
  return res.status(404).json({ message: 'Book not found' });
});
module.exports.general = public_users;
