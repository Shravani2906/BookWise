
import { Component, OnInit, ChangeDetectorRef  } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Library } from './services/library';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  users: any[] = [];
  books: any[] = [];
  loans: any[] = [];

  selectedUserId = 1;
  searchText = '';

  constructor(private library: Library,
     private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
    this.loadBooks();
  }

  loadUsers(): void {
    this.library.getUsers().subscribe(data => {
      this.users = data;
      this.cdr.markForCheck();
      this.loadLoans();
    });
  }

  loadBooks(): void {
    this.library.getBooks(this.searchText).subscribe(data => {
      this.books = data;
      this.cdr.markForCheck();
    });
  }

  loadLoans(): void {
    const selectedUser = this.users.find(
      user => user.user_id === this.selectedUserId
    );

    if (!selectedUser) return;

    if (selectedUser.role === 'librarian') {
      this.library.getLibrarianLoans(this.selectedUserId)
        .subscribe(data => {
          this.loans = data;
          this.cdr.markForCheck();
        });
    } else {
      this.library.getMemberLoans(this.selectedUserId)
        .subscribe(data => {
          this.loans = data;
          this.cdr.markForCheck();
        });
    }
  }

  changeUser(): void {
    this.loadLoans();
  }

  borrowBook(bookId: number): void {
    this.library.borrowBook(this.selectedUserId, bookId)
      .subscribe({
        next: () => {
          alert('Book borrowed successfully!');
          this.loadBooks();
          this.loadLoans();
        },
        error: error => {
          alert(error.error.message || 'Unable to borrow book');
        }
      });
  }

  returnBook(loanId: number): void {
    this.library.returnBook(loanId, this.selectedUserId)
      .subscribe({
        next: () => {
          alert('Book returned successfully!');
          this.loadBooks();
          this.loadLoans();
        },
        error: error => {
          alert(error.error.message || 'Unable to return book');
        }
      });
  }

  get selectedUser(): any {
    return this.users.find(
      user => user.user_id === this.selectedUserId
    );
  }
}
