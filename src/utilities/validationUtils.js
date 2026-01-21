import * as yup from 'yup';

const EMAIL_VALIDATION_REGEX =
  /^[a-zA-Z0-9](?!.*[._-]{2})[a-zA-Z0-9._-]*[a-zA-Z0-9]?@[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,6}$/;

export const greaterThanZeroRegExp = /^\d+(?:\.\d{1,2})?$/;

export const validateEmail = (message = 'Invalid email address') => {
  return yup
    .string()
    .trim()
    .notRequired()
    .test('is-valid-email', message, (value) => {
      if (value) {
        return EMAIL_VALIDATION_REGEX.test(value);
      }
      return true;
    });
};

export const validateNumber = () => {
  return yup
    .number()
    .transform((parsedValue, originalValue) =>
      originalValue === '' || isNaN(originalValue) ? null : parsedValue
    )
    .typeError('Value must be a number.')
    .nullable(true);
};

export const validateAmount = ({
  minimumDigit = 1,
  maximumDigit = 10,
  allowDecimal = true,
  emptyValue = null
} = {}) => {
  const regex = allowDecimal
    ? new RegExp(`^\\d{${minimumDigit},${maximumDigit}}(\\.\\d{0,2})?$`)
    : new RegExp(`^\\d{${minimumDigit},${maximumDigit}}$`);
  const errorMessage = allowDecimal
    ? `Must be ${minimumDigit}-${maximumDigit} digits with up to 2 decimals.`
    : `Must be ${minimumDigit}-${maximumDigit} digits without decimals.`;

  return yup
    .number()
    .transform((parsedValue, originalValue) =>
      originalValue === '' || isNaN(originalValue) ? emptyValue : parsedValue
    )
    .typeError('Value must be a number.')
    .nullable(true)
    .test(
      'max-and-min',
      errorMessage,
      (value) => !value || regex.test(value.toString())
    );
};

export const validateDate = () => {
  return yup.date().notRequired();
  // .transform((current) => {
  //   return current
  //     ? new Date(current.getTime() - current.getTimezoneOffset() * 60000)
  //     : null;
  // });
};

export const validateEditor = (text) =>
  yup
    .string()
    .trim()
    .required(`${text} is Required`)
    .test('not-empty', `${text} is required`, (value) => {
      if (!value) return false;
      return value.replace(/<[^>]*>/g, '').trim().length > 0;
    });
