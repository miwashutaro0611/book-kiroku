import { Book, GoogleBooksResponse, GoogleBookItem } from '../types';

const GOOGLE_BOOKS_API_BASE_URL = 'https://www.googleapis.com/books/v1';

export class GoogleBooksApiService {
  private async fetchFromApi(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`${GOOGLE_BOOKS_API_BASE_URL}${endpoint}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Google Books API error:', error);
      throw new Error('Failed to fetch data from Google Books API');
    }
  }

  async searchBooks(query: string, maxResults: number = 20): Promise<Book[]> {
    if (!query.trim()) {
      return [];
    }

    const encodedQuery = encodeURIComponent(query.trim());
    const endpoint = `/volumes?q=${encodedQuery}&maxResults=${maxResults}&printType=books`;
    
    try {
      const response: GoogleBooksResponse = await this.fetchFromApi(endpoint);
      
      if (!response.items) {
        return [];
      }

      return response.items.map(this.transformGoogleBookToBook);
    } catch (error) {
      console.error('Error searching books:', error);
      throw error;
    }
  }

  async getBookById(bookId: string): Promise<Book | null> {
    try {
      const response: GoogleBookItem = await this.fetchFromApi(`/volumes/${bookId}`);
      return this.transformGoogleBookToBook(response);
    } catch (error) {
      console.error('Error fetching book by ID:', error);
      return null;
    }
  }

  private transformGoogleBookToBook(googleBook: GoogleBookItem): Book {
    const volumeInfo = googleBook.volumeInfo;
    
    const isbn = volumeInfo.industryIdentifiers?.find(
      identifier => identifier.type === 'ISBN_13' || identifier.type === 'ISBN_10'
    )?.identifier;

    const imageUrl = volumeInfo.imageLinks?.thumbnail || 
                    volumeInfo.imageLinks?.smallThumbnail || 
                    volumeInfo.imageLinks?.small ||
                    volumeInfo.imageLinks?.medium ||
                    volumeInfo.imageLinks?.large;

    return {
      id: googleBook.id,
      title: volumeInfo.title || 'Unknown Title',
      authors: volumeInfo.authors || ['Unknown Author'],
      isbn,
      publishedDate: volumeInfo.publishedDate,
      description: volumeInfo.description,
      imageUrl: imageUrl?.replace('http://', 'https://'), // Ensure HTTPS for images
      pageCount: volumeInfo.pageCount,
      categories: volumeInfo.categories,
      averageRating: volumeInfo.averageRating,
      ratingsCount: volumeInfo.ratingsCount,
      previewLink: volumeInfo.previewLink,
      infoLink: volumeInfo.infoLink,
    };
  }

  async searchBooksByAuthor(author: string, maxResults: number = 20): Promise<Book[]> {
    return this.searchBooks(`inauthor:${author}`, maxResults);
  }

  async searchBooksByTitle(title: string, maxResults: number = 20): Promise<Book[]> {
    return this.searchBooks(`intitle:${title}`, maxResults);
  }

  async searchBooksByISBN(isbn: string): Promise<Book[]> {
    return this.searchBooks(`isbn:${isbn}`, 10);
  }

  async searchBooksBySubject(subject: string, maxResults: number = 20): Promise<Book[]> {
    return this.searchBooks(`subject:${subject}`, maxResults);
  }
}

export const googleBooksApiService = new GoogleBooksApiService();