
const db = require("./Database/Database");

// Clear previous seed data
db.exec(`
    DELETE FROM BorrowRecords;
    DELETE FROM Books;
    DELETE FROM Users;
`);

// Insert mock users
const insertUser = db.prepare(`
    INSERT INTO Users (user_name, role)
    VALUES (?, ?)
`);

const users = [
    ["Fujii Kaze", "member"],
    ["Taylor Swift", "member"],
    ["Jordan Lee", "librarian"]
];

for (const user of users) {
    insertUser.run(...user);
}

// Insert books
const insertBook = db.prepare(`
    INSERT INTO Books
    (book_name, author_name, year_of_publication,
     total_copies, available_copies)
    VALUES (?, ?, ?, ?, ?)
`);

const books = [
    ["The Silent Library", "Emily Carter", 2020, 3, 2],
    ["Before the Coffee gets Cold", "Toshikazu Kawaguchi", 2015, 2, 1],
    ["The Fault in our Stars", "John Green", 2012, 1, 1],
    ["A man called Ove", "Fredrik Backman", 2012, 4, 4],
    ["Normal People", "Sally Rooney", 2018, 1, 1],
    ["The Kite Runner", "Khaled Hosseini", 2003, 2, 2],
    ["Norwegian Wood", "Haruki Murakami", 1987, 3, 3],
    ["Metamorphosis", "Franz Kafka", 1915, 1, 1],
    ["Pride and Prejudice", "Jane Austen", 1813, 2, 2],
    ["The Silent Patient", "Alex Michaelides", 2019, 1, 1]
];

for (const book of books) {
    insertBook.run(...book);
}

// Insert two active loans for demonstration
const insertLoan = db.prepare(`
    INSERT INTO BorrowRecords
    (book_id, user_id, issued_date, due_date, return_date)
    VALUES (?, ?, ?, ?, NULL)
`);

const loans = [
    [1, 1, "2026-11-01", "2026-11-15"],
    [2, 2, "2026-11-20", "2026-12-04"]
];

for (const loan of loans) {
    insertLoan.run(...loan);
}

console.log("Seed data inserted successfully!");

db.close();
