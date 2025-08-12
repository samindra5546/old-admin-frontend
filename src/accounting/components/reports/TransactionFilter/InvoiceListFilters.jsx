import React, { useEffect, useRef, useState } from 'react';
import useGET from '../../../hooks/use-get.hook';
import { API } from '../../../api/endpoints';
import { FORM_TEXTS } from '../../../utils/formText';
import { Col, Row } from 'react-bootstrap';
import CommonInputFields from '../../common/CommonInputFields';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  getCurrentDate,
  getLastWeekDate
} from '../../../../utilities/dateFormatter';
import formatDate from '../../../utils/formatDate';

function InvoiceListFilters({
  currentTab,
  getSearchValues = () => null
}) {
  const postedTab = 'postedTab';
  const { SUBMIT, CLEAR } = FORM_TEXTS;

  const { data: { data: voucherTypesData = [] } = {} } = useGET(
    API.DOCUMENT_TYPES_DD
  );
  const voucherTypeDropDown =
    voucherTypesData?.map((item) => ({
      label: `${item?.name}`,
      value: item?.id
    })) || [];

  const { data: { data: usersData = [] } = {} } = useGET(
    API.GetDropdownForUsers
  );
  const userDropDown =
    usersData?.map((item) => ({
      name: item?.name,
      id: item?.id
    })) || [];

  const { data: { data: dataSourceOptions = [] } = {} } = useGET(
    API.DATA_SOURCES_DD
  );
  const dataSourceDropdown =
    dataSourceOptions?.map((item) => ({
      name: item?.name,
      id: item?.id
    })) || [];

  const fields = [
    {
      type: 'text',
      name: 'transactionNo',
      label: 'Document No.',
      placeholder: 'Enter Document No.'
    },
    {
      type: 'searchableMultiselectDropdown',
      name: 'voucherCategoryIds', //VoucherCategoryIds
      label: 'Document Type',
      //   dataLabel: 'name',
      //   dataValue: 'id',
      options: voucherTypeDropDown
    },

    {
      type: 'searchableDropdown',
      name: 'userId',
      label: 'User',
      dataLabel: 'name',
      dataValue: 'id',
      options: userDropDown
    },
    {
      label: 'From Date',
      name: 'fromDate',
      type: 'datePicker'
    },
    {
      label: 'To Date',
      name: 'toDate',
      type: 'datePicker'
    },
    {
      type: 'text',
      name: 'bookingCode',
      label: 'Booking Code',
      placeholder: 'Enter Booking Code'
    },
    {
      type: 'text',
      name: 'referenceCode',
      label: 'Reference Code',
      placeholder: 'Enter Reference Code'
    },
    {
      type: 'text',
      name: 'narration',
      label: 'Narration',
      placeholder: 'Enter Narration'
    },
    {
      type: 'text',
      name: 'paymentGatewayTrackingId',
      label: 'Gateway Tracking ID',
      placeholder: 'Enter Tracking ID'
    },
    {
      type: 'searchableDropdown',
      name: 'dataSource',
      label: 'Data Source',
      dataLabel: 'name',
      dataValue: 'id',
      options: dataSourceDropdown
    }
  ];

  const initialValues = {
    fromDate: null,
    toDate: null,
    isPosted: null,
    postingStatus: null,
    voucherCategoryIds: [],
    userId: null,
    transactionNo: null,
    bookingCode: null,
    referenceCode: null,
    paymentGatewayTrackingId: null,
    dataSource: null
  };

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          voucherCategoryIds: yup
            .array()
            .min(1, 'Select at least one option')
            .required('This field is required')
          // voucherCategoryIds: yup.string().required('Select One'),
          // fromDate: yup.string().required('Form Date is Required'),
          // toDate: yup.string().required('To Date is Required')
        })
        .required()
        .test(
          'dateValidation',
          '"From Date" is greater than "To Date"',
          (values) => !(new Date(values.fromDate) > new Date(values.toDate))
        )
    ),
    defaultValues: initialValues
  });

  const buildQueryString = (params) => {
    const queryString = Object.entries(params)
      .filter(([key, value]) => {
        if (Array.isArray(value)) {
          return value.length > 0;
        }
        return value !== undefined && value !== null && value !== '';
      })
      .flatMap(([key, value]) => {
        if (Array.isArray(value)) {
          return value.map(
            (v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`
          );
        }
        return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
      })
      .join('&');
    return queryString;
  };

  const onSubmit = (data) => {
    const formData = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      voucherCategoryIds: data?.voucherCategoryIds?.map((item) => item.value)
    };

    // console.log(formData);
    // console.log(buildQueryString(formData));
    getSearchValues(buildQueryString(formData));
  };

  const handleReset = () => {
    reset(initialValues);
  };

  const hasInitialized = useRef(false);
  useEffect(() => {
    if (currentTab === postedTab) {
      reset({
        ...getValues(),
        voucherCategoryIds: voucherTypeDropDown,
        fromDate: getCurrentDate(),
        toDate: getCurrentDate()
      });
    } else {
      reset({
        ...getValues(),
        fromDate: '',
        toDate: '',
        voucherCategoryIds: voucherTypeDropDown
      });
    }
  }, [currentTab]);

  useEffect(() => {
    if (voucherTypeDropDown?.length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;
      setValue('voucherCategoryIds', voucherTypeDropDown);
    }
  }, [voucherTypeDropDown]);

  return (
    <div className="form-validation">
      <form className="form-valid" onSubmit={handleSubmit(onSubmit)}>
        <Row>
          {fields?.map((field) => (
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={4} xxl={4}>
              <CommonInputFields
                control={control}
                type={field?.type}
                name={field?.name}
                label={field?.label}
                placeholder={field?.placeholder}
                // disabled={field?.disabled}
                // required={field?.required}
                // floatingLabel={field?.floatingLabel}
                // noBottomMargin={field?.noBottomMargin}

                errors={errors}
                {...(field?.type === 'searchableDropdown' && {
                  labelKey: field?.dataLabel,
                  valueKey: field?.dataValue,
                  options: field?.options,
                  isClearable: true
                  //   onChangeHandler: (data) =>
                  //     handleSearchableDropdown(data, field)
                })}
                {...(field?.type === 'searchableMultiselectDropdown' && {
                  options: field?.options
                })}
                {...(field?.type === 'datePicker' && {
                  canEdit: true
                  // min: field?.name === 'toDate' ? new Date(fromDate) : '',
                  //   onDateSelect: (e) => handleDatePickerChange(e, field?.name)
                })}
              />
            </Col>
          ))}
        </Row>

        {errors?.['']?.message && (
          <p className="text-danger m-0 ps-2 text-center">
            {errors?.['']?.message}
          </p>
        )}

        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
            <button
              type="reset"
              className="btn btn-danger px-3"
              onClick={handleReset}
              // disabled={!isDirty}
            >
              {CLEAR}
            </button>

            <button
              type="submit"
              className="btn btn-primary px-3"
              // disabled={!isDirty}
            >
              {SUBMIT}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default InvoiceListFilters;

