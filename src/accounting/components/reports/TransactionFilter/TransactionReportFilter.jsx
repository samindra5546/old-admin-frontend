import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { MultiSelect } from 'react-multi-select-component';
// import { transactionFilterData } from '../staticData';
import styles from '../../../pages/chequeManagement/common.module.css';

import {
  getCurrentDate,
  getLastWeekDate
} from '../../../../utilities/dateFormatter';
import useAccUrlPagination from '../../../hooks/useAccUrlPagination';
import { FORM_TEXTS } from '../../../utils/formText';
import { yupResolver } from '@hookform/resolvers/yup';
import { Col, Row } from 'react-bootstrap';
import { useLocation } from 'react-router-dom';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import formatDate from '../../../utils/formatDate';
import CommonInputFields, { Label } from '../../common/CommonInputFields';

const TransactionReportFilter = ({ setQuery, isEnabled = () => {} }) => {
  const { setPage } = useAccUrlPagination();
  const location = useLocation();
  const { pathname } = location || {};
  const isInitialized = useRef(false);

  const [selected, setSelected] = useState([]);
  const { GEN_REP, RESET } = FORM_TEXTS;

  const postingKeyCategoryTypesMap = new Map([
    ['/supplier-invoice-list', 1],
    ['/customer-invoice-list', 2],
    ['/bank-payment-list', 3],
    ['/jv-invoice-list', 4]
  ]);

  //.........getting users data.........//
  const { data: { data: usersData = [] } = {} } = useGET(
    '/api/User/DropdownForUsers'
  );

  //.........getting users data.........//
  const { data: { data: dataSourceOptions = [] } = {} } = useGET(
    API.DATA_SOURCES_DD
  );
  const dataSourceDropdown = dataSourceOptions?.map((item) => ({
    name: item?.name,
    id: item?.id
  }));

  const userDropDown = usersData?.map((item) => ({
    name: item?.name,
    id: item?.id
  }));

  //.........getting voucher categories.........//
  const typeId = postingKeyCategoryTypesMap.get(pathname);
  const url = typeId
    ? `${API.DOCUMENT_TYPES_DD}?typeId=${typeId}`
    : `${API.DOCUMENT_TYPES_DD}`;

  const { data: { data: voucherTypesData = [] } = {} } = useGET(url);
  const voucherTypeDropDown = voucherTypesData?.map((item) => ({
    label: `${item?.name}`,
    value: item?.id
  }));

  useEffect(() => {
    if (!isInitialized.current && voucherTypesData.length > 0) {
      setSelected(voucherTypeDropDown);
      reset({
        ...initialValues,
        voucherCategoryIds: voucherTypeDropDown.map((item) => item?.value)
      });

      // const selectedValues = voucherTypeDropDown?.map((item) => item?.value);
      // setValue('voucherCategoryIds', selectedValues);

      isInitialized.current = true;
    }
  }, [voucherTypesData, voucherTypeDropDown]);

  const initialValues = {
    // fromDate: getLastWeekDate(),
    fromDate: getCurrentDate(),
    toDate: getCurrentDate(),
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

  const handleSelection = (data) => {
    setSelected(data);
    const selectedValues = data?.map((item) => item?.value);
    setValue('voucherCategoryIds', selectedValues);
  };

  const {
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(
      yup
        .object({
          voucherCategoryIds: yup
            .array()
            .min(1, 'Select at least one option')
            .required('This field is required')
          // voucherCategoryIds: yup.string().required('Select One')
        })
        .required()
    ),
    defaultValues: initialValues
  });

  const buildQueryString = (params) => {
    const queryString = Object.entries(params)
      .filter(([key, value]) => {
        // Exclude keys with empty values or arrays with no elements
        if (Array.isArray(value)) {
          return value.length > 0;
        }
        return value !== undefined && value !== null && value !== '';
      })
      .flatMap(([key, value]) => {
        // Handle array values
        if (Array.isArray(value)) {
          return value.map(
            (v) => `${encodeURIComponent(key)}=${encodeURIComponent(v)}`
          );
        }
        // Handle scalar values
        return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
      })
      .join('&');
    return queryString;
  };

  const onSubmit = (data) => {
    const searchData = {
      ...data,
      fromDate: formatDate(data.fromDate),
      toDate: formatDate(data.toDate)
    };

    // console.log(buildQueryString(searchData));

    // const { postingStatus, ...rest } = searchData;

    isEnabled(true);
    // const searchQuery = Object.entries(rest)
    //   .filter((query = []) => Boolean(query[1]))
    //   .map(([key, value]) => `${key}=${value}`)
    //   .join('&');

    setQuery(buildQueryString(searchData));
    typeId ? null : setPage('1');
  };

  const handleReset = () => {
    isEnabled(true);
    reset();
    const initiallySelectedValues = voucherTypeDropDown?.map(
      (item) => item?.value
    );
    setValue('voucherCategoryIds', initiallySelectedValues);
    setSelected(voucherTypeDropDown);
    // console.log(getValues());
    // setQuery(
    //   // typeId ? '' :
    //   `fromDate=${getLastWeekDate()}&toDate=${getCurrentDate()}`
    //   // `PostingStatus=both&fromDate=${getCurrentDate()}&toDate=${getCurrentDate()}&PostingType=both&DateFilter=vd`
    // );
    setQuery(buildQueryString(getValues()));
    typeId ? null : setPage('1');
  };

  useEffect(() => {
    if (new Date(watch('fromDate')) > new Date(watch('toDate'))) {
      setValue('toDate', watch('fromDate'), { shouldDirty: true });
    }
  }, [watch('fromDate')]);

  const isPostedOptions = [
    {
      id: 'true',
      name: 'Posted Voucher',
      value: true
    },
    {
      id: 'false',
      name: 'Unposted Voucher',
      value: false
    }
  ];

  const fields = [
    {
      type: 'text',
      name: 'transactionNo',
      label: 'Document No.',
      placeholder: 'Enter Document No.'
      // dataLabel: 'name',
      // dataValue: 'id',
      // options: []
    },
    {
      type: 'multiselectDropdown',
      name: 'voucherCategoryIds', //VoucherCategoryIds
      label: 'Document Type',
      dataLabel: 'name',
      dataValue: 'id',
      options: voucherTypeDropDown
    },
    ...(typeId
      ? []
      : [
          {
            type: 'searchableDropdown',
            name: 'postingStatus',
            label: 'Posting Status',
            dataLabel: 'name',
            dataValue: 'id',
            options: isPostedOptions
          }
        ]),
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

  const handleSearchableDropdown = (data, field) => {
    switch (field?.name) {
      case 'voucherCategoryIds':
        setValue('voucherCategoryIds', data?.id || '', { shouldDirty: true });
        break;

      case 'postingStatus':
        const selectedOption = isPostedOptions.find(
          (option) => option.id === data?.id
        );

        setValue('IsPosted', selectedOption ? selectedOption?.value : '', {
          shouldDirty: true
        });
        setValue('postingStatus', selectedOption ? selectedOption?.id : '', {
          shouldDirty: true
        });
        break;

      case 'userId':
        setValue('userId', data?.id || '', { shouldDirty: true });
        break;
      default:
        break;
    }
  };

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDatePickerChange = (date, name) => {
    setValue(name, date, { shouldDirty: true });
    // setValue(name, formatDate(date), { shouldDirty: true });
  };

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate, { shouldDirty: true });
    }
  }, [fromDate, toDate, setValue]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  return (
    <div className="form-validation">
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <Row>
          {fields?.map((field) => (
            <Col key={field?.name} xs={12} sm={12} lg={6} xl={4} xxl={4}>
              {field?.type === 'multiselectDropdown' ? (
                <Row>
                  {field?.label && (
                    <Col xs={4}>
                      <Label label={field?.label} required={false} />
                    </Col>
                  )}
                  <Col xs={field?.label ? 8 : 12}>
                    <MultiSelect
                      options={
                        voucherTypeDropDown?.length > 0
                          ? voucherTypeDropDown
                          : []
                      }
                      // isOpen={true}
                      className={`${styles.rmsc}`}
                      value={selected}
                      onChange={handleSelection}
                      // isCreatable={true}
                      overrideStrings={{
                        selectSomeItems: 'Select one or more',
                        allItemsAreSelected: 'All are selected'
                      }}
                      ClearSelectedIcon={null}
                      valueRenderer={() => {
                        if (
                          selected?.length > 0 &&
                          voucherTypeDropDown?.length > 0 &&
                          selected?.length !== voucherTypeDropDown?.length
                        )
                          return `${selected?.length} Selected out of ${voucherTypeDropDown?.length}`;
                        else return;
                      }}
                    />
                    {errors?.voucherCategoryIds && (
                      <p
                        className="text-danger m-0"
                        style={{ fontSize: '0.865rem' }}>
                        {errors?.voucherCategoryIds?.message}
                      </p>
                    )}
                  </Col>
                </Row>
              ) : (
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
                    isClearable: true,
                    onChangeHandler: (data) =>
                      handleSearchableDropdown(data, field)
                  })}
                  {...(field?.type === 'datePicker' && {
                    canEdit: true,
                    min: field?.name === 'toDate' ? new Date(fromDate) : '',
                    onDateSelect: (e) => handleDatePickerChange(e, field?.name)
                  })}
                />
              )}
            </Col>
          ))}
        </Row>

        {/* action button  */}
        <div className="col-xl-12 form-group mb-3">
          <div className="d-flex align-items-center flex-wrap gap-2 justify-content-center mt-3">
            <button
              type="reset"
              className="btn btn-danger px-3"
              onClick={handleReset}
              // disabled={!isDirty}
            >
              {RESET}
            </button>

            <button
              type="submit"
              className="btn btn-primary px-3"
              // disabled={!isDirty}
            >
              {GEN_REP}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default TransactionReportFilter;

