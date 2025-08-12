import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { useState } from 'react';
import { HotelRefundInitiateModal } from './HotelRefundInitiateModal';
import {
  HOTEL_REFUND_API_ENDPOINTS,
  REFUND_ACTION_BUTTONS_LABEL
} from '../../../constants/constants';
import { HotelBookingCycle } from '../../booking-cycle/BookingCycle';
import Swal from 'sweetalert2';

const HotelRefundInitiate = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showRefundModal, setShowRefundModal] = useState(false);

  const {
    data: bookingDetailsData,
    isFetching: isBookingDetailsDataFetching,
    refetch
  } = useGetQuery(['bookingDetailsData', id], `/bookings/${id}`, {
    enabled: !!id
  });

  const {
    data: checkSupplierInvoiceData,
    isFetching: checkSupplierInvoiceDataFetching
  } = useGetQuery(
    ['checkSupplierInvoiceData', id],
    HOTEL_REFUND_API_ENDPOINTS.checkSupplierInvoice({ bookingId: id }),
    {
      enabled: !!id
    }
  );

  async function handleOpenRefundModal() {
    if (!id) return;

    const { invoiceExists } = checkSupplierInvoiceData || {};

    if (invoiceExists) {
      setShowRefundModal(true);
    } else {
      const result = await Swal.fire({
        title: 'No Supplier Invoice Found',
        text: 'Are you sure you want to initiate a refund without a supplier invoice?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, proceed',
        cancelButtonText: 'Cancel'
      });

      if (result.isConfirmed) {
        setShowRefundModal(true);
      }
    }
  }

  function handleCloseRefundModal() {
    setShowRefundModal(false);
  }

  const disabledAction =
    !bookingDetailsData?.showRefundAction || checkSupplierInvoiceDataFetching;

  return (
    <>
      <PageTitle
        activeMenu="Hotel Refund Initiate"
        motherMenu="Hotel Reservation List"
        isBack
      />

      {id && <HotelBookingCycle bookingId={id} />}

      <div className="card">
        <div className="card-body">
          <BookingDetailsContent
            data={bookingDetailsData}
            isLoading={isBookingDetailsDataFetching}
            refundAction={
              <div className="my-3 d-flex justify-content-center gap-3 custom-button flex-wrap">
                <button
                  className="btn"
                  disabled={disabledAction}
                  onClick={handleOpenRefundModal}>
                  {REFUND_ACTION_BUTTONS_LABEL.refundInitiate}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showRefundModal && (
        <HotelRefundInitiateModal
          id={id}
          onClose={handleCloseRefundModal}
          showModal={showRefundModal}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default HotelRefundInitiate;

