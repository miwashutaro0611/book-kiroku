import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Book, UserBook } from '../types';
import StatusBadge from './StatusBadge';
import RatingStars from './RatingStars';

interface BookCardProps {
  book: Book;
  userBook?: UserBook;
  onPress: () => void;
  showStatus?: boolean;
  showRating?: boolean;
}

export default function BookCard({ 
  book, 
  userBook, 
  onPress, 
  showStatus = false, 
  showRating = false 
}: BookCardProps) {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        {book.imageUrl ? (
          <Image source={{ uri: book.imageUrl }} style={styles.image} />
        ) : (
          <View style={styles.placeholderImage}>
            <Text style={styles.placeholderText}>📚</Text>
          </View>
        )}
      </View>
      
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={2}>
          {book.title || 'タイトル不明'}
        </Text>
        
        <Text style={styles.authors} numberOfLines={1}>
          {book.authors?.join(', ') || '作者不明'}
        </Text>
        
        {book.publishedDate && (
          <Text style={styles.publishedDate}>
            {new Date(book.publishedDate).getFullYear()}年
          </Text>
        )}
        
        {book.pageCount && (
          <Text style={styles.pageCount}>
            {book.pageCount}ページ
          </Text>
        )}
        
        {showStatus && userBook && (
          <View style={styles.statusContainer}>
            <StatusBadge status={userBook.status} />
          </View>
        )}
        
        {showRating && userBook?.rating && (
          <View style={styles.ratingContainer}>
            <RatingStars rating={userBook.rating} size={16} readonly />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginVertical: 4,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  imageContainer: {
    marginRight: 12,
  },
  image: {
    width: 60,
    height: 90,
    borderRadius: 4,
  },
  placeholderImage: {
    width: 60,
    height: 90,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 24,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  authors: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  publishedDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  pageCount: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  statusContainer: {
    marginTop: 4,
  },
  ratingContainer: {
    marginTop: 4,
  },
});