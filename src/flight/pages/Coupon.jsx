import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { isBeforeCurrentDateTime } from '../../utilities/dateFormatter';
import {
  greaterThanZeroRegExp,
  validateNumber
} from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import CouponTable from '../components/Flight/Coupon/CouponTable';
import PaymentFormTable from '../components/Flight/Coupon/PaymentFormTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { validAndActivationValidationSchemaInject } from '../helpers/commonValidationSchemas';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const Coupon = () => {
  // coupon id setup
  const [couponId, setCouponId] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  //getting all coupons data
  const {
    refetch,
    isLoading: allCouponsLoading,
    data: { data: allCouponsData = {} } = {}
  } = useQuery(
    [
      `/api/Coupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //.........getting single coupon data.........//
  const { data: { data: couponForUpdate = {} } = {} } = useQuery(
    [`/api/Coupon/Get/${couponId}`],
    {
      enabled: !!couponId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setCouponId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPaymentMethods'
  ]);

  //.........getting fligh types  data.........//
  const { data: { data: flighTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //discountType
  let paymentMethods = paymentMethodOptions?.map((item = {}) => item?.id);
  let flighTypesId = flighTypes?.map((item = {}) => item?.id);

  //coupon create validation schema
  const couponSchema = yup.object().shape({
    code: yup
      .string()
      .trim()
      .required('Coupon code is required')
      .min(6, 'Coupon code can not be less than 6 characters')
      .max(10, 'Coupon code can not be more than 10 characters')
      .matches(/^[a-zA-Z0-9]*$/, 'Coupon code must be alphanumeric'),
    description: yup
      .string()
      .trim()
      .required('Description is required')
      .max(500, 'Description should be less than 500 characters'),
    defaultPaymentMethodId: yup
      .number()
      .typeError('Must be a number type')
      .required('The field cannot be left blank.')
      .oneOf(paymentMethods ?? [], 'Must choose one option'),
    flightType: yup
      .number()
      .typeError('Must be a number type')
      .required('The field cannot be left blank.')
      .oneOf(flighTypesId ?? [], 'Must choose one option'),
    discountRate: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .when('isDynamicConfigurationEnabled', (value, schema) =>
        !value[0]
          ? schema
              .required('The field cannot be left blank.')
              .test(
                'greaterThanZero',
                'Value must be greater than 0 and less than or equal to 50, with up to 2 decimal places',
                (value) => {
                  return !!(
                    parseFloat(value) > 0 &&
                    parseFloat(value) <= 50 &&
                    greaterThanZeroRegExp?.exec(value)
                  );
                }
              )
          : schema.notRequired()
      ),
    maximumDiscountAmount: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .test(
        'greaterThanZero',
        'Value must be greater than 0 and less than or equal to 20000, with up to 2 decimal places',
        (value) => {
          return !!(
            parseFloat(value) > 0 &&
            parseFloat(value) <= 20000 &&
            greaterThanZeroRegExp?.exec(value)
          );
        }
      ),
    minimumSalesAmount: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .min(0, 'Minimum Base Price must be greater than or equal to Zero(0).'),
    couponPaymentMethods: yup
      .array()
      .of(
        yup.object().shape({
          paymentMethodId: validateNumber().required(
            'Must select a payment method'
          ),
          isBank: yup
            .bool()
            .transform((_, o) => Boolean(o))
            .notRequired(),
          couponBankBinInfos: yup
            .array()
            .when('isBank', ([isBank], schema) => {
              return isBank
                ? schema.min(1, ' Please select at least one bin to proceed')
                : schema.notRequired();
            })
            .of(
              yup.object().shape({
                id: validateNumber()
              })
            )
        })
      )
      .test(
        'noDuplicatePaymentMethods',
        'Cannot add duplicate payment methods',
        (value = []) => {
          const paymentMethodIds = value.map((e) => e?.paymentMethodId);
          return paymentMethodIds.length === new Set(paymentMethodIds).size;
        }
      )
      .test(
        'defaultRequired',
        'At least one method should match the Default Payment Method',
        (value, schema) => {
          return value?.some(
            (e) => e?.paymentMethodId === schema?.parent?.defaultPaymentMethodId
          );
        }
      ),
    resourcePath: yup
      .string()
      .max(2000, 'Blog Resource Path should be less than 2000 characters')
      .notRequired(),
    externalLink: yup
      .string()
      .url('Please input valid url')
      .max(2000, 'External Link should be less than 2000 characters')
      .notRequired()
  });

  const couponSchemaWithDate = validAndActivationValidationSchemaInject(
    couponSchema,
    couponForUpdate
  );

  const defaultValues = {
    validFrom: null,
    validTo: null,
    activationStart: null,
    activationEnd: null,
    couponPaymentMethods: [{}],
    maximumDiscountAmount: null,
    minimumSalesAmount: null,
    discountRate: null,
    flightType: null,
    defaultPaymentMethodId: null,
    description: '',
    code: '',
    isActive: true,
    isDynamicConfigurationEnabled: false
  };

  // coupon submit form
  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    watch,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(couponSchemaWithDate),
    defaultValues
  });

  useEffect(() => {
    watch('isDynamicConfigurationEnabled') && clearErrors('discountRate');
  }, [watch('isDynamicConfigurationEnabled')]);

  // form submit handler
  const onSubmit = (data) => {
    const payload = {
      ...data,
      discountRate: watch('isDynamicConfigurationEnabled')
        ? 0
        : data?.discountRate
    };

    if (!couponId) {
      couponCreateMutate(payload);
    } else {
      payload['id'] = couponId;
      updateCouponMutation(payload);
    }
  };

  // Add Mutation
  const { mutate: couponCreateMutate, isLoading: couponCreateLoading } =
    useFlightCreate({
      endpoint: '/api/Coupon/Add',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
      }
    });

  // Update Mutation
  const { mutate: updateCouponMutation, isLoading: updateCouponLoading } =
    useFlightUpdate({
      endpoint: '/api/Coupon/Update',
      onSuccess: () => {
        refetch();
        reset(defaultValues);
        setCouponId(null);
      }
    });

  const formInputs = [
    {
      name: 'code',
      required: true
    },
    {
      name: 'discountRate',
      label: 'Discount Rate (%)',
      required: true,
      inputProps: {
        type: 'number',
        readOnly: !!watch('isDynamicConfigurationEnabled')
      }
    },
    {
      name: 'maximumDiscountAmount',
      label: 'Max Discount Amount',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'minimumSalesAmount',
      label: 'Min Base Price',
      required: true,
      inputProps: {
        type: 'number',
        placeholder: 'Enter Minimum Base Price'
      }
    },
    {
      name: 'validFrom',
      label: (
        <>
          Valid From <small className="fs-12"> (Flight Date)</small>
        </>
      ),
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(couponForUpdate?.validFrom),
        min: new Date()
      }
    },
    {
      name: 'validTo',
      label: (
        <>
          Valid To <small className="fs-12"> (Flight Date)</small>
        </>
      ),
      required: true,
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(couponForUpdate?.validTo),
        min: watch('validFrom') || new Date()
      }
    },

    {
      name: 'activationStart',
      label: (
        <>
          Activation Start <small className="fs-12"> (Search Date)</small>
        </>
      ),
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(
          couponForUpdate?.activationStart ?? couponForUpdate?.validFrom
        ),
        min: new Date(),
        max: watch('validFrom')
      }
    },
    {
      name: 'activationEnd',
      label: (
        <>
          Activation End <small className="fs-12"> (Search Date)</small>
        </>
      ),
      controller: DatePickerController,
      inputProps: {
        readOnly: isBeforeCurrentDateTime(
          couponForUpdate?.activationEnd ?? couponForUpdate?.validTo
        ),
        min: watch('activationStart') || new Date(),
        max: watch('validTo')
      }
    },
    {
      name: 'flightType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: flighTypes,
        readOnly: !!couponId
      }
    },
    {
      name: 'defaultPaymentMethodId',
      label: 'Default Payment Method',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: paymentMethodOptions
      }
    },
    {
      name: 'resourcePath',
      label: 'Blog Resource Path'
    },
    {
      name: 'externalLink'
    },
    {
      name: 'isDynamicConfigurationEnabled',
      label: 'Dynamic Configuration',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Enable',
        inactiveText: 'Disable'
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
      name: 'description',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    }
  ];

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankBinInfo'
  ]);

  const setFormValues = (data) => {
    reset(defaultValues);

    const mapCouponBankBinInfos = (bin, paymentMethodBankInfo) => {
      return paymentMethodBankInfo.find(
        (item) => item.id === bin?.bankBinInfoId
      );
    };

    const mapCouponPaymentMethods = (method, paymentMethodBankInfo) => {
      return {
        paymentMethodId: method?.paymentMethodId || '',
        couponBankBinInfos: method?.couponBankBinInfos?.map((bin) =>
          mapCouponBankBinInfos(bin, paymentMethodBankInfo)
        )
      };
    };

    const payload = {
      validFrom: data?.validFrom,
      validTo: data?.validTo,
      activationStart: data?.activationStart,
      activationEnd: data?.activationEnd,
      maximumDiscountAmount: data?.maximumDiscountAmount ?? '',
      minimumSalesAmount: data?.minimumSalesAmount ?? '',
      discountRate: data?.discountRate || '',
      flightType: data?.flightType,
      defaultPaymentMethodId: data?.defaultPaymentMethodId,
      description: data?.description,
      code: data?.code,
      resourcePath: data?.resourcePath,
      externalLink: data?.externalLink,
      isActive: data?.isActive,
      isDynamicConfigurationEnabled: data?.isDynamicConfigurationEnabled,
      couponPaymentMethods: data?.couponPaymentMethods?.map((method) =>
        mapCouponPaymentMethods(method, paymentMethodBankInfo)
      )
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
      <PageTitle activeMenu="Coupon" motherMenu="Promotion" />
      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!couponId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {couponId ? 'Update' : 'Create'} Coupon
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

                    <div className="row">
                      <div>
                        <hr />
                      </div>
                      <div>
                        <PaymentFormTable
                          control={control}
                          watch={watch}
                          paymentMethodTypeData={paymentMethodOptions}
                          paymentMethodBankBinInfo={paymentMethodBankInfo}
                          setValue={setValue}
                        />
                        {!!errors?.couponPaymentMethods?.root && (
                          <p className="text-danger mb-4 mx-2">
                            {errors?.couponPaymentMethods?.root?.message}
                          </p>
                        )}
                      </div>

                      <div className="col-xl-12">
                        <div className="form-group ps-2  gap-2">
                          <div className="ms-auto d-flex gap-1">
                            {!couponId ? (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={couponCreateLoading}>
                                {couponCreateLoading ? `Saving...` : 'Save'}
                              </button>
                            ) : (
                              <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={updateCouponLoading}>
                                {updateCouponLoading ? 'Updating...' : 'Update'}
                              </button>
                            )}

                            {couponId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setFormValues(couponForUpdate);
                                }}
                                className="btn btn-info">
                                Reset
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                reset(defaultValues);
                                setCouponId(null);
                              }}
                              className="btn btn-danger">
                              {couponId ? 'Cancel' : 'Reset'}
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
                <h4 className="card-title">Coupons List</h4>
                <TableSearchBar placeholderText="Enter Coupon Code" />
              </div>
              <div className="card-body">
                <CouponTable
                  data={allCouponsData}
                  dataLoading={allCouponsLoading}
                  page={page}
                  size={size}
                  refetch={refetch}
                  couponId={couponId}
                  setCouponId={setCouponId}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Coupon;

