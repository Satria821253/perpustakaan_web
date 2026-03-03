import { GENRE_COLORS, STATUS_COLORS, BOOK_GRADIENTS } from '../constants/colors';

export const getGenreStyle = (genre) => {
  return GENRE_COLORS[genre] || { bg: '#f3f4f6', color: '#6b7280' };
};

export const getStatusStyle = (status) => {
  return STATUS_COLORS[status] || { bg: '#f3f4f6', color: '#6b7280' };
};

export const getBookGradient = (index) => {
  return BOOK_GRADIENTS[index % BOOK_GRADIENTS.length];
};

export const getInitials = (title) => {
  return title.split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase();
};