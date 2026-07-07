import * as yup from 'yup';
import ReactSelectInputController from '../../../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import useValidatedForm from '../../../../common/hooks/useValidatedForm';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

const TransactionLogSearchForm = ({
  setSearchQuery = () => {},
  isLoading = false
}) => {
  const searchSchema = yup
    .object()
    .shape({
      uniqueTransId: yup
        .string()
        .trim()
        .required('Unique Transaction ID required'),
      clientType: yup.string().trim().required('Client type is required')
    })
    .required();

  const { control, handleSubmit, reset } = useValidatedForm(searchSchema);

  const onFormSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setSearchQuery(searchQuery);
  };

  const onFormReset = () => {
    reset();
    setSearchQuery('');
  };

  const formInputs = [
    {
      name: 'uniqueTransId',
      label: 'Unique Transaction ID',
      required: true,
      inputProps: {
        placeholder: 'Enter Unique Transaction ID'
      }
    },
    {
      name: 'logType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: [
          'Search',
          'BrandedFares',
          'RePrice',
          'Book',
          'Ticket',
          'ImportPnr',
          'Cancel',
          'FareRules',
          'RefundEligibility',
          'Refund',
          'ReissueEligibility',
          'Reissue',
          'Auth',
          'Ancillary',
          'AddAncillary',
          'Baggage'
        ].map((type) => ({
          id: type,
          name: convertToTitleCase(type)
        }))
      }
    },
    {
      name: 'dataType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: ['Test', 'Live'].map((type) => ({
          id: `${type}`,
          name: type
        }))
      }
    },
    {
      name: 'clientType',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        isClearable: true,
        options: [
          'Firsttrip',
          'Triplover',
          'Taketrip',
          'Takeoff',
          'Travelchamp'
        ].map((type) => ({
          id: `${type}`,
          name: type
        }))
      }
    }
  ];

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <SimpleFormBuilder control={control} formInputs={formInputs} />
      <SimpleFormActions
        saveText="Search"
        onFormReset={onFormReset}
        isLoading={isLoading}
      />
    </form>
  );
};

export default TransactionLogSearchForm;
