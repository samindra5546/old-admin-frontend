import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { validAndActivationValidationSchemaInject } from '../../flight/helpers/commonValidationSchemas';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { isBeforeCurrentDateTime } from '../../utilities/dateFormatter';
import {
  validateAmount,
  validateNumber
} from '../../utilities/validationUtils';
import EmiConfigurationTable from '../components/AdminPanel/EmiConfiguration/EmiConfigurationTable';
import EmiPaymentFormTable from '../components/AdminPanel/EmiConfiguration/EmiPaymentFormTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

export default function EmiConfigurationPage() {
  // emi-config id setup
  const [configId, setConfigId] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  //getting all emi-config data
  const {
    refetch,
    isLoading: allEmiConfigLoading,
    data: { data: allEmiConfigData = {} } = {}
  } = useQuery(
    [
      `/api/EMIConfiguration/GetAll?BankInfoName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //.........getting single emiConfig data.........//
  const { data: { data: emiForUpdate = {} } = {} } = useQuery(
    [`/api/EMIConfiguration/Get/${configId}`],
    {
      enabled: !!configId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setConfigId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: emiServiceCodes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForEMIServiceCode'
  ]);

  // getting payment method list
  const { data: { data: paymentMethodList = [] } = {} } = useQuery([
    'api/PaymentMethod/DropdownForPaymentMethods'
  ]);

  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankInfo'
  ]);

  //emi-config create validation schema
  const emiConfigSchema = yup.object().shape({
    serviceCode: yup
      .number()
      .typeError('Select a service')
      .required('Service cannot be blank'),
    bankInfoId: yup
      .number()
      .typeError('Select a bank')
      .required('Bank Info cannot be blank.'),
    emiConfigurationDetails: yup
      .array()
      .of(
        yup.object().shape({
          month: validateNumber()
            .positive('Must be greater than 0')
            .required('Month is required.'),
          bankChargeRate: validateNumber().test({
            name: 'is-decimal',
            message: 'Should have a value or at most two decimal places',
            test: (val) => {
              if (val === 0) return true;
              return /^\d+(\.\d{1,2})?$/.test(val);
            }
          }),
          customerChargeRate: validateNumber().test({
            name: 'is-decimal',
            message: 'Should have a value or at most two decimal places',
            test: (val) => {
              if (val === 0) return true;
              return /^\d+(\.\d{1,2})?$/.test(val);
            }
          })
        })
      )
      .test(
        'unique-months',
        'Duplicate months are not allowed.',
        function (value) {
          const months = value?.map((item) => item?.month);
          const uniqueMonths = new Set(months);
          return months?.length === uniqueMonths?.size;
        }
      ),
    minimumEMIAmount: validateAmount({ maximumDigit: 16 })
      .min(1, "Minimum EMI Amount can't be zero")
      .required('Minimum EMI Amount is required.'),
    priority: validateAmount({ maximumDigit: 8, allowDecimal: false })
      .min(0, "Priority can't be zero")
      .notRequired(),
    paymentMethodId: yup
      .number()
      .typeError('Select a payment method.')
      .required('Payment Method cannot be blank.')
  });

  const emiConfigSchemaWithDate = validAndActivationValidationSchemaInject(
    emiConfigSchema,
    emiForUpdate
  );

  const defaultValues = {
    validFrom: null,
    validTo: null,
    emiConfigurationDetails: [
      {
        id: new Date().toISOString(),
        month: '',
        bankChargeRate: 0,
        customerChargeRate: 0,
        isEligibleForDiscount: false
      }
    ],
    bankInfoId: null,
    paymentMethodId: null,
    isActive: true,
    priority: 0
  };

  // emi-config submit form
  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(emiConfigSchemaWithDate),
    defaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    const payload = { ...data, priority: data?.priority ?? 0 };

    if (!configId) {
      emiConfigCreateMutate(payload);
    } else {
      payload['id'] = configId;
      updateEmiConfigMutation(payload);
    }
  };

  // Add Mutation
  const { mutate: emiConfigCreateMutate, isLoading: emiConfigCreateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/EMIConfiguration/Add',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
      }
    });

  // Update Mutation
  const { mutate: updateEmiConfigMutation, isLoading: updateEmiConfigLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/EMIConfiguration/Update',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
        setConfigId(null);
      }
    });

  const formInputs = [
    {
      name: 'serviceCode',
      label: 'Service',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: emiServiceCodes,
        readOnly: !!configId
      }
    },
    {
      name: 'bankInfoId',
      label: 'Bank',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentMethodOptions,
        readOnly: !!configId
      }
    },
    {
      name: 'validFrom',
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(emiForUpdate?.validFrom),
        min: new Date()
      }
    },
    {
      name: 'validTo',
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(emiForUpdate?.validTo),
        min:
          watch('validFrom') && isBeforeCurrentDateTime(watch('validFrom'))
            ? new Date()
            : (watch('validFrom') ?? new Date())
      }
    },
    {
      name: 'minimumEMIAmount',
      label: 'Minimum EMI Amount',
      required: true,
      inputProps: {
        type: 'number',
        readOnly: !!configId
      }
    },
    {
      name: 'paymentMethodId',
      label: 'Payment Method',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentMethodList
      }
    },
    {
      name: 'priority',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'isActive',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  const setFormValues = (data) => {
    reset(defaultValues);

    const payload = {
      bankInfoId: data?.bankInfoId,
      serviceCode: data?.serviceCode,
      validFrom: data?.validFrom,
      validTo: data?.validTo,
      month: data?.month,
      isActive: data?.isActive,
      minimumEMIAmount: data?.minimumEMIAmount,
      emiConfigurationDetails:
        data?.emiConfigurationDetails?.length > 0
          ? data?.emiConfigurationDetails?.map((item) => item)
          : defaultValues?.emiConfigurationDetails,
      paymentMethodId: data?.paymentMethodId,
      priority: data?.priority
    };

    reset(payload);

    setFocus('code');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  return (
    <Fragment>
      <PageTitle activeMenu="EMI Configuration" motherMenu="Add Ons" />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!configId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {configId ? 'Update' : 'Create'} EMI Configuration
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valid"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <div className="row">
                      <div>
                        <hr />
                      </div>
                      <div>
                        <EmiPaymentFormTable
                          control={control}
                          watch={watch}
                          disabled={!!configId}
                        />
                        {!!errors?.emiConfigurationDetails?.root && (
                          <p className="text-danger mb-4 mx-2">
                            {errors?.emiConfigurationDetails?.root?.message}
                          </p>
                        )}
                      </div>

                      <div className="col-xl-12">
                        <div className="form-group ps-2  gap-2">
                          <div className="ms-auto d-flex gap-1">
                            {!configId ? (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={emiConfigCreateLoading}>
                                {emiConfigCreateLoading ? `Saving...` : 'Save'}
                              </button>
                            ) : (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={updateEmiConfigLoading}>
                                {updateEmiConfigLoading
                                  ? 'Updating...'
                                  : 'Update'}
                              </button>
                            )}

                            {configId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFormValues(emiForUpdate);
                                }}
                                className="btn btn-info">
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                reset(defaultValues);
                                setConfigId(null);
                              }}
                              className="btn btn-danger">
                              {configId ? 'Cancel' : 'Reset'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">EMI Configuration List</h4>
                <TableSearchBar placeholderText="Enter Bank Name" />
              </div>
              <div className="card-body">
                <EmiConfigurationTable
                  data={allEmiConfigData}
                  dataLoading={allEmiConfigLoading}
                  page={page}
                  size={size}
                  refetch={refetch}
                  configId={configId}
                  setConfigId={setConfigId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
}
