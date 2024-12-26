import moment from 'moment';

export const dateFormatter = (date) => {
  return !!date && moment(date).format('DD MMM, YYYY');
};

export const dateFormatterUTC = (date) => {
  return !!date && moment.utc(date).format('DD MMM, YYYY');
};

export const timeFormatter = (date) => {
  return !!date && moment(date?.slice(0, 19)).format('HH:mm');
};

export const prettyDateTime = (date, descriptive = false, withDay = false) => {
  if (!date) return '';

  // expects incoming date in this format: 2023-08-31 15:30:00
  const momentDate = moment(date?.slice(0, 19));

  if (!momentDate.isValid()) {
    return '';
  }

  if (withDay) {
    return momentDate.format('DD MMM, YYYY - HH:mm, ddd');
  }

  if (descriptive) {
    return momentDate.format('DD MMM, YYYY - HH:mm');
  }

  return momentDate.format('DD-MM-YYYY - HH:mm');
};

// for invoice
export const invoiceDateFormatter = (date, isHeader = true) => {
  if (!date) return '';
  const momentDate = moment(date?.slice(0, 19));

  if (isHeader) {
    return momentDate.format('DD-MM-YYYY, ddd');
  }

  return momentDate.format('HH:mm, DD MMM YYYY');
};

export const getCurrentDateTime = () => {
  return moment().format('YYYY-MM-DDTHH:mm');
};

export const getCurrentUTCMinDate = () => {
  const current = new Date();
  current.setSeconds(0, 0);
  return new Date(current.getTime() - current.getTimezoneOffset() * 60000);
};

export const getCurrentUTCMaxDate = () => {
  const current = new Date();
  current.setSeconds(59, 999);
  return new Date(current.getTime() - current.getTimezoneOffset() * 60000);
};

export const isBeforeCurrentDateTime = (dateValue) => {
  if (!dateValue) return false;
  const current = new Date();

  return (
    new Date(dateValue) <
    new Date(current.getTime() - current.getTimezoneOffset() * 60000)
  );
};

export const getCurrentDate = () => {
  return moment().format('YYYY-MM-DD');
};

export const getLastWeekDate = () => {
  return moment().subtract(7, 'days').format('YYYY-MM-DD');
};

export const getSubtractedDate = (days) => {
  const today = new Date();
  return today.setDate(today.getDate() - days + 1); // +1 for today
};

export const fromDateTime = moment().format('YYYY-MM-DDT00:00:00');
export const toDateTime = moment().format('YYYY-MM-DDT23:59:59');

export const formatDatewithMonth = (date) => {
  if (!date) return '';

  // Use the desired format string to format the date
  return moment(date).format('DD MMM, YYYY');
};

export const reportDateFormatter = (date) => {
  return !!date && moment(date).format('DD MMM YYYY');
};

export const formatDatewithTime = (date) => {
  if (!date) return '';

  // Use the desired format string to format the date
  return moment(date).format('DD MMM, YYYY, T-HH:MM');
};
export const formatDateWithTime12H = (date) => {
  if (!date) return '';
  // Use the desired format string to format the date
  // return moment(date).format('LLL');
  return moment.utc(date).format('DD MMM, YYYY hh:mm A');
};
