# Design Document

## Overview

読書記録アプリは、Expo React Nativeを使用したクロスプラットフォームモバイルアプリケーションです。ユーザーが読書活動を記録し、進捗を管理できる直感的なインターフェースを提供します。オフライン機能を重視し、ローカルストレージを主体とした設計とします。

## Architecture

### Technology Stack

- **Framework**: Expo SDK (React Native)
- **Navigation**: React Navigation v6
- **State Management**: React Context + useReducer
- **Local Storage**: SQLite (expo-sqlite)
- **UI Components**: React Native Elements / NativeBase
- **Icons**: Expo Vector Icons
- **Book Search API**: Google Books API
- **Date Handling**: date-fns

### Application Architecture

```
┌─────────────────────────────────────────┐
│              Presentation Layer          │
│  ┌─────────────┐ ┌─────────────────────┐ │
│  │   Screens   │ │    Components       │ │
│  │             │ │                     │ │
│  └─────────────┘ └─────────────────────┘ │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│              Business Layer             │
│  ┌─────────────┐ ┌─────────────────────┐ │
│  │   Context   │ │     Hooks           │ │
│  │   Providers │ │                     │ │
│  └─────────────┘ └─────────────────────┘ │
└─────────────────────────────────────────┘
┌─────────────────────────────────────────┐
│               Data Layer                │
│  ┌─────────────┐ ┌─────────────────────┐ │
│  │   SQLite    │ │    API Services     │ │
│  │   Database  │ │                     │ │
│  └─────────────┘ └─────────────────────┘ │
└─────────────────────────────────────────┘
```

## Components and Interfaces

### Screen Components

#### 1. HomeScreen
- **Purpose**: メインダッシュボード、読書中の本と統計の概要表示
- **Props**: なし
- **State**: 読書中の本リスト、基本統計

#### 2. SearchScreen
- **Purpose**: 本の検索と追加機能
- **Props**: なし
- **State**: 検索クエリ、検索結果、ローディング状態

#### 3. LibraryScreen
- **Purpose**: 読書リストの表示と管理
- **Props**: なし
- **State**: フィルター状態（全て/未読/読書中/読了）

#### 4. BookDetailScreen
- **Purpose**: 本の詳細情報、メモ、評価の表示・編集
- **Props**: `{ bookId: string }`
- **State**: 本の詳細、メモ、評価、編集モード

#### 5. StatsScreen
- **Purpose**: 読書統計とグラフの表示
- **Props**: なし
- **State**: 統計データ、選択された期間

### Core Components

#### BookCard
```typescript
interface BookCardProps {
  book: Book;
  onPress: (bookId: string) => void;
  showStatus?: boolean;
}
```

#### StatusBadge
```typescript
interface StatusBadgeProps {
  status: ReadingStatus;
  size?: 'small' | 'medium' | 'large';
}
```

#### RatingStars
```typescript
interface RatingStarsProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  readonly?: boolean;
}
```

### Navigation Structure

```
TabNavigator
├── Home (HomeScreen)
├── Search (SearchScreen)
├── Library (LibraryScreen)
└── Stats (StatsScreen)

StackNavigator
├── Main (TabNavigator)
└── BookDetail (BookDetailScreen)
```

## Data Models

### Book Model
```typescript
interface Book {
  id: string;
  title: string;
  authors: string[];
  description?: string;
  coverImageUrl?: string;
  isbn?: string;
  publishedDate?: string;
  pageCount?: number;
  categories?: string[];
  // Local fields
  status: ReadingStatus;
  dateAdded: Date;
  dateStarted?: Date;
  dateFinished?: Date;
  rating?: number;
  notes?: string;
  lastUpdated: Date;
}

enum ReadingStatus {
  UNREAD = 'unread',
  READING = 'reading',
  FINISHED = 'finished'
}
```

### Database Schema

#### books table
```sql
CREATE TABLE books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  authors TEXT NOT NULL, -- JSON array
  description TEXT,
  cover_image_url TEXT,
  isbn TEXT,
  published_date TEXT,
  page_count INTEGER,
  categories TEXT, -- JSON array
  status TEXT NOT NULL DEFAULT 'unread',
  date_added TEXT NOT NULL,
  date_started TEXT,
  date_finished TEXT,
  rating INTEGER,
  notes TEXT,
  last_updated TEXT NOT NULL
);
```

#### reading_sessions table (future enhancement)
```sql
CREATE TABLE reading_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  book_id TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT,
  pages_read INTEGER,
  FOREIGN KEY (book_id) REFERENCES books (id)
);
```

## Error Handling

### API Error Handling
- **Network Errors**: オフライン状態の検出とユーザーへの通知
- **API Rate Limits**: リクエスト制限の管理とリトライ機能
- **Invalid Responses**: APIレスポンスの検証とフォールバック

### Database Error Handling
- **Migration Errors**: データベーススキーマ更新時のエラー処理
- **Constraint Violations**: データ整合性エラーの処理
- **Storage Full**: ストレージ容量不足の検出と対応

### User Input Validation
- **Required Fields**: 必須フィールドの検証
- **Data Format**: 日付、評価値の形式検証
- **Text Length**: メモやタイトルの長さ制限

## Testing Strategy

### Unit Testing
- **Models**: データモデルの検証ロジック
- **Utils**: 日付処理、データ変換関数
- **Hooks**: カスタムフックのロジック

### Integration Testing
- **Database Operations**: CRUD操作の正確性
- **API Integration**: Google Books APIとの連携
- **Navigation**: 画面遷移の動作確認

### Component Testing
- **Rendering**: コンポーネントの正常な描画
- **User Interactions**: タップ、入力操作の処理
- **State Changes**: 状態変更の反映

### E2E Testing (Optional)
- **Core User Flows**: 本の検索→追加→状態変更の一連の流れ
- **Offline Scenarios**: オフライン状態での動作確認

## Performance Considerations

### Optimization Strategies
- **Lazy Loading**: 画面の遅延読み込み
- **Image Caching**: 本の表紙画像のキャッシュ
- **Database Indexing**: 検索性能向上のためのインデックス
- **Memoization**: 重い計算処理のメモ化

### Memory Management
- **Image Optimization**: 表紙画像のサイズ最適化
- **List Virtualization**: 大量データのリスト表示最適化
- **Component Cleanup**: useEffectのクリーンアップ処理

## Security Considerations

### Data Protection
- **Local Storage Encryption**: 機密データの暗号化（将来的な拡張）
- **API Key Management**: Google Books API キーの適切な管理
- **Input Sanitization**: ユーザー入力のサニタイゼーション

### Privacy
- **Data Minimization**: 必要最小限のデータ収集
- **Local-First**: データの外部送信を最小限に抑制