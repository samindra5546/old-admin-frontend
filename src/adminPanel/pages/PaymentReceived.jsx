import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import PaymentReceivedDetails from '../components/AdminPanel/PaymentReceived/PaymentReceivedDetails';
import PaymentReceivedHeader from '../components/AdminPanel/PaymentReceived/PaymentReceivedHeader';

const PaymentReceived = () => {
  const [serviceId, setServiceId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [query, setQuery] = useState('');

  //.........getting payment Received Info Data.........//
  const {
    data: { data: paymentReceivedInfoData = {} } = {},
    isFetching: isLoading,
    refetch: paymentReceivedInfoRefetch
  } = useQuery([`/api/PaymentReceive/GetBookingInfo?${query}`, query], {
    enabled: !!query,
    onError: (error) => {
      setQuery('');
      setServiceId('');
      setBookingId('');
      handleOnErrorValidationMessage(error);
    }
  });

  return (
    <>
      <PageTitle activeMenu="Payment Received" motherMenu="Payment" />

      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header flex-wrap gap-2 justify-content-between">
            <h4 className="card-title">Payment Received</h4>
          </div>
          <div className="card-body py-3">
            <PaymentReceivedHeader
              setServiceId={setServiceId}
              setBookingId={setBookingId}
              setQuery={setQuery}
              customerInfoData={paymentReceivedInfoData}
              customerInfoLoading={isLoading}
            />
          </div>
        </div>
        <PermissionWrapper componentCode={AdminComponentCode.Add}>
          {isLoading ? (
            <CustomLoading fullscreen={false} />
          ) : (
            Object.keys(paymentReceivedInfoData).length > 0 &&
            query.length > 0 &&
            bookingId.length > 0 &&
            serviceId.length > 0 &&
            paymentReceivedInfoData?.totalDueAmount > 0 && (
              <PaymentReceivedDetails
                serviceId={serviceId}
                bookingOrRequestID={bookingId}
                minPaymentDate={paymentReceivedInfoData?.bookingDate?.slice(
                  0,
                  19
                )}
                setServiceId={setServiceId}
                setBookingId={setBookingId}
                setQuery={setQuery}
                refetch={paymentReceivedInfoRefetch}
              />
            )
          )}
        </PermissionWrapper>
      </PermissionWrapper>
    </>
  );
};

export default PaymentReceived;
