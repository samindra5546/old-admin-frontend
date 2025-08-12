import { useState } from 'react';
import { useGetQuery } from '../../../shared/api/Mutations';
import MailInvoiceContainer from '../../../shared/components/MailInvoiceContainer';
import { VisaBookingPaymentHistoryTable } from './payment-history-table';
import { SupplierSettlementTabContent } from '../common/SupplierSettlementTabContent';

export const TableView = ({ bookingId }) => {
  const [rowId, setRowId] = useState(null);

  const { data: payments, isLoading } = useGetQuery(
    ['payment-claim'],
    `/visaClaimGeneration?bookingId=${bookingId}`,
    {
      enabled: !!bookingId
    }
  );

  const { data: bookingDetails, isLoading: isLoadingBookingDetails } =
    useGetQuery(['booking-details', bookingId], `/visaBooking/${bookingId}`, {
      enabled: !!bookingId
    });

  return (
    <>
      {Array.isArray(payments?.claimGenerationListDataResponse) &&
      payments?.claimGenerationListDataResponse?.length > 0 ? (
        <VisaBookingPaymentHistoryTable
          paymentData={payments}
          setRowID={setRowId}
          isLoading={isLoading}
          tableViewMode={true}
          // setClaimData={setClaimData}
        />
      ) : (
        <p className="d-flex justify-content-center bg-success text-white">
          No Payment Data Available
        </p>
      )}

      {bookingDetails && (
        <SupplierSettlementTabContent bookingDetails={bookingDetails} />
      )}

      {!!rowId && (
        <MailInvoiceContainer
          bookingId={bookingId}
          notificationArea="VISA_BOOKING_PAYMENT"
          module="visa"
          show={rowId}
          claimId={rowId}
          setShow={setRowId}
        />
      )}
    </>
  );
};

