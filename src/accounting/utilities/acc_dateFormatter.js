import moment from 'moment';

export const dateFormatter = (date) => {
  //old name -> dateFormatterUTC/ dateFormatter
  return !!date && moment.utc(date).format('DD MMM YYYY');
};

export const formatDateWithTime12H = (date) => {
  if (!date) return '';

  return moment.utc(date).format('DD MMM YYYY hh:mm A');
};

export const formatDateWithMonth = (date) => {
  //old name -> formatDatewithMonth
  if (!date) return '';
  return moment(date).format('DD MMM YYYY');
};

export const getCurrentDate = () => {
  return moment().format('YYYY-MM-DD');
};

