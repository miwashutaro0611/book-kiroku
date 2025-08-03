import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface RatingStarsProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: number;
  readonly?: boolean;
  maxRating?: number;
}

export default function RatingStars({ 
  rating, 
  onRatingChange, 
  size = 24, 
  readonly = false,
  maxRating = 5 
}: RatingStarsProps) {
  const handleStarPress = (starRating: number) => {
    if (!readonly && onRatingChange) {
      onRatingChange(starRating);
    }
  };

  const renderStar = (starIndex: number) => {
    const starRating = starIndex + 1;
    const isFilled = starRating <= rating;
    const isHalfFilled = starRating - 0.5 === rating;

    let iconName: keyof typeof Ionicons.glyphMap;
    if (isFilled) {
      iconName = 'star';
    } else if (isHalfFilled) {
      iconName = 'star-half';
    } else {
      iconName = 'star-outline';
    }

    const StarComponent = readonly ? View : TouchableOpacity;

    return (
      <StarComponent
        key={starIndex}
        style={styles.starContainer}
        onPress={readonly ? undefined : () => handleStarPress(starRating)}
      >
        <Ionicons
          name={iconName}
          size={size}
          color={isFilled || isHalfFilled ? '#FFD700' : '#DDD'}
        />
      </StarComponent>
    );
  };

  return (
    <View style={styles.container}>
      {Array.from({ length: maxRating }, (_, index) => renderStar(index))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starContainer: {
    marginRight: 2,
  },
});