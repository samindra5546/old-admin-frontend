import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { handleOnErrorValidationMessage } from '../../../../flight/helpers/validationMessageHandler';
import OfflinePaymentInfoTable from './OfflinePaymentInfoTable';
import OfflinePaymentSearch from './OfflinePaymentSearch';

const OfflinePaymentHeader = ({
  setServiceId,
  setInvoiceCode,
  setQuery,
  customerInfoData,
  customerInfoLoading
}) => {

  const schema = yup.object().shape({
    InvoiceCode: yup.string().required('This is required')
  });

  // Hook Form Initalize
  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const onSubmit = (data) => {
    setInvoiceCode(data.InvoiceCode ?? '');
    // set query for search data
    const payload = {
      invoiceCode: data.InvoiceCode
    };
    const searchQuery = Object.entries(payload)
      ?.map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
    setQuery(searchQuery);
  };

  return (
    <div className="row">
      <div className="col-xl-12">
        <OfflinePaymentSearch
          control={control}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          reset={reset}
          dataLoading={customerInfoLoading}
          setQuery={setQuery}
        />
      </div>
      <div className="col-xl-12">
        <OfflinePaymentInfoTable
          data={customerInfoData}
          dataLoading={customerInfoLoading}
        />
      </div>
    </div>
  );
};

export default OfflinePaymentHeader;
