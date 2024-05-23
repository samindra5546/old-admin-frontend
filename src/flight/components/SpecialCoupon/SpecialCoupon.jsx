import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import DatePickerController from '../../../common/components/FormComponents/DatePickerController';
import SimpleFormActions from '../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { isBeforeCurrentDateTime } from '../../../utilities/dateFormatter';
import { validAndActivationValidationSchemaInject } from '../../helpers/commonValidationSchemas';
import useFlightCreate from '../../hooks/useFlightCreate';
import useFlightUpdate from '../../hooks/useFlightUpdate';
import TableSearchBar from '../Common/TableComponents/TableSearchBar';
import PageTitle from '../SharedLayouts/PageTitle';
import SpecialCouponTable from './SpecialCouponTable';

const SpecialCoupon = () => {
  const [specialCouponId, setSpecialCouponId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  //getting all coupons data
  const {
    data: allCoupons,
    isLoading: allCouponsLoading,
    refetch
  } = useQuery(
    [
      `/api/SpecialCoupon/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: couponForUpdate } = {}, refetch: singleDataFetch } =
    useQuery([`/api/SpecialCoupon/Get/${specialCouponId}`], {
      enabled: !!specialCouponId,
      onSuccess: ({ data }) => setFormValues(data)
    });

  //schema
  const couponSchema = yup
    .object({
      code: yup
        .string()
        .trim()
        .required('Coupon code is required')
        .min(6, 'Coupon code can not be less than 6 characters')
        .max(10, 'Coupon code can not be more than 10 characters')
        .matches(/^[a-zA-Z0-9]*$/, 'Coupon code must be alphanumeric'),
      discountRate: yup
        .number()
        .typeError('The field cannot be left blank.')
        .required('The field cannot be left blank.')
        .min(1, 'Must be greater than zero.')
        .max(10, 'Must be lower than or equal 10 percent.')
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
        .max(10000, 'Must be lower than or equal 10000')
        .test({
          name: 'is-decimal',
          message: 'Should have at most two decimal places',
          test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
        }),
      maximumUseLimit: yup
        .string()
        .required('Maximum use limit is required')
        .matches(/^(?!0)[1-9][0-9]{0,8}$/, 'Must be min 1 digit, max 9 digits')
    })
    .required();

  // ADD mutation
  const { mutate: couponAddMutate, isLoading: couponLoading } = useFlightCreate(
    {
      endpoint: '/api/SpecialCoupon/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    }
  );

  // UPDATE mutation
  const { mutate: couponUpdateMutate, isLoading: couponUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/SpecialCoupon/Update',
      onSuccess: () => {
        refetch();
        reset();
        setSpecialCouponId('');
      }
    });

  const couponUpdateSchema = validAndActivationValidationSchemaInject(
    couponSchema,
    couponForUpdate
  );

  // coupon submit form
  const {
    control,

    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch
  } = useForm({
    mode: 'all',
    resolver: yupResolver(couponUpdateSchema),
    defaultValues: {
      isAllowWithCoupon: true
    }
  });

  const onSubmit = (data) => {
    if (specialCouponId) {
      data['id'] = specialCouponId;
      couponUpdateMutate(data);
    } else {
      couponAddMutate(data);
    }
  };
  // coupon update handler
  const couponUpdateHandler = (id) => {
    setSpecialCouponId(id);
  };

  const setFormValues = (data) => {
    reset();
    setValue('code', data?.code);
    setValue('discountRate', `${data?.discountRate}`);
    setValue('maximumDiscountAmount', parseFloat(data?.maximumDiscountAmount));
    setValue('validFrom', data?.validFrom);
    setValue('validTo', data?.validTo);
    setValue('activationStart', data?.activationStart);
    setValue('activationEnd', data?.activationEnd);
    setValue('maximumUseLimit', data?.maximumUseLimit);
    setValue('isAllowWithCoupon', data?.isAllowWithCoupon);
    setFocus('code');

    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'code',
      label: 'Code',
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
      name: 'maximumUseLimit',
      label: 'Maximum Use Limit',
      required: true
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
      name: 'isAllowWithCoupon',
      label: 'Offer Allow',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes'
      }
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle activeMenu="Special Coupon" motherMenu="Promotion" />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {couponForUpdate?.id ? 'Update' : 'Create'} Special Coupon
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={() => {
                      reset();
                      setSpecialCouponId('');
                    }}
                    onUpdateReset={() => singleDataFetch()}
                    isUpdating={specialCouponId}
                    isLoading={couponLoading || couponUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Special Coupons List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SpecialCouponTable
                data={allCoupons?.data}
                dataLoading={allCouponsLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                couponUpdateHandler={couponUpdateHandler}
                refetch={refetch}
                reset={reset}
                id={specialCouponId}
                setId={setSpecialCouponId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SpecialCoupon;
