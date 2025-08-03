import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ReadingStatus, UserBook, RootStackParamList } from '../types';
import { useBooks } from '../context/BooksContext';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

type LibraryScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const STATUS_FILTERS = [
  { key: 'all', label: 'すべて', status: undefined },
  { key: 'to_read', label: '未読', status: ReadingStatus.TO_READ },
  { key: 'reading', label: '読書中', status: ReadingStatus.READING },
  { key: 'completed', label: '読了', status: ReadingStatus.COMPLETED },
];

export default function LibraryScreen() {
  const navigation = useNavigation<LibraryScreenNavigationProp>();
  const { state, getUserBooks, updateUserBook } = useBooks();
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filteredBooks = state.userBooks.filter(userBook => {
    const filter = STATUS_FILTERS.find(f => f.key === selectedFilter);
    return filter?.status ? userBook.status === filter.status : true;
  });

  useFocusEffect(
    useCallback(() => {
      loadBooks();
    }, [selectedFilter])
  );

  const loadBooks = async () => {
    const filter = STATUS_FILTERS.find(f => f.key === selectedFilter);
    await getUserBooks(filter?.status);
  };

  const handleBookPress = (userBook: UserBook) => {
    navigation.navigate('BookDetail', { bookId: userBook.id });
  };

  const handleStatusChange = (userBook: UserBook) => {
    const statusOptions = [
      { label: '未読', value: ReadingStatus.TO_READ },
      { label: '読書中', value: ReadingStatus.READING },
      { label: '読了', value: ReadingStatus.COMPLETED },
    ];

    Alert.alert(
      '読書状況を変更',
      `「${userBook.book.title}」の読書状況を選択してください`,
      [
        { text: 'キャンセル', style: 'cancel' },
        ...statusOptions.map(option => ({
          text: option.label,
          onPress: () => updateStatus(userBook, option.value),
        })),
      ]
    );
  };

  const updateStatus = async (userBook: UserBook, newStatus: ReadingStatus) => {
    const updates: any = { status: newStatus };

    if (newStatus === ReadingStatus.READING && userBook.status === ReadingStatus.TO_READ) {
      updates.startDate = new Date().toISOString();
    } else if (newStatus === ReadingStatus.COMPLETED && userBook.status !== ReadingStatus.COMPLETED) {
      updates.finishDate = new Date().toISOString();
    }

    try {
      await updateUserBook(userBook.id, updates);
    } catch (error) {
      Alert.alert('エラー', '読書状況の更新に失敗しました');
      console.error('Update status error:', error);
    }
  };

  const renderFilterButton = (filter: typeof STATUS_FILTERS[0]) => (
    <TouchableOpacity
      key={filter.key}
      style={[
        styles.filterButton,
        selectedFilter === filter.key && styles.filterButtonActive
      ]}
      onPress={() => setSelectedFilter(filter.key)}
    >
      <Text
        style={[
          styles.filterButtonText,
          selectedFilter === filter.key && styles.filterButtonTextActive
        ]}
      >
        {filter.label}
      </Text>
    </TouchableOpacity>
  );

  const renderBookItem = ({ item }: { item: UserBook }) => (
    <TouchableOpacity
      onPress={() => handleBookPress(item)}
      onLongPress={() => handleStatusChange(item)}
    >
      <BookCard
        book={item.book}
        userBook={item}
        onPress={() => handleBookPress(item)}
        showStatus={true}
        showRating={item.status === ReadingStatus.COMPLETED}
      />
    </TouchableOpacity>
  );

  const renderEmptyState = () => {
    if (state.loading) {
      return <LoadingSpinner message="読み込み中..." />;
    }

    if (state.error) {
      return (
        <ErrorMessage 
          message={state.error} 
          onRetry={loadBooks}
        />
      );
    }

    const filter = STATUS_FILTERS.find(f => f.key === selectedFilter);
    const emptyMessage = filter?.key === 'all' 
      ? 'ライブラリに本がありません。\n検索画面から本を追加してみてください。'
      : `${filter?.label}の本がありません。`;

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyStateText}>📚</Text>
        <Text style={styles.emptyStateMessage}>{emptyMessage}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ライブラリ</Text>
        <View style={styles.filterContainer}>
          {STATUS_FILTERS.map(renderFilterButton)}
        </View>
      </View>

      <FlatList
        data={filteredBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
        refreshing={state.loading}
        onRefresh={loadBooks}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    marginBottom: 8,
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: '#fff',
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
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
});