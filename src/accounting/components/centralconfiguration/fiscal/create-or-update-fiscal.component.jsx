// External Import
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useState } from 'react';
// import DatePicker from 'react-datepicker';
import { Controller, useForm } from 'react-hook-form';

// Internal Import
import { API } from '../../../api/endpoints';
import FiscalValidationSchema from '../validation/fiscal-validation-schema';

import { Button } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import CommonDataLoader from '../../common/CommonDataLoader';
import { AutoComplete } from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import formatDate from '../../../utils/formatDate';
import AccDatePickerController from '../../common/AccDatePickerController';
import useAccessPermission from '../../../hooks/useAccessPermission';

export const CreateorUpdateFiscal = ({ data, id, closebtn, refetch }) => {
  // All Use State ...
  const [showModal, setShowModal] = useState(false);

  const [isEffective, setIsEffective] = useState(true);
  const [chartofid, setChartOfId] = useState(data?.chartofAccountId);
  // const [datename, setName] = useState(`${data?.fromDate} to ${data?.toDate}`);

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

  // For Date Changes ..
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
    retainedEarningGlcode: data?.retainedEarningGlcode || '',
    isEffective: data?.isEffective ? true : true,
    fromDate: data ? new Date(data?.fromDate) : '',
    toDate: data ? new Date(data?.toDate) : '',
    retainedEarningGlcodeName: data ? data?.retainedEarningGlcodeName : '',
    chartofAccountId: data?.setChartOfIdchartofAccountId || ''
  };

  const { hasUpdatePermission, hasAddPermission } = useAccessPermission();

  // here use React.Hook.UseForm  *************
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
  // API.GetLastYear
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
        'retainedEarningGlcode',
        lastYearData?.data?.retainedEarningGlcode
      );
      setValue(
        'retainedEarningGlcodeName',
        lastYearData?.data?.retainedEarningGlcodeName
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
      setValue('retainedEarningGlcode', data?.retainedEarningGlcode);
      setValue('retainedEarningGlcodeName', data?.retainedEarningGlcodeName);
      setIsEffective(data?.isEffective);
      setChartOfId(data?.chartofAccountId);
    }
  };

  useEffect(() => {
    fnSetDefaultValues(data, lastYearData);
  }, [lastYearData, setValue, handleFromDateChange, data]);

  const handleAutoCompleteChange = (selectedOption) => {
    const selectedGLName = selectedOption ? selectedOption['accName'] : '';
    setValue('retainedEarningGlcodeName', selectedGLName); // Set the value of the input field
    setChartOfId(selectedOption?.id);
  };

  // Set Form Values Effect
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
    setValue('retainedEarningGlcode', item?.accountNo);
    setValue('retainedEarningGlcodeName', item?.accName);
  };

  const handleClear = () => {
    fnSetDefaultValues(data, lastYearData);
  };

  // financial create and update mutation ***************
  const onSuccess = (message) => {
    notifySuccess(message);
    GetLastYearRefetch();
    refetch();
    reset();
    closebtn();
    handleClear();
  };

  // API Endpoints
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
  // Handle Form Submit
  const _handleSubmit = (formData) => {
    const payload = {
      fromDate: formatDate(formData.fromDate),
      toDate: formatDate(formData.toDate),
      name: formData.name,
      isEffective: isEffective,
      retainedEarningGlcode: formData.retainedEarningGlcode,
      retainedEarningGlcodeName: formData.retainedEarningGlcodeName,
      chartofAccountId: chartofid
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
          <div className="row px-5 pt-3">
            {/* For Date Range ..... */}
            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="fromDate">
                  From Date
                  <span className="text-danger">&nbsp;*</span>
                </label>

                <div className="col-lg-6">
                  {/* <Controller
                    control={control}
                    name="fromDate"
                    render={({ field: { value, onChange } }) => {
                      return (
                        <DatePicker
                          selected={value && new Date(value)}
                          onChange={(date) => {
                            onChange(date);
                            handleFromDateChange(date);
                          }}
                          dateFormat="dd MMM, yyyy"
                          className="form-control"
                          placeholderText="dd MMM, yyyy"
                          disabled={data?.hasDependency}
                          yearDropdownItemNumber={100}
                          scrollableYearDropdown={true}
                          showYearDropdown
                          showMonthDropdown
                        />
                      );
                    }}
                  /> */}
                  <AccDatePickerController
                    control={control}
                    name="fromDate"
                    onDateSelect={(date) => handleFromDateChange(date)}
                    dateOnly
                    canEdit
                  />
                  {errors && (
                    <p className="text-danger m-0">
                      {errors.fromDate?.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="toDate">
                  To Date
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  {/* <Controller
                    control={control}
                    name="toDate"
                    render={({ field: { value, ...rest } }) => (
                      <DatePicker
                        selected={value && new Date(value)}
                        onChange={(date) => {
                          rest.onChange(date);
                          handleEndDateChange(date); // Call handleFromDateChange to update the name field
                        }}
                        dateFormat="dd MMM, yyyy"
                        className="form-control"
                        placeholderText="dd MMM, yyyy"
                        disabled={data?.hasDependency ? true : false}
                        yearDropdownItemNumber={100}
                        scrollableYearDropdown={true}
                        showYearDropdown
                        showMonthDropdown
                      />
                    )}
                  /> */}
                  <AccDatePickerController
                    control={control}
                    name="toDate"
                    onDateSelect={(date) => handleEndDateChange(date)}
                    dateOnly
                    canEdit={data?.hasDependency ? true : false}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.toDate?.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="name">
                  Fiscal Year Name
                  <span className="text-danger">&nbsp;*</span>
                </label>
                <div className="col-lg-6">
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="text"
                        className="form-control"
                        id="name"
                        placeholder="Fiscal year name"
                        disabled={true}
                        {...field}
                      />
                    )}
                  />
                  {errors && (
                    <p className="text-danger m-0">{errors.name?.message}</p>
                  )}
                </div>
              </div>
            </div>
            {/* <div className="col-xl-6">
              <div className="form-group mb-3 row">
                <label className="col-lg-4 col-form-label" htmlFor="fiscalyear">
                  Status
                </label>
                <div className="col-lg-6 d-flex ">
                  <input
                    className="form-check-input "
                    type="checkbox"
                    id="isEffective"
                    name="isEffective"
                    checked={isEffective}
                    onChange={handleCheckboxChange}
                  />
                  <span className="px-2">{'Active'}</span>
                </div>
                {errors && (
                  <p className="text-danger m-0">
                    {errors.isEffective?.message}
                  </p>
                )}
              </div>
            </div> */}
          </div>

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
                        name="retainedEarningGlcode"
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
                          // data?.totalRows > 1 ||
                          // lastYearData?.data?.totalRows > 1
                          //   ? "hidden"
                          //   : "visible",
                        }}
                        onClick={() => {
                          // if (
                          //   data?.hasDependency === false &&
                          //   data?.totalRows <= 1
                          // ) {
                          setShowModal(true);
                          // } else {
                          //   setShowModal(false);
                          // }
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
                        {errors.retainedEarningGlcode?.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor="retainedEarningGlcodeName">
                    GL Name
                  </label>
                  <div className="col-lg-6">
                    <Controller
                      name="retainedEarningGlcodeName" // Make sure this matches the name attribute
                      control={control}
                      disabled
                      render={({ field }) => (
                        <input
                          type="text"
                          className="form-control"
                          id="retainedEarningGlcodeName"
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

