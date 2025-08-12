import {
  HOTEL_BOOKING_STATUS,
  HOTEL_PAYMENT_STATUS
} from './constants/constants';

/**
 * Checks if a given string is a valid URL.
 *
 * @param {string} url - The URL string to validate.
 * @returns {boolean | null} - Returns `true` if valid, `false` if invalid, and `null` if the input is empty.
 */
export function isValidUrl(url) {
  // Return null if the input is empty or undefined
  if (!url) return null;

  try {
    // Attempt to create a new URL object (throws an error if invalid)
    new URL(url);
    return true;
  } catch {
    // If an error is thrown, the URL is invalid
    return false;
  }
}

/**
 * Determines whether to show the sales transaction action based on payment status and accounting posting status.
 *
 * @param {Object} params - The parameters for determining transaction visibility.
 * @param {HOTEL_PAYMENT_STATUS} params.paymentStatus - The payment status of the transaction.
 * @param {boolean} params.isAccountingPosted - Indicates whether the accounting entry has been posted.
 * @returns {boolean} - Returns `true` if the sales transaction action should be shown, otherwise `false`.
 */
export function showHotelSalesTransactionAction({
  paymentStatus,
  isAccountingPosted
}) {
  // If the accounting entry is already posted, do not show the action.
  if (isAccountingPosted) {
    return false;
  }

  // Show the action only if the payment status is successful and accounting is not posted.
  return paymentStatus === HOTEL_PAYMENT_STATUS.SUCCESS && !isAccountingPosted;
}

/**
 * Determines whether the hotel booking invoice download action should be shown.
 *
 * @param {Object} params - The parameters object.
 * @param {string} params.paymentStatus - The current payment status.
 * @returns {boolean} - Returns `true` if the payment status is "SUCCESS", otherwise `false`.
 */
export function showHotelInvoiceDownloadAction({ paymentStatus }) {
  // Return false if paymentStatus is not provided
  if (!paymentStatus) return false;

  // Check if the payment status is "SUCCESS" to allow invoice download
  return paymentStatus === HOTEL_PAYMENT_STATUS.SUCCESS;
}

/**
 * Determines whether the hotel email action should be shown based on booking status.
 *
 * @param {Object} params - The parameters object.
 * @param {string} params.bookingStatus - The current booking status.
 * @returns {boolean} - Returns `true` if the booking status is "PAID" or "CANCELLED", otherwise `false`.
 */
export function showHotelEmailAction({ bookingStatus }) {
  if (!bookingStatus) return false;

  return (
    bookingStatus === HOTEL_BOOKING_STATUS.PAID ||
    bookingStatus === HOTEL_BOOKING_STATUS.CANCELLED
  );
}

/**
 * Determines whether the hotel booking edit action should be displayed.
 *
 * @param {Object} params - The parameters object.
 * @param {string} params.bookingStatus - The current status of the hotel booking.
 * @returns {boolean} - Returns `true` if the booking status is not "VOID"; otherwise, returns `false`.
 */
export function showHotelBookingEditAction({ bookingStatus }) {
  // Allow edit action only if the booking status is not "VOID"
  return bookingStatus !== HOTEL_BOOKING_STATUS.VOID;
}

