import { useParams } from 'react-router-dom';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { BookingDetailsContent } from '../../Reservation/Extranet/HotelBookingDetailsModal';
import { useState } from 'react';
import { HotelVoidInitiateModal } from './HotelVoidInitiateModal';
import { VOID_ACTION_BUTTONS_LABEL } from '../../../constants/constants';
import { HotelBookingCycle } from '../../booking-cycle/BookingCycle';

const HotelVoidInitiate = () => {
  const { id } = useParams();

  if (!id) {
    return null;
  }

  const [showVoidModal, setShowVoidModal] = useState(false);

  const {
    data: bookingDetailsData,
    isFetching: isBookingDetailsDataFetching,
    refetch
  } = useGetQuery(['bookingDetailsData', id], `/bookings/${id}`, {
    enabled: !!id
  });

  function handleOpenVoidModal() {
    setShowVoidModal(true);
  }

  function handleCloseVoidModal() {
    setShowVoidModal(false);
  }

  const disabledAction = !bookingDetailsData?.showVoidAction;

  return (
    <>
      <PageTitle
        activeMenu="Hotel Void Initiate"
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
                  onClick={handleOpenVoidModal}>
                  {VOID_ACTION_BUTTONS_LABEL.voidInitiate}
                </button>
              </div>
            }
          />
        </div>
      </div>

      {showVoidModal && (
        <HotelVoidInitiateModal
          id={id}
          onClose={handleCloseVoidModal}
          showModal={showVoidModal}
          refetch={refetch}
        />
      )}
    </>
  );
};

export default HotelVoidInitiate;

