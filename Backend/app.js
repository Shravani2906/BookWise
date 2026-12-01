
const express = require("express");
const cors = require("cors");
const db = require("./Database/Database");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Get all mock users
app.get("/api/users", (req, res) => {
  const users = db.prepare(
    "SELECT user_id, user_name, role FROM Users"
  ).all();

  res.json(users);
});

// Get all books and search by title or author
app.get("/api/books", (req, res) => {
  const search = req.query.search || "";

  const books = db.prepare(`
    SELECT * FROM Books
    WHERE book_name LIKE ? OR author_name LIKE ?
    ORDER BY book_name
  `).all(`%${search}%`, `%${search}%`);

  res.json(books);
});

// Get active loans for a member
app.get("/api/loans", (req, res) => {
  const userId = Number(req.query.userId);

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  const loans = db.prepare(`
    SELECT
      br.record_id,
      b.book_name,
      b.author_name,
      br.issued_date,
      br.due_date,
      CASE
        WHEN br.due_date < date('now') THEN 1
        ELSE 0
      END AS is_overdue
    FROM BorrowRecords br
    JOIN Books b ON br.book_id = b.book_id
    WHERE br.user_id = ? AND br.return_date IS NULL
    ORDER BY br.due_date
  `).all(userId);

  res.json(loans);
});

// Get all active loans (librarian only)
app.get("/api/librarian/loans", (req, res) => {
  const librarianId = Number(req.query.librarianId);

  const librarian = db.prepare(`
    SELECT * FROM Users
    WHERE user_id = ? AND role = 'librarian'
  `).get(librarianId);

  if (!librarian) {
    return res.status(403).json({ message: "Librarian access required" });
  }

  const loans = db.prepare(`
    SELECT
      br.record_id,
      b.book_name,
      b.author_name,
      u.user_name AS member_name,
      br.issued_date,
      br.due_date,
      CASE
        WHEN br.due_date < date('now') THEN 1
        ELSE 0
      END AS is_overdue
    FROM BorrowRecords br
    JOIN Books b ON br.book_id = b.book_id
    JOIN Users u ON br.user_id = u.user_id
    WHERE br.return_date IS NULL
    ORDER BY br.due_date
  `).all();

  res.json(loans);
});

// Borrow a book
app.post("/api/loans", (req, res) => {
  const { userId, bookId } = req.body;

  const member = db.prepare(`
    SELECT * FROM Users
    WHERE user_id = ? AND role = 'member'
  `).get(userId);

  if (!member) {
    return res.status(403).json({ message: "Only members can borrow books" });
  }

  const borrowBook = db.transaction(() => {
    const activeLoans = db.prepare(`
      SELECT COUNT(*) AS count
      FROM BorrowRecords
      WHERE user_id = ? AND return_date IS NULL
    `).get(userId).count;

    if (activeLoans >= 3) {
      throw new Error("A member can have a maximum of 3 active loans");
    }

    const book = db.prepare(
      "SELECT * FROM Books WHERE book_id = ?"
    ).get(bookId);

    if (!book) {
      throw new Error("Book not found");
    }

    if (book.available_copies <= 0) {
      throw new Error("No copies of this book are currently available");
    }

    const issuedDate = new Date();
    const dueDate = new Date();
    dueDate.setUTCDate(dueDate.getUTCDate() + 14);

    const issued = issuedDate.toISOString().slice(0, 10);
    const due = dueDate.toISOString().slice(0, 10);

    db.prepare(`
      INSERT INTO BorrowRecords
      (book_id, user_id, issued_date, due_date)
      VALUES (?, ?, ?, ?)
    `).run(bookId, userId, issued, due);

    db.prepare(`
      UPDATE Books
      SET available_copies = available_copies - 1
      WHERE book_id = ? AND available_copies > 0
    `).run(bookId);

    return { issuedDate: issued, dueDate: due };
  });

  try {
    const result = borrowBook();
    res.status(201).json({
      message: "Book borrowed successfully",
      ...result
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Return a book (member or librarian)
app.post("/api/loans/:loanId/return", (req, res) => {
  const loanId = Number(req.params.loanId);
  const returnedByUserId = Number(req.body.returnedByUserId);

  const returnedByUser = db.prepare(
    "SELECT * FROM Users WHERE user_id = ?"
  ).get(returnedByUserId);

  if (!returnedByUser) {
    return res.status(403).json({ message: "Invalid user" });
  }

  const returnBook = db.transaction(() => {
    const loan = db.prepare(`
      SELECT * FROM BorrowRecords
      WHERE record_id = ? AND return_date IS NULL
    `).get(loanId);

    if (!loan) {
      throw new Error("Active loan not found");
    }

    if (returnedByUser.role !== "librarian" && loan.user_id !== returnedByUserId) {
      throw new Error("You can only return your own books");
    }

    const today = new Date().toISOString().slice(0, 10);

    db.prepare(`
      UPDATE BorrowRecords
      SET return_date = ?
      WHERE record_id = ?
    `).run(today, loanId);

    db.prepare(`
      UPDATE Books
      SET available_copies = available_copies + 1
      WHERE book_id = ?
    `).run(loan.book_id);
  });

  try {
    returnBook();
    res.json({ message: "Book returned successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running at http://localhost:${PORT}`);
});
