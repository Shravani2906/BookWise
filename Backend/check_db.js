const db = require("./Database/Database");

console.log("USERS:");
console.table(db.prepare("SELECT * FROM Users").all());

console.log("BOOKS:");
console.table(db.prepare("SELECT * FROM Books").all());

console.log("ACTIVE LOANS:");
console.table(
    db.prepare(`
        SELECT
            u.user_name,
            b.book_name,
            br.due_date
        FROM BorrowRecords br
        JOIN Users u ON br.user_id = u.user_id
        JOIN Books b ON br.book_id = b.book_id
        WHERE br.return_date IS NULL
    `).all()
);

db.close();