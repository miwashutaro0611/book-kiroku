import * as SQLite from 'expo-sqlite';
import { Book, UserBook, ReadingStatus } from '../types';

const DB_NAME = 'BookKiroku.db';

export class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;
  private isInitialized: boolean = false;
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.isInitialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this._initialize();
    return this.initPromise;
  }

  private async _initialize(): Promise<void> {
    try {
      this.db = await SQLite.openDatabaseAsync(DB_NAME);
      await this.createTables();
      this.isInitialized = true;
    } catch (error) {
      console.error('Database initialization failed:', error);
      throw error;
    }
  }

  private async ensureInitialized(): Promise<void> {
    if (!this.isInitialized) {
      await this.init();
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS books (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        authors TEXT NOT NULL,
        isbn TEXT,
        published_date TEXT,
        description TEXT,
        image_url TEXT,
        page_count INTEGER,
        categories TEXT,
        average_rating REAL,
        ratings_count INTEGER,
        preview_link TEXT,
        info_link TEXT
      );

      CREATE TABLE IF NOT EXISTS user_books (
        id TEXT PRIMARY KEY,
        book_id TEXT NOT NULL,
        status TEXT NOT NULL,
        rating INTEGER,
        notes TEXT,
        start_date TEXT,
        finish_date TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (book_id) REFERENCES books (id)
      );

      CREATE INDEX IF NOT EXISTS idx_user_books_status ON user_books(status);
      CREATE INDEX IF NOT EXISTS idx_user_books_book_id ON user_books(book_id);
    `);
  }

  async saveBook(book: Book): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');

    await this.db.runAsync(
      `INSERT OR REPLACE INTO books 
       (id, title, authors, isbn, published_date, description, image_url, 
        page_count, categories, average_rating, ratings_count, preview_link, info_link)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        book.id,
        book.title,
        JSON.stringify(book.authors),
        book.isbn || null,
        book.publishedDate || null,
        book.description || null,
        book.imageUrl || null,
        book.pageCount || null,
        JSON.stringify(book.categories || []),
        book.averageRating || null,
        book.ratingsCount || null,
        book.previewLink || null,
        book.infoLink || null,
      ]
    );
  }

  async addUserBook(book: Book, status: ReadingStatus = ReadingStatus.TO_READ): Promise<string> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');

    await this.saveBook(book);

    const userBookId = `user_book_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const now = new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO user_books 
       (id, book_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      [userBookId, book.id, status, now, now]
    );

    return userBookId;
  }

  async updateUserBook(userBookId: string, updates: Partial<Omit<UserBook, 'id' | 'bookId' | 'book' | 'createdAt'>>): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');

    const fields: string[] = [];
    const values: any[] = [];

    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.rating !== undefined) {
      fields.push('rating = ?');
      values.push(updates.rating);
    }
    if (updates.notes !== undefined) {
      fields.push('notes = ?');
      values.push(updates.notes);
    }
    if (updates.startDate !== undefined) {
      fields.push('start_date = ?');
      values.push(updates.startDate);
    }
    if (updates.finishDate !== undefined) {
      fields.push('finish_date = ?');
      values.push(updates.finishDate);
    }

    fields.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(userBookId);

    await this.db.runAsync(
      `UPDATE user_books SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  async getUserBooks(status?: ReadingStatus): Promise<UserBook[]> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');

    let query = `
      SELECT 
        ub.id, ub.book_id, ub.status, ub.rating, ub.notes, 
        ub.start_date, ub.finish_date, ub.created_at, ub.updated_at,
        b.title, b.authors, b.isbn, b.published_date, b.description,
        b.image_url, b.page_count, b.categories, b.average_rating,
        b.ratings_count, b.preview_link, b.info_link
      FROM user_books ub
      JOIN books b ON ub.book_id = b.id
    `;

    const params: any[] = [];
    if (status) {
      query += ' WHERE ub.status = ?';
      params.push(status);
    }

    query += ' ORDER BY ub.updated_at DESC';

    const result = await this.db.getAllAsync(query, params);
    
    return result.map((row: any) => ({
      id: row.id,
      bookId: row.book_id,
      status: row.status as ReadingStatus,
      rating: row.rating,
      notes: row.notes,
      startDate: row.start_date,
      finishDate: row.finish_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      book: {
        id: row.book_id,
        title: row.title,
        authors: JSON.parse(row.authors),
        isbn: row.isbn,
        publishedDate: row.published_date,
        description: row.description,
        imageUrl: row.image_url,
        pageCount: row.page_count,
        categories: JSON.parse(row.categories || '[]'),
        averageRating: row.average_rating,
        ratingsCount: row.ratings_count,
        previewLink: row.preview_link,
        infoLink: row.info_link,
      },
    }));
  }

  async getUserBook(userBookId: string): Promise<UserBook | null> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');

    const result = await this.db.getFirstAsync(`
      SELECT 
        ub.id, ub.book_id, ub.status, ub.rating, ub.notes, 
        ub.start_date, ub.finish_date, ub.created_at, ub.updated_at,
        b.title, b.authors, b.isbn, b.published_date, b.description,
        b.image_url, b.page_count, b.categories, b.average_rating,
        b.ratings_count, b.preview_link, b.info_link
      FROM user_books ub
      JOIN books b ON ub.book_id = b.id
      WHERE ub.id = ?
    `, [userBookId]);

    if (!result) return null;

    const row = result as any;
    return {
      id: row.id,
      bookId: row.book_id,
      status: row.status as ReadingStatus,
      rating: row.rating,
      notes: row.notes,
      startDate: row.start_date,
      finishDate: row.finish_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      book: {
        id: row.book_id,
        title: row.title,
        authors: JSON.parse(row.authors),
        isbn: row.isbn,
        publishedDate: row.published_date,
        description: row.description,
        imageUrl: row.image_url,
        pageCount: row.page_count,
        categories: JSON.parse(row.categories || '[]'),
        averageRating: row.average_rating,
        ratingsCount: row.ratings_count,
        previewLink: row.preview_link,
        infoLink: row.info_link,
      },
    };
  }

  async deleteUserBook(userBookId: string): Promise<void> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');
    await this.db.runAsync('DELETE FROM user_books WHERE id = ?', [userBookId]);
  }

  async checkBookExists(bookId: string): Promise<boolean> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');
    
    const result = await this.db.getFirstAsync(
      'SELECT 1 FROM user_books WHERE book_id = ?',
      [bookId]
    );
    
    return !!result;
  }

  async getReadingStats(): Promise<{
    totalBooks: number;
    booksReading: number;
    booksCompleted: number;
    booksToRead: number;
  }> {
    await this.ensureInitialized();
    if (!this.db) throw new Error('Database not initialized');

    const stats = await this.db.getFirstAsync(`
      SELECT 
        COUNT(*) as total_books,
        SUM(CASE WHEN status = 'reading' THEN 1 ELSE 0 END) as books_reading,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as books_completed,
        SUM(CASE WHEN status = 'to_read' THEN 1 ELSE 0 END) as books_to_read
      FROM user_books
    `) as any;

    return {
      totalBooks: stats.total_books || 0,
      booksReading: stats.books_reading || 0,
      booksCompleted: stats.books_completed || 0,
      booksToRead: stats.books_to_read || 0,
    };
  }
}

export const databaseService = new DatabaseService();