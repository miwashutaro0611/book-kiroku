import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ReadingStatus, UserBook, RootStackParamList } from '../types';
import { useBooks } from '../context/BooksContext';
import StatusBadge from '../components/StatusBadge';
import RatingStars from '../components/RatingStars';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

type BookDetailScreenRouteProp = RouteProp<RootStackParamList, 'BookDetail'>;
type BookDetailScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width } = Dimensions.get('window');

export default function BookDetailScreen() {
  const navigation = useNavigation<BookDetailScreenNavigationProp>();
  const route = useRoute<BookDetailScreenRouteProp>();
  const { bookId } = route.params;

  const { state, updateUserBook, deleteUserBook } = useBooks();
  const [userBook, setUserBook] = useState<UserBook | null>(null);
  const [notes, setNotes] = useState('');
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserBook();
  }, [bookId, state.userBooks]);

  const loadUserBook = () => {
    setLoading(true);
    const book = state.userBooks.find(b => b.id === bookId);
    if (book) {
      setUserBook(book);
      setNotes(book.notes || '');
      setRating(book.rating || 0);
    }
    setLoading(false);
  };

  const handleSaveNotes = async () => {
    if (!userBook) return;

    try {
      await updateUserBook(userBook.id, { notes });
      Alert.alert('保存完了', 'メモが保存されました');
    } catch (error) {
      Alert.alert('エラー', 'メモの保存に失敗しました');
      console.error('Save notes error:', error);
    }
  };

  const handleRatingChange = async (newRating: number) => {
    if (!userBook) return;

    setRating(newRating);
    
    try {
      await updateUserBook(userBook.id, { rating: newRating });
    } catch (error) {
      Alert.alert('エラー', '評価の保存に失敗しました');
      console.error('Save rating error:', error);
    }
  };

  const handleStatusChange = () => {
    if (!userBook) return;

    const statusOptions = [
      { label: '未読', value: ReadingStatus.TO_READ },
      { label: '読書中', value: ReadingStatus.READING },
      { label: '読了', value: ReadingStatus.COMPLETED },
    ];

    Alert.alert(
      '読書状況を変更',
      '新しい読書状況を選択してください',
      [
        { text: 'キャンセル', style: 'cancel' },
        ...statusOptions.map(option => ({
          text: option.label,
          onPress: () => updateStatus(option.value),
        })),
      ]
    );
  };

  const updateStatus = async (newStatus: ReadingStatus) => {
    if (!userBook) return;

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

  const handleDeleteBook = () => {
    if (!userBook) return;

    Alert.alert(
      '本を削除',
      `「${userBook.book.title}」をライブラリから削除しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUserBook(userBook.id);
              navigation.goBack();
            } catch (error) {
              Alert.alert('エラー', '本の削除に失敗しました');
              console.error('Delete book error:', error);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return <LoadingSpinner message="読み込み中..." />;
  }

  if (!userBook) {
    return (
      <ErrorMessage 
        message="本の情報が見つかりませんでした" 
        onRetry={() => navigation.goBack()}
        retryText="戻る"
      />
    );
  }

  const book = userBook.book;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.imageContainer}>
          {book.imageUrl ? (
            <Image source={{ uri: book.imageUrl }} style={styles.image} />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>📚</Text>
            </View>
          )}
        </View>

        <View style={styles.bookInfo}>
          <Text style={styles.title}>{book.title}</Text>
          <Text style={styles.authors}>{book.authors.join(', ')}</Text>
          
          {book.publishedDate && (
            <Text style={styles.publishedDate}>
              {new Date(book.publishedDate).getFullYear()}年出版
            </Text>
          )}

          {book.pageCount && (
            <Text style={styles.pageCount}>{book.pageCount}ページ</Text>
          )}
        </View>
      </View>

      <View style={styles.statusSection}>
        <View style={styles.statusHeader}>
          <Text style={styles.sectionTitle}>読書状況</Text>
          <TouchableOpacity onPress={handleStatusChange}>
            <StatusBadge status={userBook.status} size="large" />
          </TouchableOpacity>
        </View>

        {userBook.startDate && (
          <Text style={styles.dateText}>
            開始日: {formatDate(userBook.startDate)}
          </Text>
        )}

        {userBook.finishDate && (
          <Text style={styles.dateText}>
            完了日: {formatDate(userBook.finishDate)}
          </Text>
        )}
      </View>

      <View style={styles.ratingSection}>
        <Text style={styles.sectionTitle}>評価</Text>
        <View style={styles.ratingContainer}>
          <RatingStars
            rating={rating}
            onRatingChange={handleRatingChange}
            size={32}
          />
          <Text style={styles.ratingText}>
            {rating > 0 ? `${rating}/5` : '未評価'}
          </Text>
        </View>
      </View>

      <View style={styles.notesSection}>
        <Text style={styles.sectionTitle}>メモ</Text>
        <TextInput
          style={styles.notesInput}
          multiline
          placeholder="感想やメモを入力してください..."
          value={notes}
          onChangeText={setNotes}
          textAlignVertical="top"
        />
        <TouchableOpacity style={styles.saveButton} onPress={handleSaveNotes}>
          <Text style={styles.saveButtonText}>メモを保存</Text>
        </TouchableOpacity>
      </View>

      {book.description && (
        <View style={styles.descriptionSection}>
          <Text style={styles.sectionTitle}>概要</Text>
          <Text style={styles.description}>{book.description}</Text>
        </View>
      )}

      <View style={styles.actionsSection}>
        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteBook}>
          <Text style={styles.deleteButtonText}>ライブラリから削除</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  imageContainer: {
    marginRight: 16,
  },
  image: {
    width: 100,
    height: 150,
    borderRadius: 8,
  },
  placeholderImage: {
    width: 100,
    height: 150,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 32,
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    lineHeight: 28,
  },
  authors: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  publishedDate: {
    fontSize: 14,
    color: '#999',
    marginBottom: 4,
  },
  pageCount: {
    fontSize: 14,
    color: '#999',
  },
  statusSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  dateText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  ratingSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  ratingText: {
    fontSize: 16,
    color: '#666',
    marginLeft: 12,
  },
  notesSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
    marginTop: 12,
    backgroundColor: '#f9f9f9',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  descriptionSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 12,
  },
  actionsSection: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 20,
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});