import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import PaymentMethodTable from '../components/AdminPanel/PaymentMethod/PaymentMethodTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const PaymentMethod = () => {
  const [paymentMethodId, setPaymentMethodId] = useState('');
  const { page, size, setPage, setSize } = useUrlPagination();
  const inputFormRef = useRef(null);
  const { ImageConfiguration = {} } = useConfigurationContext();

  const PaymentMethodImageUrlWidth =
    ImageConfiguration?.PaymentMethodImageUrlWidth;
  const PaymentMethodImageUrlHeight =
    ImageConfiguration?.PaymentMethodImageUrlHeight;

  const {
    data: allPaymentMethods = {},
    isLoading: allPaymentMethodLoading,
    refetch
  } = useQuery(['/api/PaymentMethod/GetAll'], {
    onSuccess: ({ data = {} }) => {
      // Go one page back
      if (page > 1 && page * size - size >= data?.totalRecords) {
        setPage((page) => page - 1);
      }
    },
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  const { refetch: singleRefetch } = useQuery(
    [`/api/PaymentMethod/Get/${paymentMethodId}`],
    {
      enabled: !!paymentMethodId,
      onSuccess: ({ data }) => setFormValues(data),
      onError: (response) => {
        setPaymentMethodId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: paymentGatewayChannels = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForGatewayChannels'
  ]);

  const { data: { data: paymentGatewayCardTypes = [] } = {} } = useQuery([
    'api/CommonDropdown/DropdownForPaymentGatewayCardTypes'
  ]);

  //payment method create schema

  const paymentMethodCreateSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Payment method name is required')
        .max(200, 'Payment method name can not be more than 200 characters'),
      gatewayChannelId: yup
        .string()
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return value ? parseInt(value) > 0 : true;
        })
        .required('Payment Gatway Channel is required'),
      paymentGatewayCardType: yup
        .string()
        .required('Payment method card type is required')
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return value ? parseInt(value) > 0 : true;
        }),
      gatewayChargeRate: yup
        .string()
        .test(
          'chargeRateGateway',
          'Gateway charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Gateway charge rate is required'),
      convenienceChargeRate: yup
        .string()
        .test(
          'chargeRateConvenience',
          'Convenience charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Convenience charge rate is required'),
      isCash: yup.string().trim().required('Is Card is required'),
      isBank: yup.string().trim().required('Is Bank is required'),
      logo: yup
        .mixed()
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        })
        .required('Logo is required')
    })
    .required();

  const paymentMethodUpdateSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Payment method name is required')
        .max(200, 'Payment method name can not be more than 200 characters'),
      gatewayChannelId: yup
        .string()
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return parseInt(value) > 0;
        })
        .matches(
          /^(?!0\d)\d{1,3}$/,
          'Maximum number limit 3 digit and no decimal number'
        )
        .required('Channel number required'),
      paymentGatewayCardType: yup
        .string()
        .required('Payment method card type is required')
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return value ? parseInt(value) > 0 : true;
        }),
      gatewayChargeRate: yup
        .string()
        .test(
          'chargeRateGateway',
          'Gateway charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Gateway charge rate is required'),
      convenienceChargeRate: yup
        .string()
        .test(
          'chargeRateConvenience',
          'Convenience Charge Rate charge rate must be greater then 0 or Equal to 0 ',
          (value) => {
            return parseInt(value) >= 0;
          }
        )
        .matches(
          /^(?:100(?:\.0{1,2})?|\d{1,2}(?:\.\d{1,2})?)$/,
          'Maximum number limit 0 to 100 and maximum decimal 2 digit'
        )
        .required('Convenience charge rate is required'),
      isCash: yup.string().trim().required('Is Card is required'),
      isApplicableForB2CUser: yup
        .string()
        .trim()
        .required('Is Applicable For B2C User is required'),
      logo: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // POST Request
  const {
    isLoading: paymentMethodCreationLoading,
    mutate: paymentMethodAddMutate
  } = useAdminPanelCreate({
    endpoint: '/api/PaymentMethod/Add',
    isMultiPart: true,
    onSuccess: () => {
      reset();
      refetch();
    }
  });

  // PUT Request
  const {
    mutate: paymentMethodUpdateMutate,
    isLoading: paymentMethodUpdateLoading
  } = useAdminPanelUpdate({
    isMultiPart: true,
    endpoint: '/api/PaymentMethod/Update',
    onSuccess: () => {
      refetch();
      reset();
      setPaymentMethodId('');
    }
  });

  // payment method submit form
  const {
    handleSubmit,
    setValue,
    reset,
    setFocus,
    control,
    watch,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      paymentMethodId ? paymentMethodUpdateSchema : paymentMethodCreateSchema
    ),
    defaultValues: {
      logo: undefined,
      isCash: false,
      isApplicableForB2CUser: true,
      isActive: true,
      isBank: false,
      isDefaultPaymentGateway: false,
      isUsdGatewayChannel: false
    }
  });

  const channelId = watch('gatewayChannelId');

  //getting Single Data
  useQuery(
    [`/api/GatewayChannel/Get/${channelId}`],

    {
      enabled: !!channelId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setValue('gatewayChargeRate', data.gatewayChargeRate);
        setValue('convenienceChargeRate', data.convenienceChargeRate);
        setValue('isUsdGatewayChannel', data?.isUsdGatewayChannel);
        setValue(
          'gatewayChargeRateForOtherBank',
          data?.gatewayChargeRateForOtherBank
        );
        setValue('usdSellingRate', data?.usdSellingRate);
        clearErrors('gatewayChargeRate');
        clearErrors('convenienceChargeRate');
        clearErrors('gatewayChargeRateForOtherBank');
        clearErrors('usdSellingRate');
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const onSubmit = (data) => {
    const payload = {
      ...data,
      logo: typeof data?.logo === 'object' ? data.logo : null
    };

    if (paymentMethodId) {
      payload.id = paymentMethodId;
      paymentMethodUpdateMutate(payload);
    } else {
      paymentMethodAddMutate(payload);
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('name', data.name);
    setValue('logo', data.logoUrl);
    setValue('gatewayChannelId', data.gatewayChannelId);
    setValue('paymentGatewayCardType', data.paymentGatewayCardType);
    setValue('isApplicableForB2CUser', data.isApplicableForB2CUser);
    setValue('isCash', data.isCash);
    setValue('isActive', data.isActive);
    setValue('isBank', data.isBank);
    setValue('isDefaultPaymentGateway', data.isDefaultPaymentGateway);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'name',
      label: 'Method Name',
      required: true
    },
    {
      name: 'isCash',
      label: 'Is Cash',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      label: 'Gateway Card Type',
      name: 'paymentGatewayCardType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentGatewayCardTypes
      }
    },
    {
      name: 'isApplicableForB2CUser',
      label: 'Applicable For B2C',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      label: 'Gateway Channel',
      name: 'gatewayChannelId',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentGatewayChannels
      }
    },

    {
      name: 'isBank',
      label: 'Is Bank',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      label: 'Gateway Charge(%)',
      name: 'gatewayChargeRate',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'convenienceChargeRate',
      label: 'Convenience Charge(%)',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'isDefaultPaymentGateway',
      label: 'Is Default Gateway',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'gatewayChargeRateForOtherBank',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'isUsdGatewayChannel',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No',
        readOnly: true
      }
    },
    {
      name: 'usdSellingRate',
      label: 'USD Rate',
      required: true,
      inputProps: {
        readOnly: true
      }
    },
    {
      name: 'logo',
      label: 'Logo',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${PaymentMethodImageUrlWidth}px X Height: ${PaymentMethodImageUrlHeight}px)`,
        aspectRatio: 6 / 2
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Payment Method"
        motherMenu="Configuration"
        pageContent="Payment Method"
      />

      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={paymentMethodId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {paymentMethodId ? 'Update' : 'Create'} Payment Method
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />
                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setPaymentMethodId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={paymentMethodId}
                      isLoading={
                        paymentMethodCreationLoading ||
                        paymentMethodUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">Payment Method List</h4>
              </div>
              <div className="card-body">
                <PaymentMethodTable
                  data={allPaymentMethods}
                  dataLoading={allPaymentMethodLoading}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  reset={reset}
                  setId={setPaymentMethodId}
                  id={paymentMethodId}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethod;
