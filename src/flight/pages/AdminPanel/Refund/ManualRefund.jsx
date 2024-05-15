import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import BookingInfoTable from '../../../components/RefundPayment/ManualRefund/BookingInfoTable';
import BookingSearchForm from '../../../components/RefundPayment/ManualRefund/BookingSearchForm';
import ManualRefundSubmission from '../../../components/RefundPayment/ManualRefund/ManualRefundSubmission';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { notifyError } from '../../../components/SharedLayouts/Toaster';

const ManualRefund = () => {
  const [searchParam, setSearchParam] = useSearchParams();
  const serviceIdFromUrl = searchParam.get('serviceId') || '';
  const requestIdFromUrl = searchParam.get('requestId') || '';

  const [serviceId, setServiceId] = useState(serviceIdFromUrl);
  const [bookingId, setBookingId] = useState(requestIdFromUrl);

  const {
    data: { data: bookingData = {} } = {},
    isLoading: isBookingDataLoading,
    refetch: refetchBookingData
  } = useQuery(
    [
      `/api/ManualRefund/GetBookingInfoForRefund?ServiceId=${serviceId}&BookingOrRequestID=${bookingId}`
    ],
    {
      enabled: !!serviceId && !!bookingId,
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const clearBookingServiceIds = () => {
    setServiceId('');
    setBookingId('');
    setSearchParam({});
  };

  return (
    <>
      <PageTitle
        activeMenu="Manual Refund"
        motherMenu="Refund"
        isBack={requestIdFromUrl && serviceIdFromUrl}
      />

      <div className="card">
        <div className="card-header d-block pb-0">
          <h4 className="card-title">Manual Refund</h4>
          <BookingSearchForm
            clearBookingService={clearBookingServiceIds}
            setServiceId={setServiceId}
            setBookingId={setBookingId}
            disableActions={bookingId && isBookingDataLoading}
          />
        </div>
        <div className="card-body">
          <BookingInfoTable bookingData={bookingData} />
        </div>
      </div>

      {!bookingData?.refundAmount && (
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Manual Refund Details</h4>
          </div>
          <div className="card-body">
            <ManualRefundSubmission
              serviceId={serviceId}
              bookingOrRequestID={bookingId}
              successCallback={refetchBookingData}
              disableActions={!bookingId || !bookingData?.id}
              maxRefundAmount={bookingData?.receiveAmount}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default ManualRefund;
