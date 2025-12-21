import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import PaymentMethodCardInformationTable from '../../adminPanel/components/AdminPanel/PaymentMethodCardInformationTable';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const PaymentMethodCardInformation = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();
  const [cardInfoId, setCardInfoId] = useState(null);

  //getting all data
  const {
    refetch,
    isLoading: paymentMethodCardInfoAllLoading,
    data: { data: paymentMethodCardInfoAll = {} } = {}
  } = useQuery(
    [
      `/api/PaymentMethodCardInformation/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting Single Data
  const { refetch: cardInfoSingleRefetch } = useQuery(
    [`/api/PaymentMethodCardInformation/Get/${cardInfoId}`],

    {
      enabled: !!cardInfoId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        selectForUpdateHandler(data);
      },
      onError: (response) => {
        setCardInfoId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const {
    mutate: paymentMethodCardInfoMutate,
    isLoading: paymentMethodCardInfoCreateLoading
  } = useFlightCreate({
    endpoint: '/api/PaymentMethodCardInformation/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const {
    mutate: updatePaymentMethodCardInfoMutation,
    isLoading: updatePaymentMethodCardInfoLoading
  } = useFlightUpdate({
    endpoint: '/api/PaymentMethodCardInformation/Update',
    onSuccess: () => {
      setCardInfoId(null);
      refetch();
      reset();
    }
  });

  // payment method card info validation schema

  //getting payment Method bank info data
  const { data: { data: paymentMethodBank = [] } = {} } = useQuery([
    '/api/PaymentMethodBankInformation/DropdownForPaymentMethodBankInformation'
  ]);
  //paymentMethodType
  let paymentMethodBankData = paymentMethodBank?.map(
    (item = {}) => `${item?.id}`
  );
  //getting payment Method bank info data
  const { data: { data: brandTypeData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForBrandTypes'
  ]);
  //paymentMethodType
  let brandType = brandTypeData?.map((item = {}) => `${item?.id}`);
  //getting payment Method bank info data
  const { data: { data: cardTypeData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCardTypes'
  ]);
  //paymentMethodType
  let cardType = cardTypeData?.map((item = {}) => `${item?.id}`);
  const paymentMethodCardInfoSchema = yup
    .object()
    .shape({
      name: yup.string().trim().required('Name is required'),
      paymentMethodBankInformationId: yup
        .mixed()
        .oneOf(paymentMethodBankData ?? [], 'Choose a payment method')
        .required('Payment method bank information is required'),
      brandType: yup
        .mixed()
        .oneOf(brandType ?? [], 'Choose a brand type')
        .required('Brand type is required'),
      cardType: yup
        .mixed()
        .oneOf(cardType ?? [], 'Choose a card type')
        .required('Card type is required'),
      channel: yup
        .string()
        .trim()
        .test('channel', 'Channel number must be greater then 0 ', (value) => {
          return parseInt(value) > 0;
        })
        .matches(
          /^(?!0\d)\d{1,3}$/,
          'Maximum number limit 3 digit and no decimal number'
        )
        .required('Channel number required'),
      cardChannel: yup
        .string()
        .trim()
        .test(
          'cardChannel',
          'Card channel number must be greater then 0 ',
          (value) => {
            return parseInt(value) > 0;
          }
        )
        .matches(
          /^(?!0\d)\d{1,3}$/,
          'Maximum number limit 3 digit and no decimal number'
        )
        .required('Card channel number required'),
      bin: yup.string().trim().required('BIN is required')
    })
    .required();

  // payment method card info submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(paymentMethodCardInfoSchema)
  });

  const formSubmitHandler = (data) => {
    if (!cardInfoId) {
      paymentMethodCardInfoMutate({ ...data });
    } else {
      updatePaymentMethodCardInfoMutation({
        ...cardInfoId,
        ...data
      });
    }
  };

  const setFormData = (data) => {
    setValue('name', data?.name);
    setValue(
      'paymentMethodBankInformationId',
      `${data?.paymentMethodBankInformationId}`
    );
    setValue('channel', data?.channel);
    setValue('cardChannel', data?.cardChannel);
    setValue('brandType', `${data?.brandType}`);
    setValue('cardType', `${data?.cardType}`);
    setValue('bin', data?.bin);
    setValue('isActive', data?.isActive);
  };

  const selectForUpdateHandler = (data) => {
    clearErrors();
    setFormData(data);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Payment Card information"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {cardInfoId ? 'Update' : 'Create'} Payment Card info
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
                          Payment Bank<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-payment-method-id"
                            name="val-payment-method-id"
                            {...register('paymentMethodBankInformationId')}>
                            <option value={''} hidden>
                              Select one
                            </option>
                            {paymentMethodBank?.map(
                              ({ name = '', id = '' }) => (
                                <option value={id} key={id}>
                                  {name}
                                </option>
                              )
                            )}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.paymentMethodBankInformationId?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* channel  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-channel">
                          Channel<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-channel"
                            name="val-channel"
                            placeholder="Enter channel number"
                            {...register('channel')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.channel?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* card channel  input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-cardChannel">
                          Card Channel<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="number"
                            className="form-control"
                            id="val-cardChannel"
                            name="val-cardChannel"
                            placeholder="Enter card channel number"
                            {...register('cardChannel')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.cardChannel?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* brand type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-brand-type-id">
                          Brand Type<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-brand-type-id"
                            name="val-brand-type-id"
                            {...register('brandType')}>
                            <option value={''} hidden>
                              Select one
                            </option>
                            {brandTypeData?.map(({ name = '', id = '' }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.brandType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* card type input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-card-type-id">
                          Card Type<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-card-type-id"
                            name="val-card-type-id"
                            {...register('cardType')}>
                            <option value={''} hidden>
                              Select one
                            </option>
                            {cardTypeData?.map(({ name = '', id = '' }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors?.cardType?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* bin input */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-bin">
                          BIN<span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-bin"
                            name="val-bin"
                            placeholder="Enter bin"
                            {...register('bin')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.bin?.message}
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
                    </div>
                    <div className="col-xl-6">
                      {/* action buttons */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!cardInfoId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={paymentMethodCardInfoCreateLoading}>
                              {paymentMethodCardInfoCreateLoading
                                ? `Saving...`
                                : 'Save'}
                            </button>
                          ) : (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={updatePaymentMethodCardInfoLoading}>
                              {updatePaymentMethodCardInfoLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {cardInfoId && (
                            <button
                              type="button"
                              className="btn btn-info"
                              onClick={() => {
                                cardInfoSingleRefetch();
                              }}>
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setCardInfoId(null);
                            }}
                            className="btn btn-danger">
                            {cardInfoId ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Payment Card Information list</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <PaymentMethodCardInformationTable
                data={paymentMethodCardInfoAll}
                dataLoading={paymentMethodCardInfoAllLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                refetch={refetch}
                setCardInfoId={setCardInfoId}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default PaymentMethodCardInformation;
