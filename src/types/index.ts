export enum ReadingStatus {
  TO_READ = 'to_read',
  READING = 'reading',
  COMPLETED = 'completed'
}

export interface Book {
  id: string;
  title: string;
  authors: string[];
  isbn?: string;
  publishedDate?: string;
  description?: string;
  imageUrl?: string;
  pageCount?: number;
  categories?: string[];
  averageRating?: number;
  ratingsCount?: number;
  previewLink?: string;
  infoLink?: string;
}

export interface UserBook {
  id: string;
  bookId: string;
  book: Book;
  status: ReadingStatus;
  rating?: number;
  notes?: string;
  startDate?: string;
  finishDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleBooksResponse {
  kind: string;
  totalItems: number;
  items?: GoogleBookItem[];
}

export interface GoogleBookItem {
  kind: string;
  id: string;
  etag: string;
  selfLink: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    publisher?: string;
    publishedDate?: string;
    description?: string;
    industryIdentifiers?: Array<{
      type: string;
      identifier: string;
    }>;
    readingModes: {
      text: boolean;
      image: boolean;
    };
    pageCount?: number;
    printType: string;
    categories?: string[];
    averageRating?: number;
    ratingsCount?: number;
    maturityRating: string;
    allowAnonLogging: boolean;
    contentVersion: string;
    panelizationSummary?: {
      containsEpubBubbles: boolean;
      containsImageBubbles: boolean;
    };
    imageLinks?: {
      smallThumbnail?: string;
      thumbnail?: string;
      small?: string;
      medium?: string;
      large?: string;
      extraLarge?: string;
    };
    language: string;
    previewLink: string;
    infoLink: string;
    canonicalVolumeLink: string;
  };
  saleInfo: {
    country: string;
    saleability: string;
    isEbook: boolean;
    listPrice?: {
      amount: number;
      currencyCode: string;
    };
    retailPrice?: {
      amount: number;
      currencyCode: string;
    };
    buyLink?: string;
    offers?: Array<{
      finskyOfferType: number;
      listPrice: {
        amountInMicros: number;
        currencyCode: string;
      };
      retailPrice: {
        amountInMicros: number;
        currencyCode: string;
      };
    }>;
  };
  accessInfo: {
    country: string;
    viewability: string;
    embeddable: boolean;
    publicDomain: boolean;
    textToSpeechPermission: string;
    epub: {
      isAvailable: boolean;
      acsTokenLink?: string;
    };
    pdf: {
      isAvailable: boolean;
      acsTokenLink?: string;
    };
    webReaderLink: string;
    accessViewStatus: string;
    quoteSharingAllowed: boolean;
  };
  searchInfo?: {
    textSnippet: string;
  };
}

export interface ReadingStats {
  totalBooks: number;
  booksReading: number;
  booksCompleted: number;
  booksToRead: number;
  monthlyStats: MonthlyStats[];
  recentlyCompleted: UserBook[];
  averageRating: number;
}

export interface MonthlyStats {
  month: string;
  year: number;
  booksCompleted: number;
}

export type RootStackParamList = {
  MainTabs: undefined;
  BookDetail: { bookId: string };
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  Library: undefined;
  Stats: undefined;
};