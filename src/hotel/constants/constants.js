/**
 * ROUTE CONSTANTS
 */
export const PACKAGE_BOOKING = '/package-booking';

export const HOTEL_REFUND_ROUTES = {
  reservationList: '/hotel-reservation-list',
  reservationToInit: (id) => `/hotel-reservation-list/refund/${id}`,
  initiateList: '/hotel-refund-initiate-list',
  initToApprovalQueue: (id) => `/hotel-refund-initiate-list/approval/${id}`,
  approvalQueueList: '/hotel-refund-queue-list',
  queueToManualRefund: (id) => `/hotel-refund-queue-list/approve/${id}`,
  manualPendingList: '/hotel-pending-manual-refund-list',
  manualPendingToRefund: (id) =>
    `/hotel-pending-manual-refund-list/refunded/${id}`,
  refundedList: '/hotel-refunded-list'
};

export const HOTEL_REFUND_API_ENDPOINTS = {
  refundInitiate: '/refund/refund-initiate',
  refunded: '/refund/refunded',
  refundRejected: '/refund/refund-rejected',
  refundInProgress: '/refund/refund-inprogress',
  refundInitiateList: ({ page, size }) =>
    `/refund/refund-initiated/list?pageNumber=${page}&pageSize=${size}`,
  refundCancelled: '/refund/refund-cancelled',
  refundApproved: '/refund/refund-approved',
  pendingManualList: ({ page, size }) =>
    `/refund/refund-approved/list?pageNumber=${page}&pageSize=${size}`,
  approvalQueueList: ({ page, size }) =>
    `/refund/approval-queue/list?pageNumber=${page}&pageSize=${size}`,
  refundedList: ({ page, size }) =>
    `/refund/refunded/list?pageNumber=${page}&pageSize=${size}`,
  checkSupplierInvoice: ({ bookingId }) =>
    `/refund/check-supplier-invoice/${bookingId}`
};

// Hotel Booking Status
export const HOTEL_BOOKING_STATUS = Object.freeze({
  PAID: 'Paid',
  UNPAID: 'Unpaid',
  FAILED: 'Failed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
  CANCEL_REQUESTED: 'Cancel Requested',
  VOID: 'Void',
  COMPLETED: 'Completed'
});

export const HOTEL_BOOKING_STATUS_CLASSES = Object.freeze({
  [HOTEL_BOOKING_STATUS.PAID]: 'badge rounded-pill bg-success',
  [HOTEL_BOOKING_STATUS.UNPAID]: 'badge rounded-pill bg-warning',
  [HOTEL_BOOKING_STATUS.FAILED]: 'badge rounded-pill bg-secondary',
  [HOTEL_BOOKING_STATUS.CANCELLED]: 'badge rounded-pill bg-danger',
  [HOTEL_BOOKING_STATUS.REFUNDED]: 'badge rounded-pill bg-primary',
  [HOTEL_BOOKING_STATUS.CANCEL_REQUESTED]: 'badge rounded-pill bg-info',
  [HOTEL_BOOKING_STATUS.VOID]: 'badge rounded-pill bg-warning text-black',
  [HOTEL_BOOKING_STATUS.COMPLETED]: 'badge rounded-pill bg-success'
});

// Hotel Payment Status
export const HOTEL_PAYMENT_STATUS = Object.freeze({
  GATEWAY_REQUEST_FAILED: 'Gateway Request Failed',
  CANCELLED: 'Payment cancelled',
  DECLINED: 'Payment declined',
  VERIFICATION_FAILED: 'Gateway verification failed',
  SUCCESS: 'Payment success'
});

export const HOTEL_PAYMENT_STATUS_CLASSES = Object.freeze({
  [HOTEL_PAYMENT_STATUS.GATEWAY_REQUEST_FAILED]: 'badge rounded-pill bg-danger',
  [HOTEL_PAYMENT_STATUS.CANCELLED]: 'badge rounded-pill bg-danger',
  [HOTEL_PAYMENT_STATUS.DECLINED]: 'badge rounded-pill bg-danger',
  [HOTEL_PAYMENT_STATUS.VERIFICATION_FAILED]: 'badge rounded-pill bg-danger',
  [HOTEL_PAYMENT_STATUS.SUCCESS]: 'badge rounded-pill bg-primary'
});

// Hotel Refund Status
export const HOTEL_REFUND_STATUS = Object.freeze({
  INITIATED: 'Refund Initiated',
  IN_PROGRESS: 'Refund In Progress',
  CANCELLED: 'Refund Cancelled',
  REJECTED: 'Refund Rejected',
  APPROVED: 'Refund Approved',
  REFUNDED: 'Refunded'
});

// visa settlement status
export const VISA_SETTLEMENT_STATUS = Object.freeze({
  FULL_PAID: 'Full Payment'
});

export const HOTEL_REFUND_STATUS_CLASSES = Object.freeze({
  [HOTEL_REFUND_STATUS.INITIATED]: 'badge rounded-pill bg-secondary',
  [HOTEL_REFUND_STATUS.IN_PROGRESS]: 'badge rounded-pill bg-secondary',
  [HOTEL_REFUND_STATUS.CANCELLED]: 'badge rounded-pill bg-danger',
  [HOTEL_REFUND_STATUS.REJECTED]: 'badge rounded-pill bg-danger',
  [HOTEL_REFUND_STATUS.APPROVED]: 'badge rounded-pill bg-primary',
  [HOTEL_REFUND_STATUS.REFUNDED]: 'badge rounded-pill bg-primary'
});

export const REFUND_ACTION_BUTTONS_LABEL = Object.freeze({
  refundInitiate: 'Initiate Refund',
  markAsRefundable: 'Mark as Refundable',
  cancel: 'Cancel Refund',
  approve: 'Approve',
  refunded: 'Refunded'
});

export const REFUND_ACTION_BUTTONS_TOOLTIP_LABEL = Object.freeze({
  reservationToInit: 'Initiate Refund',
  initToApprovalQueue: 'Refundable',
  queueToManualRefund: 'Approve',
  manualPendingToRefund: 'Refunded'
});

export const HOTEL_VOID_ROUTES = {
  reservationToInit: (id) => `/hotel-reservation-list/void/${id}`
};

export const VOID_ACTION_BUTTONS_LABEL = Object.freeze({
  voidInitiate: 'Void'
});

export const VOID_ACTION_BUTTONS_TOOLTIP_LABEL = Object.freeze({
  reservationToInit: 'Initiate Void'
});

export const HOTEL_VOID_API_ENDPOINTS = {
  voidInitiate: '/void/booking-void'
};

