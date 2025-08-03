import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ReadingStatus, RootStackParamList, TabParamList } from '../types';
import { useBooks } from '../context/BooksContext';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList> & 
                               NativeStackNavigationProp<TabParamList>;

export default function HomeScreen() {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { state, getUserBooks, refreshStats } = useBooks();

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    await getUserBooks();
    await refreshStats();
  };

  const currentlyReading = state.userBooks.filter(
    book => book.status === ReadingStatus.READING
  );

  const recentlyCompleted = state.userBooks
    .filter(book => book.status === ReadingStatus.COMPLETED)
    .slice(0, 3);

  const calculateReadingDays = (startDate?: string) => {
    if (!startDate) return 0;
    const start = new Date(startDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const navigateToBookDetail = (userBookId: string) => {
    navigation.navigate('BookDetail', { bookId: userBookId });
  };

  const navigateToSearch = () => {
    navigation.navigate('Search');
  };

  const navigateToLibrary = () => {
    navigation.navigate('Library');
  };

  const navigateToStats = () => {
    navigation.navigate('Stats');
  };

  if (state.loading && state.userBooks.length === 0) {
    return <LoadingSpinner message="読み込み中..." />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>📚 Book Kiroku</Text>
          <Text style={styles.subtitle}>読書記録アプリ</Text>
        </View>

        {/* 統計カード */}
        <View style={styles.statsContainer}>
          <View style={styles.statsGrid}>
            <TouchableOpacity style={styles.statCard} onPress={navigateToLibrary}>
              <Text style={styles.statNumber}>
                {state.stats?.totalBooks || 0}
              </Text>
              <Text style={styles.statLabel}>総冊数</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={navigateToLibrary}>
              <Text style={[styles.statNumber, { color: '#007AFF' }]}>
                {state.stats?.booksReading || 0}
              </Text>
              <Text style={styles.statLabel}>読書中</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={navigateToStats}>
              <Text style={[styles.statNumber, { color: '#34C759' }]}>
                {state.stats?.booksCompleted || 0}
              </Text>
              <Text style={styles.statLabel}>読了</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.statCard} onPress={navigateToLibrary}>
              <Text style={[styles.statNumber, { color: '#999' }]}>
                {state.stats?.booksToRead || 0}
              </Text>
              <Text style={styles.statLabel}>未読</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 読書中の本 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📖 読書中の本</Text>
            {currentlyReading.length > 0 && (
              <TouchableOpacity onPress={navigateToLibrary}>
                <Text style={styles.viewAll}>すべて見る</Text>
              </TouchableOpacity>
            )}
          </View>

          {currentlyReading.length > 0 ? (
            currentlyReading.map(userBook => (
              <View key={userBook.id} style={styles.readingBookContainer}>
                <BookCard
                  book={userBook.book}
                  userBook={userBook}
                  onPress={() => navigateToBookDetail(userBook.id)}
                  showStatus={true}
                />
                {userBook.startDate && (
                  <View style={styles.readingProgress}>
                    <Text style={styles.readingDays}>
                      読書開始から {calculateReadingDays(userBook.startDate)} 日
                    </Text>
                  </View>
                )}
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                現在読書中の本はありません
              </Text>
              <TouchableOpacity style={styles.actionButton} onPress={navigateToSearch}>
                <Text style={styles.actionButtonText}>本を検索</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 最近読了した本 */}
        {recentlyCompleted.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>✅ 最近読了した本</Text>
              <TouchableOpacity onPress={navigateToStats}>
                <Text style={styles.viewAll}>すべて見る</Text>
              </TouchableOpacity>
            </View>

            {recentlyCompleted.map(userBook => (
              <BookCard
                key={userBook.id}
                book={userBook.book}
                userBook={userBook}
                onPress={() => navigateToBookDetail(userBook.id)}
                showStatus={true}
                showRating={true}
              />
            ))}
          </View>
        )}

        {/* クイックアクション */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 クイックアクション</Text>
          <View style={styles.actionGrid}>
            <TouchableOpacity style={styles.quickActionCard} onPress={navigateToSearch}>
              <Text style={styles.quickActionIcon}>🔍</Text>
              <Text style={styles.quickActionTitle}>本を検索</Text>
              <Text style={styles.quickActionSubtitle}>新しい本を追加</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionCard} onPress={navigateToLibrary}>
              <Text style={styles.quickActionIcon}>📚</Text>
              <Text style={styles.quickActionTitle}>ライブラリ</Text>
              <Text style={styles.quickActionSubtitle}>本の管理</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickActionCard} onPress={navigateToStats}>
              <Text style={styles.quickActionIcon}>📊</Text>
              <Text style={styles.quickActionTitle}>読書統計</Text>
              <Text style={styles.quickActionSubtitle}>進捗を確認</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    marginHorizontal: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAll: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  readingBookContainer: {
    marginBottom: 16,
  },
  readingProgress: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  readingDays: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  quickActionCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    marginHorizontal: 4,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  quickActionIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});