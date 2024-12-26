import { format, isValid } from 'date-fns';

const formatDate = (date) => {
  if (!date) return '';

  try {
    const parsedDate = new Date(date);

    if (!isValid(parsedDate)) {
      // throw new Error('Invalid date');
      return '';
    }

    const year = parsedDate.getFullYear();
    if (year < 1000 || year > 9999) {
      // throw new Error('Year out of range');
      return '';
    }

    return format(parsedDate, 'yyyy-MM-dd');
  } catch (error) {
    // console.error('Error formatting date:', error.message);
    return '';
  }
};

export default formatDate;

