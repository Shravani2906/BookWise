
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Library {

  private apiUrl = 'http://localhost:5000/api';

  constructor(private http: HttpClient) {}

  getUsers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users`);
  }

  getBooks(search: string = ''): Observable<any> {
    return this.http.get(`${this.apiUrl}/books?search=${encodeURIComponent(search)}`);
  }

  getMemberLoans(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/loans?userId=${userId}`);
  }

  getLibrarianLoans(librarianId: number): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/librarian/loans?librarianId=${librarianId}`
    );
  }

  borrowBook(userId: number, bookId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/loans`, { userId, bookId });
  }

  returnBook(loanId: number, returnedByUserId: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/loans/${loanId}/return`,
      { returnedByUserId }
    );
  }
}
