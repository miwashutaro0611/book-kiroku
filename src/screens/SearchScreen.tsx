import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  Alert,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { Book } from '../types';
import { googleBooksApiService } from '../services/googleBooksApi';
import { useBooks } from '../context/BooksContext';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const { addUserBook, checkBookExists } = useBooks();

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      Alert.alert('エラー', '検索キーワードを入力してください');
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const results = await googleBooksApiService.searchBooks(searchQuery.trim());
      setSearchResults(results);
    } catch (error) {
      setError('検索に失敗しました。インターネット接続を確認してください。');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (book: Book) => {
    try {
      const exists = await checkBookExists(book.id);
      
      if (exists) {
        Alert.alert(
          '重複する本',
          'この本は既にライブラリに追加されています。',
          [{ text: 'OK' }]
        );
        return;
      }

      Alert.alert(
        '本を追加',
        `「${book.title}」をライブラリに追加しますか？`,
        [
          { text: 'キャンセル', style: 'cancel' },
          {
            text: '追加',
            onPress: async () => {
              try {
                await addUserBook(book);
                Alert.alert('成功', '本がライブラリに追加されました！');
              } catch (error) {
                Alert.alert('エラー', '本の追加に失敗しました');
                console.error('Add book error:', error);
              }
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('エラー', '本の追加に失敗しました');
      console.error('Add book error:', error);
    }
  };

  const renderBookItem = ({ item }: { item: Book }) => (
    <BookCard
      book={item}
      onPress={() => handleAddBook(item)}
    />
  );

  const renderEmptyState = () => {
    if (loading) {
      return <LoadingSpinner message="検索中..." />;
    }

    if (error) {
      return (
        <ErrorMessage 
          message={error} 
          onRetry={handleSearch}
          retryText="再検索"
        />
      );
    }

    if (hasSearched && searchResults.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            検索結果が見つかりませんでした
          </Text>
          <Text style={styles.emptyStateSubtext}>
            別のキーワードで検索してみてください
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>
          📚 本を検索しましょう
        </Text>
        <Text style={styles.emptyStateSubtext}>
          タイトル、著者名、ISBNで検索できます
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="本のタイトル、著者名、ISBNを入力..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity 
          style={styles.searchButton} 
          onPress={handleSearch}
          disabled={loading}
        >
          <Text style={styles.searchButtonText}>検索</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={searchResults}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  searchButton: {
    marginLeft: 12,
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    flexGrow: 1,
    paddingVertical: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});