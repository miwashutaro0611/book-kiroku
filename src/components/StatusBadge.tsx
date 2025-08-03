import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ReadingStatus } from '../types';

interface StatusBadgeProps {
  status: ReadingStatus;
  size?: 'small' | 'medium' | 'large';
}

export default function StatusBadge({ status, size = 'medium' }: StatusBadgeProps) {
  const getStatusInfo = (status: ReadingStatus) => {
    switch (status) {
      case ReadingStatus.TO_READ:
        return {
          text: '未読',
          backgroundColor: '#f0f0f0',
          textColor: '#666',
        };
      case ReadingStatus.READING:
        return {
          text: '読書中',
          backgroundColor: '#007AFF',
          textColor: '#fff',
        };
      case ReadingStatus.COMPLETED:
        return {
          text: '読了',
          backgroundColor: '#34C759',
          textColor: '#fff',
        };
      default:
        return {
          text: '不明',
          backgroundColor: '#f0f0f0',
          textColor: '#666',
        };
    }
  };

  const statusInfo = getStatusInfo(status);

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: styles.smallContainer,
          text: styles.smallText,
        };
      case 'large':
        return {
          container: styles.largeContainer,
          text: styles.largeText,
        };
      default:
        return {
          container: styles.mediumContainer,
          text: styles.mediumText,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <View 
      style={[
        styles.container,
        sizeStyles.container,
        { backgroundColor: statusInfo.backgroundColor }
      ]}
    >
      <Text 
        style={[
          styles.text,
          sizeStyles.text,
          { color: statusInfo.textColor }
        ]}
      >
        {statusInfo.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
  smallContainer: {
    borderRadius: 8,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  mediumContainer: {
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  largeContainer: {
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  smallText: {
    fontSize: 10,
  },
  mediumText: {
    fontSize: 12,
  },
  largeText: {
    fontSize: 14,
  },
});