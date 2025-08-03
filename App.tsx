import React from 'react';
import { StatusBar } from 'expo-status-bar';
import Navigation from './src/navigation/Navigation';
import { BooksProvider } from './src/context/BooksContext';

export default function App() {
  return (
    <BooksProvider>
      <Navigation />
      <StatusBar style="auto" />
    </BooksProvider>
  );
}
