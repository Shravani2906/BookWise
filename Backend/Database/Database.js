
const Database = require("better-sqlite3");
const path = require("path");

// Create or connect to SQLite database
const dbPath = path.join(__dirname, "library.db");
const db = new Database(dbPath);

// Enable foreign key constraints
db.pragma("foreign_keys = ON");

// Create Users table
db.exec(`
    CREATE TABLE IF NOT EXISTS Users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_name TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('member', 'librarian'))
    );
`);

// Create Books table
db.exec(`
    CREATE TABLE IF NOT EXISTS Books (
        book_id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_name TEXT NOT NULL,
        author_name TEXT NOT NULL,
        year_of_publication INTEGER,
        total_copies INTEGER NOT NULL,
        available_copies INTEGER NOT NULL,
        CHECK(total_copies >= 0),
        CHECK(available_copies >= 0),
        CHECK(available_copies <= total_copies)
    );
`);

// Create BorrowRecords table
db.exec(`
    CREATE TABLE IF NOT EXISTS BorrowRecords (
        record_id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        issued_date TEXT NOT NULL,
        due_date TEXT NOT NULL,
        return_date TEXT DEFAULT NULL,

        FOREIGN KEY(book_id) REFERENCES Books(book_id),
        FOREIGN KEY(user_id) REFERENCES Users(user_id)
    );
`);

// Indexes for frequently searched records
db.exec(`
    CREATE INDEX IF NOT EXISTS idx_books_title
    ON Books(book_name);

    CREATE INDEX IF NOT EXISTS idx_books_author
    ON Books(author_name);

    CREATE INDEX IF NOT EXISTS idx_loans_user
    ON BorrowRecords(user_id);
`);

console.log("Database and tables created successfully!");

module.exports = db;
