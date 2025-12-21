import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import PaymentReceivedInfoTable from './PaymentReceivedInfoTable';
import PaymentReceivedSearch from './PaymentReceivedSearch';

const PaymentReceivedHeader = ({
  setServiceId,
  setBookingId,
  setQuery,
  customerInfoData,
  customerInfoLoading
}) => {
  //.........getting payment Received service Data.........//
  const { data: { data: serviceData = [] } = {} } = useQuery(
    ['/api/PaymentReceive/GetDropdownForService'],
    {
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const schema = yup.object().shape({
    ServiceId: yup.string().required('This is required'),
    BookingOrRequestID: yup.string().required('This is required')
  });

  // Hook Form Initalize
  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const onSubmit = (data) => {
    setServiceId(data.ServiceId ?? '');
    setBookingId(data.BookingOrRequestID ?? '');
    // set query for search data
    const searchQuery = Object.entries(data)
      ?.map(([key, value]) => `${key}=${value}`)
      .join('&');
    setQuery(searchQuery);
  };

  return (
    <div className="row">
      <div className="col-xl-12">
        <PaymentReceivedSearch
          data={serviceData}
          control={control}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          reset={reset}
          dataLoading={customerInfoLoading}
          setServiceId={setServiceId}
          setBookingId={setBookingId}
          setQuery={setQuery}
        />
      </div>
      <div className="col-xl-12">
        <PaymentReceivedInfoTable
          data={customerInfoData}
          dataLoading={customerInfoLoading}
        />
      </div>
    </div>
  );
};

export default PaymentReceivedHeader;
