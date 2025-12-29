import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import EmptyAreaController from '../../../../common/components/FormComponents/EmptyAreaController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import CustomLoading from '../../../../flight/components/SharedLayouts/CustomLoading';
import { notifyError } from '../../../../flight/components/SharedLayouts/Toaster';
import { validateAmount } from '../../../../utilities/validationUtils';
import useAdminPanelCreate from '../../../hooks/useAdminPanelCreate';

const PaymentExpireTimeLimit = () => {
  // schema

  const paymentExpireTimeLimitSchema = yup
    .number()
    .typeError('This field is Required')
    .min(
      0.01,
      'Enter a number greater than 0 and up to 720, with up to 2 decimal places'
    )
    .max(
      720,
      'Enter a number between 0.01 and 720, with up to 2 decimal places'
    )
    .test(
      'valid-range',
      'Enter a number between 0.01 and 720, with up to 2 decimal places',
      (value) => {
        if (value === undefined || value === null) return false;
        const numericValue = parseFloat(value);
        // Regex to ensure there are up to two decimal places
        const isValidDecimalPlaces = /^-?\d+(\.\d{1,2})?$/.test(
          value.toString()
        );
        return (
          isValidDecimalPlaces && numericValue >= 0.01 && numericValue <= 720
        );
      }
    );

  const general_configuration_schema = yup
    .object()
    .shape({
      flightPaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      flightInvoicePaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      groupFarePaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      greetingExpireTimeLimit: paymentExpireTimeLimitSchema,
      insurancePaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      tourPaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      flightReissueQuotationExpireTimeLimit: paymentExpireTimeLimitSchema,
      flightRefundQuotationExpireTimeLimit: paymentExpireTimeLimitSchema,
      visaPaymentExpireTimeLimit: paymentExpireTimeLimitSchema,
      minimumEligibleEMIAmount: validateAmount()
        .min(1, "Minimum Eligible EMI Amount can't be zero")
        .required('Minimum Eligible EMI Amount is required.'),
      userInActiveDurationDay: yup
        .number()
        .integer('Enter an Integer number')
        .typeError('This field is Required')
        .min(1, 'Enter an Integer number greater than 0')
        .required('This field is Required')
    })
    .required();

  const {
    data: { data: generalConfigurationData = {} } = {},
    refetch: dataRefetch,
    isLoading
  } = useQuery([`/api/GeneralConfiguration/GetCurrentGeneralConfiguration`], {
    cacheTime: 0,
    onSuccess: (res) => {
      setFormValues(res.data);
    },
    onError: (error) => {
      notifyError(error.response.data.message);
    }
  });

  // ADD mutation
  const {
    mutate: generalConfigurationMutate,
    isLoading: generalConfigurationLoading
  } = useAdminPanelCreate({
    endpoint: '/api/GeneralConfiguration/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();

    inputFields?.forEach((el) => {
      setValue(el.name, data[el.name]);
    });
  };

  // submit form
  const onSubmit = (data) => {
    generalConfigurationMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(general_configuration_schema)
  });

  const inputFields = [
    {
      name: 'flightPaymentExpireTimeLimit',
      label: (
        <>
          Flight <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'flightInvoicePaymentExpireTimeLimit',
      label: (
        <>
          Flight Invoice <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'groupFarePaymentExpireTimeLimit',
      label: (
        <>
          Group Fare <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'greetingExpireTimeLimit',
      label: (
        <>
          Greeting <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'tourPaymentExpireTimeLimit',
      label: (
        <>
          Tour <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'visaPaymentExpireTimeLimit',
      label: (
        <>
          Visa <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'insurancePaymentExpireTimeLimit',
      label: (
        <>
          Insurance <small className="fs-12"> (Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'minimumEligibleEMIAmount',
      label: 'Minimum EMI Amount',
      required: true,
      inputProps: {
        placeholder: 'Enter Minimum Eligible EMI Amount',
        type: 'number'
      }
    },
    {
      name: 'userInActiveDurationDay',
      label: (
        <>
          User Inactive Duration <small className="fs-12">(Days)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter User Inactive Duration',
        type: 'number'
      }
    },
    {
      name: '',
      controller: EmptyAreaController
    },
    {
      name: 'flightReissueQuotationExpireTimeLimit',
      label: (
        <>
          Reissue Quotation Expire <small className="fs-12">(Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter Refund Quotation Expire',
        type: 'number'
      }
    },
    {
      name: 'flightRefundQuotationExpireTimeLimit',
      label: (
        <>
          Refund Quotation Expire <small className="fs-12">(Minutes)</small>
        </>
      ),
      required: true,
      inputProps: {
        placeholder: 'Enter Refund Quotation Expire',
        type: 'number'
      }
    }
  ];
  return (
    <div>
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Payment Expire Time Limit</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {isLoading ? (
                  <CustomLoading fullscreen={false} />
                ) : (
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                      isLoading={isLoading}
                    />

                    <SimpleFormActions
                      saveText={'Save Changes'}
                      isLoading={generalConfigurationLoading}
                      onFormReset={() =>
                        setFormValues(generalConfigurationData)
                      }
                    />
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentExpireTimeLimit;
