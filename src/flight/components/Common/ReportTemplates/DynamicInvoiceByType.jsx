import { lazy } from '@loadable/component';
import { useQuery } from '@tanstack/react-query';
import { Suspense, forwardRef } from 'react';
import { useParams } from 'react-router-dom';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import CustomLoading from '../../SharedLayouts/CustomLoading';

const CustomInvoice = lazy(() => import('./Invoices/CustomInvoice'));
const TicketRefundInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketRefundInvoiceTemplate'
    )
);
const TicketPaymentReverseInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketPaymentReversalInvoiceTemplate'
    )
);
const TicketReIssueInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketReIssueInvoiceTemplate'
    )
);
const TicketIssueInvoiceTemplate = lazy(
  () =>
    import(
      '../../BookingAndTicket/Shared/InvoiceTemplates/TicketIssueInvoiceTemplate'
    )
);

// Id	Name
// 1	TicketIssue
// 2	Reissue
// 3	CreditNote
// 4	Custom
// 5	Payment Reversal

const getApiEndpointByType = (type, bookingInvoiceId, bookingId) => {
  switch (type) {
    case 1:
      return `/api/CustomerReport/GetBookingIssueInfo?BookingId=${bookingId}`;

    case 2:
      return `/api/CustomerReport/GetBookingReIssueInfo?InvoiceId=${bookingInvoiceId}`;

    case 3:
      return `/api/CustomerReport/GetBookingRefundInfo?InvoiceId=${bookingInvoiceId}`;

    case 4:
      return `/api/AllTicket/GetCustomInvoiceInfoForReport/${bookingInvoiceId}`;

    case 5:
      return `/api/CustomerReport/GetBookingPaymentReversalInfo?InvoiceId=${bookingInvoiceId}`;

    // case 6:
    //   return `/api/CustomerReport/GetBookingPaymentReversalInfo?InvoiceId=${bookingInvoiceId}`;

    case 7:
      return `api/CustomerReport/GetBookingAddonsRefundInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;

    // case 8:
    //   return `/api/CustomerReport/GetBookingPaymentReversalInfo?InvoiceId=${bookingInvoiceId}`;

    case 9:
      return `api/CustomerReport/GetBookingAncillaryRefundInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;

    default:
      return '';
  }
};

const getInvoiceByType = (type) => {
  switch (type) {
    case 1:
      return TicketIssueInvoiceTemplate;

    case 2:
      return TicketReIssueInvoiceTemplate;

    case 3:
      return TicketRefundInvoiceTemplate;

    case 4:
      return CustomInvoice;

    case 5:
      return TicketPaymentReverseInvoiceTemplate;

    // case 6:
    //   return TicketPaymentReverseInvoiceTemplate;

    case 7:
      return TicketPaymentReverseInvoiceTemplate;

    // case 8:
    //   return TicketPaymentReverseInvoiceTemplate;

    case 9:
      return TicketPaymentReverseInvoiceTemplate;

    default:
      return <div>No Invoice</div>;
  }
};

const DynamicInvoiceByType = (
  { bookingInvoiceId = null, invoiceTypeId = null, ticketBookingId = null },
  ref
) => {
  const { bookingId = '' } = useParams();
  const targetBookingId = ticketBookingId || bookingId;

  const {
    data: { data: invoiceData = {} } = {},
    isLoading: invoiceDataLoading
  } = useQuery(
    [getApiEndpointByType(invoiceTypeId, bookingInvoiceId, targetBookingId)],
    {
      enabled: !!bookingInvoiceId && !!getApiEndpointByType(invoiceTypeId),
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const InvoiceComponent = getInvoiceByType(invoiceTypeId);

  return (
    <Suspense fallback={<CustomLoading />}>
      {invoiceDataLoading ? (
        <CustomLoading />
      ) : (
        <div ref={ref}>
          <InvoiceComponent ticketData={invoiceData} />
        </div>
      )}
    </Suspense>
  );
};

export default forwardRef(DynamicInvoiceByType);
