# BookWise – Library Management System

A full-stack Library Management System built using Angular, TypeScript, Node.js, Express.js and SQLite. The application allows members to browse and borrow books, manage their active loans, and enables librarians to view and manage loans across the library.

## Features

### Member

- Browse the available book catalogue.
- Search books by title or author.
- View available copies.
- Borrow books.
- View personal active loans and due dates.
- Identify overdue books.
- Return borrowed books.
- Maximum of 3 active loans per member.

### Librarian

- View all active loans across members.
- See which member borrowed each book.
- Return books on behalf of members.

### Loan Management

- Each loan has a 14-day borrowing period.
- Due dates are calculated automatically.
- Overdue loans are identified.
- Available book copies are updated when books are borrowed or returned.
- Backend validation prevents borrowing unavailable books and exceeding the borrowing limit.

## Technologies Used

**Frontend**

- Angular
- TypeScript
- HTML
- CSS
- RxJS(Reactive Extensions for JavaScript)

**Backend**

- Node.js
- Express.js
- REST API

**Database**

- SQLite
- better-sqlite3

**Tools**

- Git and GitHub
- Postman
- Visual Studio Code

## Project Structure

```text
Library-Management-System-FullStack/
│
├── Backend/
│   ├── Database/
│   │   ├── Database.js
│   ├── app.js
|   ├── check_db.js
│   ├── seed.js
│   ├── package.json
│   └── package-lock.json
│
├── Frontend/
│   ├── src/
|       ├── app/
│   ├── public/
│   ├── angular.json
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Database Design

The application uses three main tables:

### Users

Stores member and librarian information.

| Column    | Description         |
| --------- | ------------------- |
| user_id   | Unique user ID      |
| user_name | User's name         |
| role      | Member or librarian |

### Books

Stores book information and copy availability.

| Column              | Description                |
| ------------------- | -------------------------- |
| book_id             | Unique book ID             |
| book_name           | Book title                 |
| author_name         | Author name                |
| year_of_publication | Publication year           |
| total_copies        | Total copies               |
| available_copies    | Currently available copies |

### BorrowRecords

Stores borrowing and return information.

| Column      | Description                           |
| ----------- | ------------------------------------- |
| record_id   | Unique loan ID                        |
| book_id     | Borrowed book ID                      |
| user_id     | Member who borrowed the book          |
| issued_date | Borrowing date                        |
| due_date    | Expected return date                  |
| return_date | Actual return date; NULL while active |

## Getting Started

### Prerequisites

Install the following:

- Node.js and npm
- Angular CLI

### 1. Clone the Repository

```bash
git clone https://github.com/Shravani2906/BookWise.git
cd BookWise
```

### 2. Start the Backend

Open a terminal:

```bash
cd backend
npm install
npm run seed
npm run dev
```

The backend server runs at:

`http://localhost:5000`

The seed command initializes the database with sample users and books.

### 3. Start the Frontend

Open another terminal from the main project directory:

```bash
cd frontend
npm install
npm start
```

Open the application:

`http://localhost:4200`

## Users

The application provides a dropdown to switch between sample users and test different roles.

| Name         | Role      |
| ------------ | --------- |
| Fujii Kaze   | Member    |
| Taylor Swift | Member    |
| Jordan Lee   | Librarian |

No registration or password authentication is required. These are mock users for testing the application.

## API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Endpoint                         | Description                        |
| ------ | -------------------------------- | ---------------------------------- |
| GET    | `/users`                         | Get all users                      |
| GET    | `/books`                         | Get all books                      |
| GET    | `/books?search=keyword`          | Search books                       |
| GET    | `/loans?userId=1`                | Get a member's active loans        |
| GET    | `/librarian/loans?librarianId=3` | Get all active loans for librarian |
| POST   | `/loans`                         | Borrow a book                      |
| POST   | `/loans/:loanId/return`          | Return a borrowed book             |

## Business Rules

- Only members can borrow books.
- A member can have a maximum of 3 active loans.
- Each loan period is 14 days.
- A book cannot be borrowed when no copies are available.
- Members can return only their own borrowed books.
- Librarians can return books on behalf of members.
- Returned books become available for borrowing again.

## Building the Frontend

To create a production build:

```bash
cd frontend
npm run build
```

## AI Usage

ChatGPT was used for development guidance, troubleshooting, and documentation assistance.

## Future Improvements

- User authentication and authorization.
- Book category and filtering options.
- Book reservation functionality.
- Improved reporting and analytics.

## Author

**Shravani Korde**

GitHub: [Shravani2906](https://github.com/Shravani2906)
