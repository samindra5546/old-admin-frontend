import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { notifyError } from '../../../components/SharedLayouts/Toaster';
import useFlightCreate from '../../../hooks/useFlightCreate';

const GeneralConfiguration = () => {
  // schema
  const general_configuration_schema = yup
    .object({
      flightPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required'),
      flightInvoicePaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required'),
      groupFarePaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required'),
      greetingExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required'),
      insurancePaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required'),
      tourPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required'),
      visaPaymentExpireTimeLimit: yup
        .string()
        .test(
          'min0Maximum720Max2Decimal',
          'Enter number must be between 0 to 720 and Maximum 2 digit after decimal',
          (value) => {
            if (value) {
              return value.match(
                /^(?:0*(?:\d{1,2}(?:\.\d{0,2})?)?|720(?:\.0{1,2})?)$/
              );
            }
            return true;
          }
        )
        .required('This is Required')
    })
    .required();

  const {
    data: { data: generalConfigurationData = {} } = {},
    refetch: dataRefetch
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
  } = useFlightCreate({
    endpoint: '/api/GeneralConfiguration/AddUpdate',
    onSuccess: () => {
      dataRefetch();
    }
  });

  const setFormValues = (data) => {
    reset();
    setValue(
      'flightPaymentExpireTimeLimit',
      `${data.flightPaymentExpireTimeLimit}`
    );
    setValue(
      'flightInvoicePaymentExpireTimeLimit',
      data.flightInvoicePaymentExpireTimeLimit
    );
    setValue(
      'groupFarePaymentExpireTimeLimit',
      `${data.groupFarePaymentExpireTimeLimit}`
    );
    setValue('greetingExpireTimeLimit', `${data.greetingExpireTimeLimit}`);
    setValue(
      'insurancePaymentExpireTimeLimit',
      `${data.insurancePaymentExpireTimeLimit}`
    );
    setValue(
      'tourPaymentExpireTimeLimit',
      `${data.tourPaymentExpireTimeLimit}`
    );
    setValue(
      'visaPaymentExpireTimeLimit',
      `${data.visaPaymentExpireTimeLimit}`
    );
  };

  // submit form
  const onSubmit = (data) => {
    generalConfigurationMutate(data);
  };

  // markup submit form
  const { control, handleSubmit, reset, setValue } = useForm({
    mode: 'all',
    resolver: yupResolver(general_configuration_schema)
  });

  const inputFields = [
    {
      name: 'flightPaymentExpireTimeLimit',
      label: (
        <>
          Flight <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'flightInvoicePaymentExpireTimeLimit',
      label: (
        <>
          Flight Invoice <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'groupFarePaymentExpireTimeLimit',
      label: (
        <>
          Group Fare <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'greetingExpireTimeLimit',
      label: (
        <>
          Greeting <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'tourPaymentExpireTimeLimit',
      label: (
        <>
          Tour <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'visaPaymentExpireTimeLimit',
      label: (
        <>
          Visa <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    },
    {
      name: 'insurancePaymentExpireTimeLimit',
      label: (
        <>
          Insurance <small className="fs-12"> (Hours)</small>
        </>
      ),
      inputProps: {
        placeholder: 'Enter your value',
        type: 'number'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="General Configuration"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Payment Expire Time Limit</h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    formInputs={inputFields}
                    control={control}
                  />

                  <SimpleFormActions
                    saveText={'Save Changes'}
                    isLoading={generalConfigurationLoading}
                    onFormReset={() => setFormValues(generalConfigurationData)}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default GeneralConfiguration;

