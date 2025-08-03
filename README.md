# Book Kiroku (読書記録)

A React Native reading tracker app built with Expo that helps you manage your personal library and track your reading progress.

## Features

### 📚 Core Features
- **Book Search**: Search for books using Google Books API
- **Library Management**: Add books to your personal library with different reading statuses
- **Reading Status Tracking**: Track books as "To Read", "Reading", or "Completed"
- **Notes & Ratings**: Add personal notes and 5-star ratings to books
- **Reading Statistics**: View comprehensive reading analytics and progress

### 📱 Screens
- **Home**: Overview of reading stats and currently reading books
- **Search**: Find and add new books to your library
- **Library**: Manage your book collection with filtering
- **Book Detail**: View detailed information, add notes and ratings
- **Stats**: Comprehensive reading analytics and history

### 🛠 Technical Features
- **Offline Storage**: Local SQLite database for all book data
- **State Management**: React Context with useReducer
- **Type Safety**: Full TypeScript implementation
- **Navigation**: React Navigation with tab and stack navigators
- **Responsive UI**: Modern, clean design with React Native

## Getting Started

### Prerequisites
- Node.js (>=14)
- Expo CLI
- iOS Simulator or Android Emulator (optional)

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd book-kiroku
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm start
```

4. Run on your preferred platform
```bash
npm run ios     # iOS Simulator
npm run android # Android Emulator  
npm run web     # Web browser
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── BookCard.tsx    # Book display component
│   ├── StatusBadge.tsx # Reading status indicator
│   ├── RatingStars.tsx # Star rating component
│   └── ...
├── screens/            # Screen components
│   ├── HomeScreen.tsx
│   ├── SearchScreen.tsx
│   ├── LibraryScreen.tsx
│   ├── BookDetailScreen.tsx
│   └── StatsScreen.tsx
├── services/           # Data services
│   ├── database.ts     # SQLite database operations
│   └── googleBooksApi.ts # Google Books API integration
├── context/            # React Context providers
│   └── BooksContext.tsx
├── navigation/         # Navigation configuration
│   └── Navigation.tsx
└── types/             # TypeScript type definitions
    └── index.ts
```

## Usage

### Adding Books
1. Go to the Search tab
2. Enter book title, author, or ISBN
3. Tap on a book from search results
4. Confirm to add to your library

### Managing Reading Status
1. Go to Library tab or book detail screen
2. Tap on a book (or long press in library)
3. Select new reading status
4. Dates are automatically tracked

### Adding Notes and Ratings
1. Navigate to book detail screen
2. Add personal notes in the text area
3. Tap stars to set rating (1-5)
4. Save your changes

### Viewing Statistics
1. Go to Stats tab
2. View reading progress and analytics
3. Browse reading history
4. See top-rated books

## API Integration

The app integrates with Google Books API to search for book information. No API key is required for basic usage, but rate limits may apply.

## Data Storage

All data is stored locally using SQLite via expo-sqlite. This ensures:
- Offline functionality
- Fast data access
- No external dependencies for core features
- Privacy (data stays on device)

## Development

### TypeScript
The project uses strict TypeScript configuration for type safety.

### State Management
Uses React Context with useReducer pattern for predictable state updates.

### Database Schema
- `books`: Book metadata from Google Books API
- `user_books`: User's personal book data (status, rating, notes, dates)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.