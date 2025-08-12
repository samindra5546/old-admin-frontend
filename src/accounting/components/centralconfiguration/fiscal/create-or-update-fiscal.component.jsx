import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { API } from '../../../api/endpoints';
import FiscalValidationSchema from '../validation/fiscal-validation-schema';

import { Button, Col, Row } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import CommonDataLoader from '../../common/CommonDataLoader';
import CommonInputFields, {
  AutoComplete
} from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import formatDate from '../../../utils/formatDate';
// import AccDatePickerController from '../../common/AccDatePickerController';
import useAccessPermission from '../../../hooks/useAccessPermission';

export const CreateorUpdateFiscal = ({ data, id, closebtn, refetch }) => {
  const { hasUpdatePermission, hasAddPermission } = useAccessPermission();

  const [showModal, setShowModal] = useState(false);
  const [isEffective, setIsEffective] = useState(true);
  const [chartOfId, setChartOfId] = useState(data?.chartofAccountId);

  // useEffect(() => {
  //   const fDate = watch("fromDate");
  //   const tDate = watch("toDate");
  //   const fromDate = formatDatewithMonth(fDate);
  //   const tooDate = formatDatewithMonth(tDate);
  //   setName(`${fromDate} to ${tooDate}`);
  // }, [data]);

  useEffect(() => {
    setIsEffective(true);
    if (data?.isEffective) {
      setIsEffective(data?.isEffective);
    }
  }, [data?.isEffective, setIsEffective]);

  const handleFromDateChange = useCallback((date) => {
    if (date) {
      const toDateWithOneYear = new Date(date);
      toDateWithOneYear.setFullYear(date.getFullYear() + 1);
      toDateWithOneYear.setDate(date.getDate()); // Set the same day
      toDateWithOneYear.setDate(toDateWithOneYear.getDate() - 1); // Subtract 1 day
      setValue('toDate', toDateWithOneYear);
      const StartDate = new Date(date);
      const formattedFromDate = formatDatewithMonth(StartDate);
      const formattedToDate = formatDatewithMonth(toDateWithOneYear);
      setValue('name', `${formattedFromDate} to ${formattedToDate}`);
    } else {
      setValue('toDate', '');
      setValue('name', '');
    }
  }, []);

  // Close Modal ...
  const handleCloseModal = () => {
    setShowModal(false);
  };

  // Initial form values
  const formInitialValues = {
    retainedEarningGlCode: data?.retainedEarningGlCode || '',
    isEffective: data?.isEffective ? true : true,
    fromDate: data ? new Date(data?.fromDate) : '',
    toDate: data ? new Date(data?.toDate) : '',
    retainedEarningGlName: data ? data?.retainedEarningGlName : '',
    chartofAccountId: data?.setChartOfIdchartofAccountId || ''
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    setFocus,
    watch,
    formState: { errors }
  } = useForm({
    resolver: id ? null : yupResolver(FiscalValidationSchema),
    values: formInitialValues
  });

  const {
    data: lastYearData,
    // isLoading: lastYearLoading,
    // isError: lastYearError,
    refetch: GetLastYearRefetch
  } = useGET(
    API.GetLastYear,
    null,
    hasUpdatePermission || hasAddPermission ? true : false
  );

  const handleEndDateChange = useCallback((date) => {
    const endDate = new Date(date);
    const formattedEndDate = formatDatewithMonth(endDate);

    if (data?.fromDate) {
      const formattedFromDate = formatDatewithMonth(data?.fromDate);
      setValue('name', `${formattedFromDate} to ${formattedEndDate}`);
    } else if (lastYearData?.fromDate) {
      const formattedFromDate = formatDatewithMonth(lastYearData?.fromDate);
      setValue('name', `${formattedFromDate} to ${formattedEndDate}`);
    } else {
      const fromDate = watch('fromDate');
      const endDate = watch('toDate');
      setValue(
        'name',
        `${formatDatewithMonth(fromDate)} to ${formatDatewithMonth(endDate)}`
      );
    }
  }, []);

  // set default value for input items
  const fnSetDefaultValues = (data, lastYearData) => {
    if (!data && lastYearData) {
      const lastYearToDate = new Date(lastYearData?.data?.toDate);
      lastYearToDate.setDate(lastYearToDate.getDate() + 1);

      // Calculate the new toDate based on lastYearToDate + 1 year
      const newToDate = new Date(lastYearToDate);
      newToDate.setFullYear(newToDate.getFullYear() + 1);
      newToDate.setDate(newToDate.getDate());
      newToDate.setDate(newToDate.getDate() - 1);

      setValue('fromDate', lastYearToDate);
      setValue('toDate', newToDate);

      const formattedFromDate = formatDatewithMonth(lastYearToDate);
      const formattedToDate = formatDatewithMonth(newToDate);

      setValue('name', `${formattedFromDate} to ${formattedToDate}`);
      setValue(
        'retainedEarningGlCode',
        lastYearData?.data?.retainedEarningGlCode
      );
      setValue(
        'retainedEarningGlName',
        lastYearData?.data?.retainedEarningGlName
      );
      setIsEffective(lastYearData?.data?.isEffective);
      setChartOfId(lastYearData?.data?.chartofAccountId);
    }

    if (data) {
      setValue('fromDate', data?.fromDate);
      setValue('toDate', data?.toDate);
      setValue(
        'name',
        `${formatDatewithMonth(data?.fromDate)} to ${formatDatewithMonth(
          data?.toDate
        )}`
      );
      setValue('retainedEarningGlCode', data?.retainedEarningGlCode);
      setValue('retainedEarningGlName', data?.retainedEarningGlName);
      setIsEffective(data?.isEffective);
      setChartOfId(data?.chartofAccountId);
    }
  };

  useEffect(() => {
    fnSetDefaultValues(data, lastYearData);
  }, [lastYearData, setValue, handleFromDateChange, data]);

  const handleAutoCompleteChange = (selectedOption) => {
    const selectedGLName = selectedOption ? selectedOption['accName'] : '';
    setValue('retainedEarningGlName', selectedGLName);
    setChartOfId(selectedOption?.id);
  };

  useEffect(() => {
    if (id === true) {
      Object.keys(formInitialValues).forEach((key) => {
        setValue(key, data[key]);
      });
    }
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: 75
    });
  }, [id]);

  const getItemFromParentGlTable = (item) => {
    setValue('retainedEarningGlCode', item?.accountNo);
    setValue('retainedEarningGlName', item?.accName);
    setChartOfId(item?.id);
  };

  const handleClear = () => {
    fnSetDefaultValues(data, lastYearData);
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    GetLastYearRefetch();
    refetch();
    reset();
    closebtn();
    handleClear();
  };

  const apiEndpoint = id ? API.UpdateFiscalYear : API.AddFiscalYear;
  const { mutate: submitOrEditFiscalYear, isLoading: financialLoading } = id
    ? usePut(apiEndpoint, onSuccess)
    : usePost(apiEndpoint, onSuccess);

  if (financialLoading)
    return (
      <div>
        <CommonDataLoader />
      </div>
    );

  const _handleSubmit = (formData) => {
    const payload = {
      fromDate: formatDate(formData.fromDate),
      toDate: formatDate(formData.toDate),
      name: formData.name,
      isEffective: isEffective,
      retainedEarningGlCode: formData.retainedEarningGlCode,
      retainedEarningGlName: formData.retainedEarningGlName,
      chartofAccountId: chartOfId
    };

    if (id === true) {
      submitOrEditFiscalYear({ id: data?.id, ...payload });
    } else {
      submitOrEditFiscalYear(payload);
    }
  };

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(_handleSubmit)}>
          <Row>
            {fields?.map((field) => (
              <Col key={field?.name} xs={12} sm={6} lg={4} xl={4} xxl={3}>
                <CommonInputFields
                  errors={errors}
                  control={control}
                  type={field?.type}
                  name={field?.name}
                  label={field?.label}
                  placeholder={field?.placeholder}
                  disabled={field?.disabled}
                  required={field?.required}
                  floatingLabel={field?.floatingLabel}
                  noBottomMargin={field?.noBottomMargin}
                  {...(field?.type === 'datePicker' && {
                    readOnly: field?.disabled,
                    canEdit: true
                    // onDateSelect: (data) => handleEndDateChange(data)
                  })}
                  {...(field?.name === 'fromDate' && {
                    onDateSelect: (data) => handleFromDateChange(data)
                  })}
                  {...(field?.name === 'toDate' && {
                    onDateSelect: (data) => handleEndDateChange(data)
                  })}
                />
              </Col>
            ))}
          </Row>

          <div className="border p-3 mt-4">
            <h6 className="mb-0">GL Code Mapping For Retail Earning</h6>
            <hr className="my-4" />
            <div className="row ">
              <div className="col-xl-6">
                <div className="form-group  row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="fiscalyear">
                    GL Code
                  </label>
                  <div className="col-lg-6">
                    {/* Pass updated queryParams based on user input */}
                    <div className="position-relative">
                      <AutoComplete
                        name="retainedEarningGlCode"
                        type="autocomplete"
                        label="GL Code"
                        placeholder="Enter GL Code"
                        control={control}
                        asyncOptionsUrl={
                          API.GetByGLCodeForGLMapping + '?isActive=true&glCode='
                        }
                        dataLabel="accountNo"
                        dataValue="accountNo"
                        required={true}
                        getSelectedValue={handleAutoCompleteChange}
                        inputDisable={true}
                      />

                      <Button
                        className="position-absolute top-0 p-2"
                        variant="outline-primary"
                        style={{
                          right: 0,
                          visibility: 'visible'
                        }}
                        onClick={() => {
                          setShowModal(true);
                        }}>
                        <BiSearch
                          size={25}
                          onClick={() => {
                            setShowModal(true);
                          }}
                        />
                      </Button>
                    </div>

                    {errors && (
                      <p className="text-danger m-0">
                        {errors.retainedEarningGlCode?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="retainedEarningGlName">
                    GL Name
                  </label>
                  <div className="col-lg-6">
                    <Controller
                      name="retainedEarningGlName"
                      control={control}
                      disabled
                      render={({ field }) => (
                        <input
                          type="text"
                          className="form-control"
                          id="retainedEarningGlName"
                          placeholder="text"
                          {...field}
                          readOnly={true}
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
            <div
              className="btn btn-danger mt-2 align-items-center d-flex"
              onClick={() => handleClear()}>
              Clear
            </div>
            <button type="submit" className="btn btn-primary mt-2">
              {id ? 'Update' : 'Submit'}
            </button>
          </div>
        </form>

        <SearchModal
          show={showModal}
          onClose={handleCloseModal}
          size={'lg'}
          criteria={'c'}
          showHeadOffice={true}
          status={true}
          getItemFromParentGlTable={getItemFromParentGlTable}
        />
      </div>
    </div>
  );
};

const fields = [
  {
    label: 'From Date',
    name: 'fromDate',
    type: 'datePicker',
    disabled: false,
    required: true,
    floatingLabel: true
  },
  {
    label: 'To Date',
    name: 'toDate',
    type: 'datePicker',
    // disabled: true,
    required: true,
    floatingLabel: true
    // noBottomMargin: true
  },
  {
    label: 'Fiscal Year Name',
    name: 'name',
    type: 'text',
    required: true,
    placeholder: 'Auto Fill',
    disabled: true,
    floatingLabel: true
  }
];

