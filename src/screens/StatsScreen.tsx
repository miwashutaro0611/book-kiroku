import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ReadingStatus, RootStackParamList } from '../types';
import { useBooks } from '../context/BooksContext';
import BookCard from '../components/BookCard';
import LoadingSpinner from '../components/LoadingSpinner';

type StatsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

export default function StatsScreen() {
  const navigation = useNavigation<StatsScreenNavigationProp>();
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

  const navigateToBookDetail = (userBookId: string) => {
    navigation.navigate('BookDetail', { bookId: userBookId });
  };

  const completedBooks = state.userBooks.filter(
    book => book.status === ReadingStatus.COMPLETED
  );

  const getThisMonthStats = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return completedBooks.filter(book => {
      if (!book.finishDate) return false;
      const finishDate = new Date(book.finishDate);
      return finishDate.getMonth() === currentMonth && finishDate.getFullYear() === currentYear;
    }).length;
  };

  const getThisYearStats = () => {
    const currentYear = new Date().getFullYear();
    return completedBooks.filter(book => {
      if (!book.finishDate) return false;
      const finishDate = new Date(book.finishDate);
      return finishDate.getFullYear() === currentYear;
    }).length;
  };

  const getReadingStreak = () => {
    if (completedBooks.length === 0) return 0;

    const sortedBooks = [...completedBooks]
      .filter(book => book.finishDate)
      .sort((a, b) => new Date(b.finishDate!).getTime() - new Date(a.finishDate!).getTime());

    let streak = 0;
    let currentDate = new Date();
    
    for (const book of sortedBooks) {
      const finishDate = new Date(book.finishDate!);
      const daysDiff = Math.floor((currentDate.getTime() - finishDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysDiff <= 7) { // 週間以内
        streak++;
        currentDate = finishDate;
      } else {
        break;
      }
    }
    
    return streak;
  };

  const getTopRatedBooks = () => {
    return completedBooks
      .filter(book => book.rating && book.rating >= 4)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 5);
  };

  const getRecentlyCompleted = () => {
    return completedBooks
      .sort((a, b) => {
        if (!a.finishDate || !b.finishDate) return 0;
        return new Date(b.finishDate).getTime() - new Date(a.finishDate).getTime();
      })
      .slice(0, 10);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (state.loading && state.userBooks.length === 0) {
    return <LoadingSpinner message="読み込み中..." />;
  }

  const thisMonthCount = getThisMonthStats();
  const thisYearCount = getThisYearStats();
  const readingStreak = getReadingStreak();
  const topRatedBooks = getTopRatedBooks();
  const recentlyCompleted = getRecentlyCompleted();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>📊 読書統計</Text>
        </View>

        {/* 基本統計 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 基本統計</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statNumber}>
                {state.stats?.booksCompleted || 0}
              </Text>
              <Text style={styles.statLabel}>総読了数</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#007AFF' }]}>
                {thisMonthCount}
              </Text>
              <Text style={styles.statLabel}>今月の読了数</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#34C759' }]}>
                {thisYearCount}
              </Text>
              <Text style={styles.statLabel}>今年の読了数</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={[styles.statNumber, { color: '#FF9500' }]}>
                {readingStreak}
              </Text>
              <Text style={styles.statLabel}>連続読了</Text>
            </View>
          </View>
        </View>

        {/* 評価統計 */}
        {state.stats?.averageRating && state.stats.averageRating > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⭐ 評価統計</Text>
            <View style={styles.ratingStats}>
              <View style={styles.averageRatingCard}>
                <Text style={styles.averageRatingNumber}>
                  {state.stats?.averageRating?.toFixed(1) || '0.0'}
                </Text>
                <Text style={styles.averageRatingLabel}>平均評価</Text>
              </View>
              <View style={styles.ratingBreakdown}>
                {[5, 4, 3, 2, 1].map(rating => {
                  const count = completedBooks.filter(book => book.rating === rating).length;
                  const percentage = completedBooks.length > 0 ? (count / completedBooks.length) * 100 : 0;
                  
                  return (
                    <View key={rating} style={styles.ratingRow}>
                      <Text style={styles.ratingLabel}>{rating}★</Text>
                      <View style={styles.ratingBar}>
                        <View 
                          style={[
                            styles.ratingBarFill, 
                            { width: `${percentage}%` }
                          ]} 
                        />
                      </View>
                      <Text style={styles.ratingCount}>{count}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* 高評価の本 */}
        {topRatedBooks.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🌟 高評価の本</Text>
            {topRatedBooks.map(userBook => (
              <BookCard
                key={userBook.id}
                book={userBook.book}
                userBook={userBook}
                onPress={() => navigateToBookDetail(userBook.id)}
                showRating={true}
              />
            ))}
          </View>
        )}

        {/* 読了履歴 */}
        {recentlyCompleted.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📚 読了履歴</Text>
            {recentlyCompleted.map(userBook => (
              <View key={userBook.id} style={styles.historyItem}>
                <BookCard
                  book={userBook.book}
                  userBook={userBook}
                  onPress={() => navigateToBookDetail(userBook.id)}
                  showRating={!!userBook.rating}
                />
                {userBook.finishDate && (
                  <View style={styles.finishDateContainer}>
                    <Text style={styles.finishDate}>
                      {formatDate(userBook.finishDate)} に読了
                    </Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* 空の状態 */}
        {completedBooks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>📖</Text>
            <Text style={styles.emptyStateTitle}>まだ読了した本がありません</Text>
            <Text style={styles.emptyStateSubtitle}>
              本を読み終えたら「読了」ステータスに変更して、
              読書統計を確認しましょう！
            </Text>
          </View>
        )}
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 60) / 2,
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  ratingStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  averageRatingCard: {
    alignItems: 'center',
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
    marginRight: 20,
  },
  averageRatingNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  averageRatingLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  ratingBreakdown: {
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingLabel: {
    width: 30,
    fontSize: 12,
    color: '#666',
  },
  ratingBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#f0f0f0',
    borderRadius: 3,
    marginHorizontal: 8,
  },
  ratingBarFill: {
    height: '100%',
    backgroundColor: '#FFD700',
    borderRadius: 3,
  },
  ratingCount: {
    width: 20,
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  historyItem: {
    marginBottom: 16,
  },
  finishDateContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  finishDate: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  emptyState: {
    backgroundColor: '#fff',
    padding: 40,
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});