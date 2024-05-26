import React, { useState } from 'react';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Fragment } from 'react';
import { transactionFilterData } from '../staticData';
import { useQuery } from '@tanstack/react-query';
import AccReactSelectInputController from '../../common/FormController/AccReactSelectInputController';
import AccSelectInputController from '../../common/FormController/AccSelectInputController';
import { useEffect } from 'react';
import { getCurrentDate } from '../../../../utilities/dateFormatter';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';
import CommonInputFields from '../../common/CommonInputFields';

const TransactionReportFilter = ({ setQuery }) => {
  const { dataFilter, postingStatus, postingTypes } = transactionFilterData;
  const { setPage } = useAccUrlPagination();

  // state for getting transaction data
  const [transactionId, setTransactionId] = useState('');
  const [transactionList, setTransactionList] = useState([]);

  // state for getting subsidiary gl code data
  const [subsidiaryGlCodeId, setSubsidiaryGlCodeId] = useState('');
  const [subsidiaryGlCodeIdList, setSubsidiaryGlCodeIdList] = useState([]);

  //.........getting users data.........//
  const { data: { data: usersData = [] } = {} } = useQuery([
    '/api/User/DropdownForUsers'
  ]);

  //.........getting voucher categories.........//
  const { data: { data: voucherTypesData = [] } = {} } = useQuery([
    '/api/Transaction/DropdownForVoucherCategories'
  ]);

  //.........getting GetVoucherByTransactionNo data.........//
  const { data: { data: transactionsData = [] } = {} } = useQuery(
    [
      `/api/Transaction/GetVoucherByTransactionNo?text=${transactionId}`,
      transactionId
    ],
    {
      cacheTime: 0,
      enabled: !!transactionId,
      onSuccess: ({ data }) => {
        const res = data.map((item) => {
          return {
            id: item.id,
            name: item.transNo
          };
        });
        setTransactionList(res);
      }
    }
  );

  //.........getting Subsidiary GL Code data.........//
  const { data: { data: subsidiaryGLCodeData = [] } = {} } = useQuery(
    [
      `api/ChartofAccount/GetByGLCode?glCode=${subsidiaryGlCodeId}`,
      subsidiaryGlCodeId
    ],
    {
      cacheTime: 0,
      enabled: !!subsidiaryGlCodeId,
      onSuccess: ({ data }) => {
        const res = data.map((item) => {
          return {
            id: item.id,
            name: item.accountNo,
            accName: item.accName
          };
        });
        setSubsidiaryGlCodeIdList(res);
      }
    }
  );

  // schema
  const schema = yup
    .object({
      TransactionNo: yup.string().trim()
    })
    .required();

  // submit form
  const { handleSubmit, setValue, reset, control, watch } = useForm({
    mode: 'all',
    resolver: yupResolver(schema),
    defaultValues: {
      // PostingType: 'both',
      PostingStatus: 'both'
      // DateFilter: 'vd',
      // FromDate: getCurrentDate(),
      // ToDate: getCurrentDate()
    }
  });

  useEffect(() => {
    setValue('FromDate', getCurrentDate());
    setValue('ToDate', getCurrentDate());
  }, []);

  //   onSubmit
  const onSubmit = (data) => {
    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    setQuery(searchQuery);
    setPage('1');
  };

  useEffect(() => {
    if (watch('AccountId')) {
      const remainObj = subsidiaryGlCodeIdList.find(
        (item) => item.id === watch('AccountId')
      );
      setValue('SubsidiaryGLName', remainObj?.accName);
    }
  }, [watch('AccountId')]);

  useEffect(() => {
    if (watch('FromDate')) {
      setValue('ToDate', watch('FromDate'));
    }
  }, [watch('FromDate')]);

  return (
    <div className="form-validation">
      <form className="form-valide row " onSubmit={handleSubmit(onSubmit)}>
        {/* Transaction No. */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-TransactionId`}>
              Transaction No.
            </label>
          </div>
          <div className="col-xl-7">
            <AccReactSelectInputController
              control={control}
              options={transactionList}
              name="TransactionId"
              onInputChange={setTransactionId}
            />
          </div>
        </div>
        {/* Subsidiary GL Code */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-AccountId`}>
              Subsidiary Ledger Code
            </label>
          </div>
          <div className="col-xl-7">
            <AccReactSelectInputController
              control={control}
              options={subsidiaryGlCodeIdList}
              name="AccountId"
              onInputChange={setSubsidiaryGlCodeId}
              isClearable={true}
            />
          </div>
        </div>
        {/* Posting Type */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-PostingType`}>
              Posting Type
            </label>
          </div>
          <div className="col-xl-7">
            <AccSelectInputController
              control={control}
              name="PostingType"
              options={postingTypes}
            />
          </div>
        </div>
        {/* Voucher Type */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-VoucherType`}>
              Voucher Type
            </label>
          </div>
          <div className="col-xl-7">
            <AccSelectInputController
              control={control}
              name="VoucherType"
              options={voucherTypesData}
            />
          </div>
        </div>

        {/* Subsidiary GL Name */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-SubsidiaryGLName`}>
              Subsidiary Ledger Name
            </label>
          </div>
          <div className="col-xl-7">
            <Controller
              control={control}
              name={'SubsidiaryGLName'}
              defaultValue={''}
              render={({ field: { value, ...field } }) => (
                <Fragment>
                  <input
                    type="text"
                    className="form-control"
                    id={`input-SubsidiaryGLName`}
                    placeholder="Subsidiary Ledger Name"
                    {...field}
                    value={value ?? ''}
                    readOnly
                  />
                </Fragment>
              )}
            />
          </div>
        </div>
        {/* Posting Status */}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label
              className="col-form-label fs-5"
              htmlFor={`input-PostingStatus`}>
              Posting Status
            </label>
          </div>
          <div className="col-xl-7">
            <AccSelectInputController
              control={control}
              name="PostingStatus"
              options={postingStatus}
            />
          </div>
        </div>

        {/* From Date*/}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-FromDate`}>
              From Date
            </label>
          </div>
          <div className="col-xl-7">
            <div>
              <CommonInputFields
                type={'date'}
                control={control}
                placeholder="Select from date"
                name={'FromDate'}
                // maxDate={new Date()}
              />
            </div>
          </div>
        </div>
        {/* To Date*/}
        <div className="col-xl-4 form-group mb-3 row">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-ToDate`}>
              To Date
            </label>
          </div>
          <div className="col-xl-7">
            <div>
              <CommonInputFields
                type={'date'}
                control={control}
                placeholder="Select to date"
                name={'ToDate'}
                // maxDate={new Date()}
                minDate={new Date(watch('FromDate'))}
              />
            </div>
          </div>
        </div>
        {/* Date Filter */}
        <div className="col-xl-4 form-group mb-3 row ">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-DateFilter`}>
              Date Filter
            </label>
          </div>
          <div className="col-xl-7">
            <AccSelectInputController
              control={control}
              name="DateFilter"
              options={dataFilter}
            />
          </div>
        </div>
        {/* UserId */}
        <div className="col-xl-4 form-group mb-3 row ">
          <div className="col-xl-5">
            <label className="col-form-label fs-5" htmlFor={`input-UserId`}>
              Entry User
            </label>
          </div>
          <div className="col-xl-7">
            <AccReactSelectInputController
              control={control}
              options={usersData}
              name="UserId"
              isClearable
            />
          </div>
        </div>
        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center  flex-wrap gap-2 ">
            <button type="submit" className="btn btn-primary px-3">
              Filter
            </button>
            <button
              type="button"
              className="btn btn-danger px-3"
              onClick={() => {
                reset();
                setTransactionId('');
                setTransactionList([]);
                setSubsidiaryGlCodeIdList([]);
                setQuery('PostingStatus=both');
                setPage('1');
              }}>
              Reset
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TransactionReportFilter;

