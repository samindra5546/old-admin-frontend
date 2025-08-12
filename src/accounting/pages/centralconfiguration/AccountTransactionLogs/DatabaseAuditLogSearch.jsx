import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import * as yup from 'yup';

import CommonInputFields from '../../../components/common/CommonInputFields';
import detectFormChange from '../../../utils/detectFormChange';
import useGET from '../../../hooks/use-get.hook';

const DatabaseAuditLogSearch = ({ handleSearchSubmit = () => {}, isLoading = false }) => {

  const { data: { data: userOptions } = {}, isLoading: isUserOptionsLoading } =
    useGET('/api/User/DropdownForUsers');

  const { data: { data: dataSources } = {}, isLoading: isDataSourceOptionsLoading } =
    useGET('api/CommonDropdown/GetDropdownForDataSources');

  const { data: { data: actionTypes } = {}, isLoading: isActionTypeOptionsLoading } =
    useGET('/api/CommonDropdown/GetDropdownForActionTypes');

    const searchSchema = yup.object().shape({
      FromDate: yup
        .date()
        .typeError('From Date is required')
        .required('From Date is required'),
      ToDate: yup
        .date()
        .typeError('To Date is required')
        .required('To Date is required')
        .min(yup.ref('FromDate'), 'To Date must be same or after From Date'),
      AuditAction: yup
        .number()
        .nullable()
        .transform((v, o) => (o === '' ? null : v))
        .notRequired(),
      UserId: yup
        .number()
        .nullable()
        .transform((v, o) => (o === '' ? null : v))
        .notRequired(),
      DataSource: yup
        .number()
        .nullable()
        .transform((v, o) => (o === '' ? null : v))
        .notRequired(),
    });

  const { handleSubmit, reset, control, watch, formState: { errors } } =
    useForm({
      resolver: yupResolver(searchSchema)
    });

  const watchedValues = watch();
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const isValueChanged = detectFormChange(watchedValues, {});
    setIsFormChanged(isValueChanged);
  }, [watchedValues]);

  const onFormSubmit = (data) => {
    const formattedData = {
      ...data,
      // Email: data.code,
      FromDate: data.FromDate ? format(new Date(data.FromDate), 'yyyy-MM-dd') : null,
      ToDate: data.ToDate ? format(new Date(data.ToDate), 'yyyy-MM-dd') : null,
    };

    const searchQuery = Object.entries(formattedData)
      .filter(([_, value]) => Boolean(value))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    handleSearchSubmit(searchQuery);
  };

  const onFormReset = () => {
    reset();
    handleSearchSubmit('');
  };

  const fields = [
    {
      name: 'FromDate',
      label: 'From Date',
      type: 'datePicker',
      required: false,
      max: new Date()
    },
    {
      name: 'ToDate',
      label: 'To Date',
      type: 'datePicker',
      required: false,
      min: watch('FromDate', null),
      max: new Date()
    },
    {
      name: 'ActionType',
      label: 'Action Type',
      type: 'searchableDropdown',
      required: false,
      options: actionTypes ?? [],
      isLoading: isActionTypeOptionsLoading,
      isClearable: true,
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      name: 'Email',
      label: 'User',
      type: 'searchableDropdown',
      required: false,
      options: userOptions,
      isLoading: isUserOptionsLoading,
      isClearable: true,
      dataLabel: 'name',
      dataValue: 'code'
    },
    {
      name: 'DataSource',
      label: 'Data Source',
      type: 'searchableDropdown',
      required: false,
      options: dataSources ?? [],
      isLoading: isDataSourceOptionsLoading,
      isClearable: true,
      dataLabel: 'name',
      dataValue: 'id'
    }
  ];

  return (
    <form onSubmit={handleSubmit(onFormSubmit)}>
      <div className="row">
        {fields.map((field, index) => (
          <div className="col-xl-6" key={index}>
            <CommonInputFields
              key={index}
              label={field?.label}
              name={field?.name}
              type={field?.type}
              required={field?.required}
              placeholder={field?.placeholder}
              control={control}
              errors={errors}
              isLoading={field?.isLoading}
              {...(field?.type === 'searchableDropdown' && {
                isClearable: field?.isClearable,
                options:field?.options,
                labelKey:field?.dataLabel,
                valueKey: field?.dataValue
              })}
              {...(field?.type === 'datePicker' && {
                canEdit: true,
                min:field?.min,
                max:field?.max
              })}
            />
          </div>
        ))}

        <div className="col-xl-12">
          <div className="form-group mb-3 row gap-2">
            <div className="col-lg-7 ms-auto d-flex gap-3">
              <button
                type="button"
                onClick={onFormReset}
                className="btn btn-danger"
                disabled={!isFormChanged || isLoading}>
                Clear
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!isFormChanged || isLoading}>
                Search
              </button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default DatabaseAuditLogSearch;
