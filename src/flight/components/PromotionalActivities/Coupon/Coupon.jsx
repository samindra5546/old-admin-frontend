import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../../common/components/FormComponents/DatePickerController';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { isBeforeCurrentDateTime } from '../../../../utilities/dateFormatter';
import { validAndActivationValidationSchemaInject } from '../../../helpers/commonValidationSchemas';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import CouponTable from './CouponTable';
import PaymentFormTable from './PaymentFormTable';

const Coupon = () => {
  // coupon id setup
  const [couponId, setCouponId] = useState('');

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
      }
    }
  );

  //.........getting payment Method data.........//
  const { data: { data: paymentMethodOptions = [] } = {} } = useQuery([
    '/api/PaymentMethod/DropdownForPaymentMethods'
  ]);

  //.........getting fligh types  data.........//
  const { data: { data: flighTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  //discountType
  let paymentMethods = paymentMethodOptions?.map((item = {}) => item?.id);
  let flighTypesId = flighTypes?.map((item = {}) => item?.id);

  //coupon create validation schema
  const couponSchema = yup.object({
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
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .min(1, 'Must be greater than zero.')
      .max(50, 'Must be lower than or equal 50 percent.')
      .test({
        name: 'is-decimal',
        message: 'Should have at most two decimal places',
        test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
      }),
    maximumDiscountAmount: yup
      .number()
      .typeError('The field cannot be left blank.')
      .required('The field cannot be left blank.')
      .min(1, 'Must be greater than zero.')
      .max(20000, 'Must be lower than or equal 20000')
      .test({
        name: 'is-decimal',
        message: 'Should have at most two decimal places',
        test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
      }),
    couponPaymentMethods: yup
      .array()
      .of(
        yup.object().shape({
          paymentMethodId: yup.number().required(),
          isBank: yup.bool().notRequired(),
          couponBankBinInfos: yup
            .array()
            .when('isBank', ([isBank], schema) => {
              return isBank
                ? schema.min(1, ' Please select at least one bin to proceed')
                : schema.notRequired();
            })
            .of(
              yup.object().shape({
                id: yup.number()
              })
            )
        })
      )
      .test(
        'defaultRequired',
        'At least one method should match the Default Payment Method',
        (value = [], schema) => {
          return value.some(
            (e) => e?.paymentMethodId === schema?.parent?.defaultPaymentMethodId
          );
        }
      )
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
    discountRate: null,
    flightType: null,
    defaultPaymentMethodId: null,
    description: '',
    code: '',
    isActive: true
  };

  // coupon submit form
  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(couponSchemaWithDate),
    defaultValues
  });

  // form submit handler
  const onSubmit = (data) => {
    if (!couponId) {
      couponCreateMutate(data);
    } else {
      data['id'] = couponId;
      updateCouponMutation(data);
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
        setCouponId('');
      }
    });

  //.........getting  payment Method card information data.........//
  const { data: { data: paymentMethodBankInfo = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBankBinInfo'
  ]);

  const setFormValues = (data) => {
    reset(defaultValues);

    const payload = {
      validFrom: data?.validFrom,
      validTo: data?.validTo,
      activationStart: data?.activationStart,
      activationEnd: data?.activationEnd,
      maximumDiscountAmount: data?.maximumDiscountAmount ?? '',
      discountRate: data?.discountRate || '',
      flightType: data?.flightType,
      defaultPaymentMethodId: `${data?.defaultPaymentMethodId || ''}`,
      description: data?.description,
      code: data?.code,
      isActive: data?.isActive,
      couponPaymentMethods: data?.couponPaymentMethods?.map((method) => {
        return {
          paymentMethodId: method?.paymentMethodId || '',
          couponBankBinInfos: method?.couponBankBinInfos?.map((bin) => {
            return paymentMethodBankInfo.find(
              (item) => item.id === bin?.bankBinInfoId
            );
          })
        };
      })
    };

    reset(payload);

    setFocus('code');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const formInputs = [
    {
      name: 'code',
      required: true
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
      name: 'discountRate',
      label: 'Discount Rate (%)',
      required: true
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
      name: 'maximumDiscountAmount',
      label: 'Max Discount Amount',
      required: true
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
      name: 'defaultPaymentMethodId',
      label: 'Default Payment Method',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: paymentMethodOptions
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
      controller: SelectInputController,
      inputProps: {
        options: flighTypes
      }
    },
    {
      name: 'isActive',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active'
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

  return (
    <Fragment>
      <PageTitle activeMenu="Coupon" motherMenu="Promotion" />

      <div className="row">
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
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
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
                        paymentMethodTypeData={paymentMethodOptions}
                        control={control}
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
                              setCouponId('');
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
      </div>
    </Fragment>
  );
};

export default Coupon;
