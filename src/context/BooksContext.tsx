import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { UserBook, ReadingStatus, Book, ReadingStats } from '../types';
import { databaseService } from '../services/database';

interface BooksState {
  userBooks: UserBook[];
  loading: boolean;
  error: string | null;
  stats: ReadingStats | null;
}

type BooksAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_USER_BOOKS'; payload: UserBook[] }
  | { type: 'ADD_USER_BOOK'; payload: UserBook }
  | { type: 'UPDATE_USER_BOOK'; payload: UserBook }
  | { type: 'DELETE_USER_BOOK'; payload: string }
  | { type: 'SET_STATS'; payload: ReadingStats };

const initialState: BooksState = {
  userBooks: [],
  loading: false,
  error: null,
  stats: null,
};

function booksReducer(state: BooksState, action: BooksAction): BooksState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'SET_USER_BOOKS':
      return { ...state, userBooks: action.payload, loading: false };
    case 'ADD_USER_BOOK':
      return { 
        ...state, 
        userBooks: [action.payload, ...state.userBooks],
        loading: false 
      };
    case 'UPDATE_USER_BOOK':
      return {
        ...state,
        userBooks: state.userBooks.map(book =>
          book.id === action.payload.id ? action.payload : book
        ),
        loading: false
      };
    case 'DELETE_USER_BOOK':
      return {
        ...state,
        userBooks: state.userBooks.filter(book => book.id !== action.payload),
        loading: false
      };
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    default:
      return state;
  }
}

interface BooksContextType {
  state: BooksState;
  addUserBook: (book: Book, status?: ReadingStatus) => Promise<void>;
  updateUserBook: (userBookId: string, updates: Partial<Omit<UserBook, 'id' | 'bookId' | 'book' | 'createdAt'>>) => Promise<void>;
  deleteUserBook: (userBookId: string) => Promise<void>;
  getUserBooks: (status?: ReadingStatus) => Promise<void>;
  checkBookExists: (bookId: string) => Promise<boolean>;
  refreshStats: () => Promise<void>;
}

const BooksContext = createContext<BooksContextType | undefined>(undefined);

interface BooksProviderProps {
  children: ReactNode;
}

export function BooksProvider({ children }: BooksProviderProps) {
  const [state, dispatch] = useReducer(booksReducer, initialState);

  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await databaseService.init();
      await getUserBooks();
      await refreshStats();
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to initialize database' });
      console.error('Database initialization error:', error);
    }
  };

  const addUserBook = async (book: Book, status: ReadingStatus = ReadingStatus.TO_READ) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const userBookId = await databaseService.addUserBook(book, status);
      const userBook = await databaseService.getUserBook(userBookId);
      
      if (userBook) {
        dispatch({ type: 'ADD_USER_BOOK', payload: userBook });
        await refreshStats();
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to add book' });
      console.error('Add book error:', error);
    }
  };

  const updateUserBook = async (
    userBookId: string, 
    updates: Partial<Omit<UserBook, 'id' | 'bookId' | 'book' | 'createdAt'>>
  ) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      await databaseService.updateUserBook(userBookId, updates);
      const updatedUserBook = await databaseService.getUserBook(userBookId);
      
      if (updatedUserBook) {
        dispatch({ type: 'UPDATE_USER_BOOK', payload: updatedUserBook });
        await refreshStats();
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update book' });
      console.error('Update book error:', error);
    }
  };

  const deleteUserBook = async (userBookId: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      await databaseService.deleteUserBook(userBookId);
      dispatch({ type: 'DELETE_USER_BOOK', payload: userBookId });
      await refreshStats();
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to delete book' });
      console.error('Delete book error:', error);
    }
  };

  const getUserBooks = async (status?: ReadingStatus) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const userBooks = await databaseService.getUserBooks(status);
      dispatch({ type: 'SET_USER_BOOKS', payload: userBooks });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch books' });
      console.error('Get books error:', error);
    }
  };

  const checkBookExists = async (bookId: string): Promise<boolean> => {
    try {
      return await databaseService.checkBookExists(bookId);
    } catch (error) {
      console.error('Check book exists error:', error);
      return false;
    }
  };

  const refreshStats = async () => {
    try {
      const basicStats = await databaseService.getReadingStats();
      const completedBooks = await databaseService.getUserBooks(ReadingStatus.COMPLETED);
      
      const monthlyStats = calculateMonthlyStats(completedBooks);
      const recentlyCompleted = completedBooks.slice(0, 10);
      const averageRating = calculateAverageRating(completedBooks);

      const stats: ReadingStats = {
        ...basicStats,
        monthlyStats,
        recentlyCompleted,
        averageRating,
      };

      dispatch({ type: 'SET_STATS', payload: stats });
    } catch (error) {
      console.error('Refresh stats error:', error);
    }
  };

  const calculateMonthlyStats = (completedBooks: UserBook[]) => {
    const monthlyMap = new Map<string, number>();

    completedBooks.forEach(book => {
      if (book.finishDate) {
        const date = new Date(book.finishDate);
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
      }
    });

    return Array.from(monthlyMap.entries()).map(([key, count]) => {
      const [year, month] = key.split('-').map(Number);
      return {
        month: new Date(year, month).toLocaleString('default', { month: 'long' }),
        year,
        booksCompleted: count,
      };
    }).sort((a, b) => a.year - b.year || a.month.localeCompare(b.month));
  };

  const calculateAverageRating = (completedBooks: UserBook[]) => {
    const ratedBooks = completedBooks.filter(book => book.rating && book.rating > 0);
    if (ratedBooks.length === 0) return 0;
    
    const totalRating = ratedBooks.reduce((sum, book) => sum + (book.rating || 0), 0);
    return totalRating / ratedBooks.length;
  };

  const contextValue: BooksContextType = {
    state,
    addUserBook,
    updateUserBook,
    deleteUserBook,
    getUserBooks,
    checkBookExists,
    refreshStats,
  };

  return (
    <BooksContext.Provider value={contextValue}>
      {children}
    </BooksContext.Provider>
  );
}

export function useBooks() {
  const context = useContext(BooksContext);
  if (context === undefined) {
    throw new Error('useBooks must be used within a BooksProvider');
  }
  return context;
}