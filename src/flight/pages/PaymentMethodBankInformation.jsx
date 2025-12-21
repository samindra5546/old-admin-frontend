import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import PaymentMethodBankInformationTable from '../../adminPanel/components/AdminPanel/PaymentMethodBankInformationTable';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const PaymentMethodBankInformation = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [bankInfoId, setBankInfoId] = useState(null);

  //getting currency data
  const {
    refetch,
    isLoading: paymentMethodBankInfoAllLoading,
    data: { data: paymentMethodBankInfoAll = {} } = {}
  } = useQuery(
    [
      `/api/PaymentMethodBankInformation/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting payment Method Type data
  const { data: { data: paymentMethodTypeData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPaymentMethods'
  ]);

  // Add Mutation
  const {
    mutate: paymentMethodBankInfoMutate,
    isLoading: paymentMethodBankInfoCreateLoading
  } = useFlightCreate({
    endpoint: '/api/PaymentMethodBankInformation/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const {
    mutate: updatePaymentMethodBankInfoMutation,
    isLoading: updatePaymentMethodBankInfoLoading
  } = useFlightUpdate({
    endpoint: '/api/PaymentMethodBankInformation/Update',
    onSuccess: () => {
      setBankInfoId(null);
      refetch();
      reset();
    }
  });

  // get single bank info
  const { refetch: bankInfoRefetch } = useQuery(
    [`/api/PaymentMethodBankInformation/Get/${bankInfoId}`],

    {
      enabled: !!bankInfoId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        hotDealsUpdateHandler(data);
      },
      onError: (response) => {
        setBankInfoId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // payment method Bank info validation schema
  //paymentMethodType
  let paymentMethodType = paymentMethodTypeData?.map(
    (item = {}) => `${item?.id}`
  );
  const paymentMethodBankInfoSchema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Name is required'),
      paymentMethodId: yup
        .mixed()
        .oneOf(paymentMethodType ?? [], 'Choose a payment method')
        .required(),
      priority: yup
        .number()
        .typeError('Priority should be number')
        .required('Priority is required')
    })
    .required();

  // payment method Bank info submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(paymentMethodBankInfoSchema)
  });

  const formSubmitHandler = (data) => {
    if (!bankInfoId) {
      paymentMethodBankInfoMutate({ ...data });
    } else {
      updatePaymentMethodBankInfoMutation({ id: bankInfoId, ...data });
    }
  };

  const hotDealsUpdateHandler = (data) => {
    setValue('name', data?.name);
    setValue('paymentMethodId', `${data?.paymentMethodId}`);
    setValue('priority', data?.priority);
    setValue('isActive', data?.isActive);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Payment Bank information"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {bankInfoId ? 'Update' : 'Create'} Payment Bank info
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form
                  className="form-valide"
                  onSubmit={handleSubmit(formSubmitHandler)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-name">
                          Name<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-name"
                            name="val-name"
                            placeholder="Enter name"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Payment method input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-payment-method-id">
                          Payment method<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-payment-method-id"
                            name="val-payment-method-id"
                            {...register('paymentMethodId')}>
                            <option value={''} hidden>
                              Select one
                            </option>
                            {paymentMethodTypeData?.map(
                              ({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.paymentMethodId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* priority  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-priority">
                          Priority<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-priority"
                            name="val-priority"
                            placeholder="Enter priority"
                            {...register('priority')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.priority?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* payment method card Status  */}
                      <div className="form-group mb-3 row align-items-center">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-isActive">
                          Status
                        </label>
                        <div className="col-lg-6">
                          <div className="form-check form-switch">
                            <input
                              id="isActive"
                              className="form-check-input"
                              role="switch"
                              type="checkbox"
                              {...register('isActive')}
                            />
                            <label
                              htmlFor="isActive"
                              className="form-check-label">
                              Active
                            </label>
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.isActive?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!bankInfoId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodBankInfoCreateLoading}>
                              {paymentMethodBankInfoCreateLoading
                                ? `Saving...`
                                : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updatePaymentMethodBankInfoLoading}>
                              {updatePaymentMethodBankInfoLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {bankInfoId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                bankInfoRefetch();
                              }}>
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setBankInfoId(null);
                            }}
                            className="btn btn-danger">
                            {bankInfoId ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Payment Bank Information list</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <PaymentMethodBankInformationTable
                data={paymentMethodBankInfoAll}
                dataLoading={paymentMethodBankInfoAllLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                setBankInfoId={setBankInfoId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethodBankInformation;
