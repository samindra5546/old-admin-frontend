const FAILED_PAYMENT = 1;
const SUCCESSFUL_PAYMENT = 2;
const PENDING_FOR_TICKET_MODERATION = 3;
const ESCALATED_TICKET = 4;
const AUTO_ISSUED_TICKET = 5;
const MANUALLY_ISSUED_TICKET = 6;
const TICKET_CANCELED = 7;
const TICKET_VOID = 8;
const TICKET_REFUND_REQUEST = 9;
const TICKET_REFUNDED = 10;
const TICKET_REISSUE_REQUEST = 11;
const TICKET_REISSUED = 12;
const TICKET_REFUND_REQUEST_FORWARDED = 13;
const TICKET_REFUND_INVOICE_APPROVED = 14;
const TICKET_PAYMENT_REVERSED = 15;

export const getUrlByTicketFinalStatus = (
  ticketStatus,
  bookingId,
  forGlobalPNRSearch = false,
  isBusiness = false,
  isVoid = false,
  isPaymentNotPaid = false
) => {
  if (isNaN(ticketStatus) && !forGlobalPNRSearch) return '/';

  if (forGlobalPNRSearch) {
    if (isBusiness && isPaymentNotPaid) {
      return `/invalid-business-tickets/invoice-registry/${bookingId}`;
    }
    if (!ticketStatus) {
      return  `/invalid-tickets/invoice-registry/${bookingId}`;
    }
  }

  switch (parseInt(ticketStatus)) {
    case FAILED_PAYMENT: // 1
      return `/failed-payments/invoice-registry/${bookingId}`;

    case SUCCESSFUL_PAYMENT: // 2
      return `/failed-auto-tickets/invoice-registry/${bookingId}`;

    case PENDING_FOR_TICKET_MODERATION: // 3
      return `/ticket-moderation/invoice-registry/${bookingId}`;

    case ESCALATED_TICKET: // 4
      return `/escalated-tickets/invoice-registry/${bookingId}`;

    case AUTO_ISSUED_TICKET: // 5
      return `/auto-issued-tickets/invoice-registry/${bookingId}`;

    case MANUALLY_ISSUED_TICKET: // 6
      return `/manually-issued-tickets/invoice-registry/${bookingId}`;

    case TICKET_CANCELED: // 7
      return `/cancelled-tickets/invoice-registry/${bookingId}`;

    case TICKET_VOID: // 8
      return `/void-tickets/invoice-registry/${bookingId}`;

    case TICKET_REFUND_REQUEST: // 9
      return `/refund-requests/invoice-registry/${bookingId}`;

    case TICKET_REFUNDED: // 10
      return isVoid
        ? `/void-tickets/invoice-registry/${bookingId}`
        : `/refunded-tickets/invoice-registry/${bookingId}`;

    case TICKET_REISSUE_REQUEST: // 11
      return `/reissue-requests/invoice-registry/${bookingId}`;

    case TICKET_REISSUED: // 12
      return `/reissued-tickets/invoice-registry/${bookingId}`;

    case TICKET_REFUND_REQUEST_FORWARDED: // 13
      return `/refund-approval-queue/invoice-registry/${bookingId}`;

    case TICKET_REFUND_INVOICE_APPROVED: // 14
      return `/pending-manual-refund/invoice-registry/${bookingId}`;

    case TICKET_PAYMENT_REVERSED: // 15
      return `/payment-reversal/invoice-registry/${bookingId}`;

    default:
      return '/';
  }
};
