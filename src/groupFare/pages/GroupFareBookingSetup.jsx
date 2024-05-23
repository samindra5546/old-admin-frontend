import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import BookingInfoUpdateForm from '../components/Reservation/BookingSetup/BookingInfoUpdateForm';
import BookingPaymentRegistry from '../components/Reservation/BookingSetup/BookingPaymentRegistry';
import BookingRequestSearch from '../components/Reservation/BookingSetup/BookingRequestSearch';

const GroupFareBookingSetup = () => {
  const { bookingId = 0 } = useParams();
  const [bookingIdQuery, setBookingIdQuery] = useState(bookingId);
  const [bookingCodeQuery, setBookingCodeQuery] = useState('');

  const handleBookingCodeChange = (code = '') => {
    setBookingCodeQuery(code);
    setBookingIdQuery(0);
  };

  const {
    data: { data: bookingInfo } = {},
    isLoading: bookingInfoLoading,
    refetch: bookingInfoRefetch
  } = useQuery(
    [
      `/api/Booking/GetBookingInfo?BookingId=${bookingIdQuery}&BookingCode=${bookingCodeQuery}`,
      bookingIdQuery,
      bookingCodeQuery
    ],
    {
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      cacheTime: 0,
      enabled: Boolean(bookingIdQuery || bookingCodeQuery)
    }
  );

  return (
    <div>
      <PageTitle
        isBack
        activeMenu={'Group Fare Booking Setup'}
        motherMenu={'Inquiry & Bookings'}
      />

      <BookingRequestSearch
        bookingCodeQuery={bookingInfo?.requestCode}
        bookingDate={bookingInfo?.requestDate}
        handleBookingCodeChange={handleBookingCodeChange}
      />

      {!bookingIdQuery && !bookingCodeQuery ? (
        <div className="card alert alert-warning" role="alert">
          <p className="m-0">
            Provide <strong>Request ID</strong> to get booking info
          </p>
        </div>
      ) : bookingInfoLoading ? (
        <div className="card alert alert-warning" role="alert">
          <CustomLoading fullscreen={false} />
        </div>
      ) : (
        <div>
          {!bookingInfo?.requestCode ? (
            <div className="card alert alert-danger" role="alert">
              <p className="m-0">
                Booking with provided <strong>Request ID</strong> is not found
              </p>
            </div>
          ) : (
            <Tabs
              defaultActiveKey={0}
              id="uncontrolled-tab-example"
              className="custom-tab border-0 ps-2">
              <Tab title={'Booking'} eventKey={0}>
                <BookingInfoUpdateForm
                  bookingInfo={bookingInfo}
                  bookingInfoRefetch={bookingInfoRefetch}
                />
              </Tab>

              <Tab title={'Payment Registry & History'} eventKey={1}>
                <BookingPaymentRegistry
                  bookingInfo={bookingInfo}
                  bookingInfoRefetch={bookingInfoRefetch}
                />
              </Tab>
            </Tabs>
          )}
        </div>
      )}
    </div>
  );
};

export default GroupFareBookingSetup;
