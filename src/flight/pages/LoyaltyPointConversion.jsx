import { useQuery } from '@tanstack/react-query';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { validateNumber } from '../../utilities/validationUtils';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import useFlightCreate from '../hooks/useFlightCreate';

const LoyaltyPointConversion = () => {
  const schema = yup
    .object()
    .shape({
      minimumRedeemPoints: validateNumber()
        .required('Minimum Redeem Point is required')
        .max(99999999, 'Max 8 digits allowed')
        .integer('Minimum Redeem Point should be an integer'),
      conversionPoint: validateNumber()
        .required('Conversion Point is required')
        .min(0, 'Conversion Point should greater than or equal to 0')
        .max(99999999, 'Max 8 digits allowed')
        .integer('Conversion Point should be an integer'),
      conversionRate: validateNumber()
        .required('Conversion Rate is required')
        .min(0, 'Conversion Rate should greater than or equal to 0')
        .max(20, 'Conversion Rate should less than or equal to 20')
        .integer('Conversion Rate should be an integer')
    })
    .required();

  const { control, handleSubmit, setValue } = useValidatedForm(schema);

  const formInputs = [
    {
      name: 'minimumRedeemPoints',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'conversionPoint',
      required: true,
      inputProps: {
        placeholder: 'Enter Conversion Point',
        type: 'number'
      }
    },
    {
      name: 'conversionRate',
      label: 'Conversion Rate (BDT)',
      required: true,
      inputProps: {
        placeholder: 'Enter Conversion Rate (BDT)',
        type: 'number'
      }
    }
  ];

  const setFormValues = (data) => {
    setValue('minimumRedeemPoints', data?.minimumRedeemPoints);
    setValue('conversionPoint', data?.conversionPoint);
    setValue('conversionRate', data?.conversionRate);
  };
  //#endregion

  const { data: { data: data = {} } = {}, refetch } = useQuery(
    [`/api/LoyaltyConfiguration/GetLoyaltyConversion`],
    {
      cacheTime: 0,
      onSuccess: (res) => {
        setFormValues(res.data);
      },
      onError: (error) => {
        notifyError(error.response.data.message);
      }
    }
  );

  const { mutate: addUpdateMutation, isLoading: addUpdateLoading } =
    useFlightCreate({
      endpoint: '/api/LoyaltyConfiguration/LoyaltyConversionAddUpdate',
      onSuccess: () => {
        refetch();
      }
    });

  const handleFormSubmit = (data) => {
    addUpdateMutation({ ...data, id: data?.id });
  };

  //#endregion

  return (
    <div>
      <PageTitle
        activeMenu="Loyalty Point Conversion"
        motherMenu="Discount Setup"
      />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode.Add}
        updateComponentCode={FlightComponentCode.Update}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Loyalty Point Conversion</h4>
          </div>
          <div className="card-body">
            <form
              onSubmit={handleSubmit(handleFormSubmit)}
              id="loyalty-conversion-form">
              <SimpleFormBuilder
                isSingleColumn
                control={control}
                formInputs={formInputs}
              />
              <SimpleFormActions
                isSingleColumn
                onFormReset={() => setFormValues(data)}
                onUpdateReset={() => setFormValues(data)}
                isLoading={addUpdateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>
    </div>
  );
};

export default LoyaltyPointConversion;
