import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';
import PaymentMethodTypeTable from './PaymentMethodTypeTable';

const PaymentMethodType = () => {
  const [paymentMethodTypeId, setPaymentMethodTypeId] = useState('');
  const inputFormRef = useRef(null);

  //getting payment method type data
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const {
    data: allPaymentMethodTypes,
    isLoading: allPaymentMethodTypesLoading,
    refetch
  } = useQuery(
    [
      `/api/PaymentMethodType/GetAll?PaymentMethodTypeName=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //payment method type create schema
  const payment_method_schema = yup
    .object({
      paymentMethodType: yup
        .string()
        .required('Payment method type is required')
    })
    .required();
  // payment method type create mutation
  const { mutate: paymentAddMutate, isLoading: paymentLoading } =
    useFlightCreate({
      endpoint: '/api/PaymentMethodType/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // payment method type update mutation
  const { mutate: paymentUpdateMutate } = useFlightUpdate({
    endpoint: '/api/PaymentMethodType/Update',
    onSuccess: () => {
      refetch();
      reset();
      setPaymentMethodTypeId('');
    }
  });

  // payment method type submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(payment_method_schema)
  });

  const onSubmit = (data) => {
    if (paymentMethodTypeId) {
      paymentUpdateMutate({
        id: paymentMethodTypeId,
        paymentMethodTypeName: data.paymentMethodTypeName
      });
    } else {
      paymentAddMutate(data);
    }
  };
  // payment method type update handler
  const paymentUpdateHandler = (id) => {
    reset();
    setPaymentMethodTypeId(id);
  };

  // getting single payment method type
  useQuery(
    [
      `/api/PaymentMethodType/Get?PaymentId=${paymentMethodTypeId}`,
      paymentMethodTypeId
    ],

    {
      enabled: !!paymentMethodTypeId,
      onSuccess: (res) => {
        if (res.isSuccess) {
          setValue('paymentMethodTypeName', res.data.paymentMethodTypeName);

          setFocus('paymentMethodTypeName');
          window.scrollTo({
            behavior: 'smooth',
            top: inputFormRef.current?.offsetTop
          });
        } else {
          toast.error(res.message);
        }
      },
      onError: (error) => {
        console.log(error);
        // toast.error("Unexpected Error");
      }
    }
  );

  return (
    <Fragment>
      <PageTitle
        activeMenu="Payment Method Type"
        motherMenu="Payment Method"
        pageContent="Payment Method Type"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {paymentMethodTypeId ? `Update` : `Add`} Payment Method Type
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-paymentMethodtype">
                          Payment Method Type
                          <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-paymentMethodtype"
                            name="val-paymentMethodtype"
                            placeholder="Enter payment method type"
                            {...register('paymentMethodType')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.paymentMethodType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!paymentMethodTypeId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentLoading}>
                              {paymentLoading ? `Saving...` : 'Save'}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              Update
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setPaymentMethodTypeId('');
                            }}
                            className="btn btn-danger">
                            Reset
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
              <h4 className="card-title ">Payment Method Type List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <PaymentMethodTypeTable
                allPaymentMethodTypes={allPaymentMethodTypes}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                paymentUpdateHandler={paymentUpdateHandler}
                allPaymentMethodTypesLoading={allPaymentMethodTypesLoading}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethodType;
