import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import OfflinePaymentDetails from '../components/AdminPanel/OfflinePayment/OfflinePaymentDetails';
import OfflinePaymentHeader from '../components/AdminPanel/OfflinePayment/OfflinePaymentHeader';

const OfflinePayment = () => {
  const [serviceId, setServiceId] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [invoiceCode, setInvoiceCode] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [query, setQuery] = useState('');

  //.........getting offline payment Info Data.........//
  const {
    data: { data: offlinePaymentInfoData = {} } = {},
    isFetching: isLoading,
    refetch: offlinePaymentInfoRefetch
  } = useQuery([`/api/PaymentReceive/GetBookingInfoByInvoice?${query}`, query], {
    enabled: !!query,
    onError: (error) => {
      setQuery('');
      setServiceId('');
      setBookingId('');
      setInvoiceCode('');
      setBookingCode('');
      handleOnErrorValidationMessage(error);
    }
  });

  return (
    <>
      <PageTitle activeMenu="Offline Payment" motherMenu="Payment" />

      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header flex-wrap gap-2 justify-content-between">
            <h4 className="card-title">Offline Payment</h4>
          </div>
          <div className="card-body py-3">
            <OfflinePaymentHeader
              setServiceId={setServiceId}
              setBookingId={setBookingId}
              setInvoiceCode={setInvoiceCode}
              setBookingCode={setBookingCode}
              setQuery={setQuery}
              customerInfoData={offlinePaymentInfoData}
              customerInfoLoading={isLoading}
            />
          </div>
        </div>
        <PermissionWrapper componentCode={AdminComponentCode.Add}>
          {isLoading ? (
            <CustomLoading fullscreen={false} />
          ) : (
            Object.keys(offlinePaymentInfoData).length > 0 &&
            query.length > 0 &&
            bookingId.length > 0 &&
            serviceId.length > 0 &&
            offlinePaymentInfoData?.totalDueAmount > 0 && (
              <OfflinePaymentDetails
                serviceId={serviceId}
                bookingOrRequestID={bookingId}
                invoiceCode={invoiceCode}
                bookingCode={bookingCode}
                minPaymentDate={offlinePaymentInfoData?.bookingDate?.slice(
                  0,
                  19
                )}
                setServiceId={setServiceId}
                setBookingId={setBookingId}
                setInvoiceCode={setInvoiceCode}
                setBookingCode={setBookingCode}
                setQuery={setQuery}
                refetch={offlinePaymentInfoRefetch}
              />
            )
          )}
        </PermissionWrapper>
      </PermissionWrapper>
    </>
  );
};

export default OfflinePayment;
