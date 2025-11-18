import { format, parseISO, isToday, isYesterday, isThisWeek, isThisMonth } from 'date-fns';
import { ko } from 'date-fns/locale';

export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  
  if (isToday(dateObj)) {
    return '오늘';
  }
  if (isYesterday(dateObj)) {
    return '어제';
  }
  if (isThisWeek(dateObj)) {
    return format(dateObj, 'EEEE', { locale: ko });
  }
  if (isThisMonth(dateObj)) {
    return format(dateObj, 'M월 d일', { locale: ko });
  }
  
  return format(dateObj, 'yyyy년 M월 d일', { locale: ko });
};

export const formatDateTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'yyyy-MM-dd HH:mm', { locale: ko });
};

export const formatTime = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'HH:mm', { locale: ko });
};

