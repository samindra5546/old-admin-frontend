// External Import
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';

import { useForm } from 'react-hook-form';

// Internal Import

import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { API } from '../../../api/endpoints';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields from '../../common/CommonInputFields';
import CurrencyValidationSchema from '../validation/currency-validation-schema';
import CurrencyList from '../../../utils/CurrencyList.json';

export const CreateorUpdateCurrency = ({
  closebtn,
  edititem,
  title,
  refetch
}) => {
  const currencyData = Object.entries(CurrencyList).map(([code, name]) => ({
    name: name,
    code: code
  }));

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(CurrencyValidationSchema),
    defaultValues: {
      isActive: true
    },
    values: {
      currencyCode: edititem?.currencyCode,
      currencyName: edititem?.currencyName,
      currencySymbol: edititem?.currencySymbol,
      currencyUnitName: edititem?.currencyUnitName,
      currencySubUnitName: edititem?.currencySubUnitName,
      baseCurrYn: edititem?.baseCurrYn,
      isActive: edititem?.isActive
    }
  });

  // const fetchApiData = async () => {
  //   const basecurrency = API.basecurrency;
  //   try {
  //     const response = await accountingAxiosInstance.get(basecurrency);
  //     setData(response?.data);
  //   } catch (error) {
  //     throw new Error("Error fetching data from API");
  //   }
  // };

  // clear form data
  const fnClear = () => {
    if (title === CRUD_ACTION_TYPE.UPDATE) {
      setValue('currencyCode', edititem?.currencyCode);
      setValue('currencyName', edititem?.currencyName);
      setValue('currencySymbol', edititem?.currencySymbol);
      setValue('currencyUnitName', edititem?.currencyUnitName);
      setValue('currencySubUnitName', edititem?.currencySubUnitName);
      setValue('baseCurrYn', edititem?.baseCurrYn);
      setValue('isActive', edititem?.isActive);
    } else {
      reset();
      setValue('isActive', true);
    }
  };

  // useEffect(() => {
  //   fetchApiData();
  // }, []);

  const onSuccess = (message) => {
    notifySuccess(message);
    closebtn();
    refetch();
    fnClear();
  };
  //post weekend
  const CurrencyapiEndpoint = API.AddCurrency;
  const { mutate, isLoading } = usePost(CurrencyapiEndpoint, onSuccess);

  //update weekend
  const CurrencyUpdateEndpoint = API.getupdateCurrency;
  const { mutate: CurrencyUpdate, isLoading: Isloading } = usePut(
    CurrencyUpdateEndpoint,
    onSuccess
  );

  const onSubmit = (data) => {
    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(data);
    } else {
      data.id = edititem?.id;
      CurrencyUpdate(data);
    }
  };

  const getSelectedValue = (obj) => {
    setValue('currencyName', obj?.name ?? '');
    if (obj?.name) {
      clearErrors('currencyName');
    }

    const words = obj?.name.split(' ');
    const lastWord = words?.[words?.length - 1];
    setValue('currencyUnitName', lastWord ?? '');
    if (lastWord) {
      clearErrors('currencyUnitName');
    }
  };

  const handleKeyPress = (event) => {
    const inputChar = String.fromCharCode(event.charCode);
    const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

    if (!regex.test(inputChar)) {
      event.preventDefault(); // Prevent input of other characters
    }
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row px-5 pt-3">
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                {/* <div className="col-lg-8"> */}
                <CommonInputFields
                  label="Currency Code"
                  name={'currencyCode'}
                  placeholder=""
                  required={true}
                  dataLabel="code"
                  dataValue="code"
                  options={currencyData}
                  type={'dropdown'}
                  control={control}
                  errors={errors}
                  getSelectedValue={getSelectedValue}
                />
              </div>

              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-currencyName">
                  Currency Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-8">
                  <input
                    type="text"
                    className="form-control"
                    id="val-currencyName"
                    name="val-currencyName"
                    placeholder="Enter Currency Name"
                    {...register('currencyName')}
                    onChange={handleKeyPress}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.currencyName?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-currencySymbol">
                  Symbol
                </label>
                <div className="col-lg-8">
                  <input
                    type="text"
                    className="form-control"
                    id="val-currencySymbol"
                    name="val-currencySymbol"
                    placeholder="Enter currencySymbol"
                    {...register('currencySymbol')}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.currencySymbol?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="val-unit">
                  Unit
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-8">
                  <input
                    type="text"
                    className="form-control"
                    id="val-currencyUnitName"
                    name="val-currencyUnitName"
                    placeholder="Enter unit Name"
                    {...register('currencyUnitName')}
                    onChange={handleKeyPress}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.currencyUnitName?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-group mb-3 row">
                <label
                  className="col-lg-4 col-form-label"
                  htmlFor="val-currencySubUnitName">
                  Sub Unit
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-8">
                  <input
                    type="text"
                    className="form-control"
                    id="val-currencySubUnitName"
                    name="val-currencySubUnitName"
                    placeholder="Enter Currency Sub Unit Name "
                    {...register('currencySubUnitName')}
                    onChange={handleKeyPress}
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.currencySubUnitName?.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="val-status">
                  Status
                </label>
                <div className="col-lg-4 d-inline-flex align-items-center gap-1">
                  <input
                    type="checkbox"
                    id="val-isActive"
                    name="val-isActive"
                    placeholder="Enter isActive "
                    {...register('isActive')}
                    // checked
                  />

                  <label className="mt-2" htmlFor="val-isActive">
                    Active
                  </label>
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.isActive?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button type="submit" className="btn btn-primary mt-2">
                {title === CRUD_ACTION_TYPE.UPDATE
                  ? FORM_TEXTS.UPDATE
                  : FORM_TEXTS.SUBMIT}
              </button>
              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={fnClear}>
                {FORM_TEXTS.CLEAR}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
