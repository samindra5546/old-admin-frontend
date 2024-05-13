import React, { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import AccReactSelectInputController from '../../accounting/components/common/FormController/AccReactSelectInputController';
import AccDatePickerController from '../../accounting/components/common/FormController/AccDatePickerController';
import AccSelectInputController from '../../accounting/components/common/FormController/AccSelectInputController';
import {
  notifyInfo,
  notifyWarning
} from '../../flight/components/SharedLayouts/Toaster';

// API Imports
import { API } from '../api/endpoints';
import useGET from '../hooks/useGet';
import requisitionAPI from '../helpers/requisitionAPI';
import CommonInputFields from '../../accounting/components/common/CommonInputFields';
import { getCurrentDate } from '../../utilities/dateFormatter';

const RequisitionFilter = () => {
  const [isLoading, setIsLoading] = useState(false);

  // submit form
  const { handleSubmit, setValue, reset, control, watch } = useForm({
    defaultValues: {
      CreatedDateFrom: getCurrentDate(new Date()),
      CreatedDateTo: getCurrentDate(new Date())
    }
  });

  // GET Requisition Report
  const fetchApiData = async (query) => {
    try {
      const response = await requisitionAPI.get(
        `${API.GET_REQUISITION_REPORT}?${query}`
      );
      setIsLoading(false);
      return response.data;
    } catch (error) {
      setIsLoading(false);
      throw new Error('Error fetching data from API');
    }
  };

  // const _handleView = (data) => {
  //   const searchParams = new URLSearchParams({
  //     ...data
  //   });

  //   // console.log(`/trail-balance-report/preview?${searchParams.toString()}`);
  //   window.open(
  //     `/requisition-reports/preview?${searchParams.toString()}`,
  //     '_blank'
  //   );
  // };

  const _handleView = (data) => {
    const searchParams = new URLSearchParams({
      ...data
    });

    const previewUrl = `/requisition-reports/preview?${searchParams.toString()}`;

    // Try to open the window with a specific name
    const existingWindow = window.open(previewUrl, 'previewWindow');

    if (existingWindow) existingWindow.focus();
  };

  // onSubmit
  const onSubmit = async (data) => {
    setIsLoading(true);

    const searchQuery = Object.entries(data)
      .filter((query = []) => Boolean(query[1]))
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    if (!searchQuery) {
      setIsLoading(false);
      notifyWarning('Filter criteria is empty!');
      return;
    }

    const searchResult = await fetchApiData(searchQuery);
    // console.log(searchResult);

    if (searchResult?.data?.length > 0) _handleView(data);
    else notifyInfo('No data found');
  };

  // User list
  const { data: userDropdownData } = useGET({
    apiEndpoint: API.GET_USER_DROPDOWN__URL
  });

  // Approver list
  const { data: userApprovers } = useGET({
    apiEndpoint: API.GET_APPROVER_USERS
  });

  // Status list
  const { data: statusDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_STATUS_DROPDOWN__URL
  });

  // Requisition Type list
  const { data: requisitionTypeDropdownData } = useGET({
    apiEndpoint: API.GET_REQUISITION_TYPE_DROPDOWN__URL
  });

  useEffect(() => {
    if (watch('CreatedDateFrom')) {
      setValue('CreatedDateTo', watch('CreatedDateFrom'));
    }
  }, [watch('CreatedDateFrom')]);

  return (
    <>
      <div className="form-validation">
        <form className="form-valid row " onSubmit={handleSubmit(onSubmit)}>
          {/* Request By */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-CreatedBy`}>
                Request By
              </label>
            </div>
            <div className="col-xl-8">
              <AccReactSelectInputController
                isClearable={true}
                control={control}
                options={
                  userDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}<${item.email}>`
                  })) ?? []
                }
                name="CreatedBy"
                //   onInputChange={setTransactionId}
              />
            </div>
          </div>

          {/* Approved By */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-ApprovedBy`}>
                Approved By
              </label>
            </div>
            <div className="col-xl-8">
              <AccReactSelectInputController
                isClearable={true}
                control={control}
                options={
                  userApprovers?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}<${item.email}>`
                  })) ?? []
                }
                name="ApprovedBy"
                //   onInputChange={setTransactionId}
              />
            </div>
          </div>

          {/* Subject Name */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label className="col-form-label fs-5" htmlFor={`input-Subject`}>
                Subject
              </label>
            </div>
            <div className="col-xl-8">
              <Controller
                control={control}
                name={'Subject'}
                defaultValue={''}
                render={({ field: { value, ...field } }) => (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      id={`Subject`}
                      placeholder="Subject Name"
                      {...field}
                      value={value ?? ''}
                      // readOnly
                    />
                  </>
                )}
              />
            </div>
          </div>

          {/* Department Name */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-Department`}>
                Department
              </label>
            </div>
            <div className="col-xl-8">
              <Controller
                control={control}
                name={'Department'}
                defaultValue={''}
                render={({ field: { value, ...field } }) => (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      id={`Department`}
                      placeholder="Department Name"
                      {...field}
                      value={value ?? ''}
                    />
                  </>
                )}
              />
            </div>
          </div>

          {/* Request ID */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequisitionCode`}>
                Request ID
              </label>
            </div>
            <div className="col-xl-8">
              <Controller
                control={control}
                name={'RequisitionCode'}
                defaultValue={''}
                render={({ field: { value, ...field } }) => (
                  <>
                    <input
                      type="text"
                      className="form-control"
                      id={`RequisitionCode`}
                      placeholder="Request ID"
                      {...field}
                      value={value ?? ''}
                    />
                  </>
                )}
              />
            </div>
          </div>

          {/* Status */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label className="col-form-label fs-5" htmlFor={`input-Status`}>
                Status
              </label>
            </div>
            <div className="col-xl-8">
              <AccReactSelectInputController
                isClearable={true}
                control={control}
                options={
                  statusDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}`
                  })) ?? []
                }
                name="Status"
              />
            </div>
          </div>

          {/* Required Date From*/}
          <div className="col-xl-6 form-group row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequiredDateFrom`}>
                Required From Date
              </label>
            </div>
            <div className="col-xl-8">
              <div>
                {/* <AccDatePickerController
                  control={control}
                  name={'RequiredDateFrom'}
                  placeholder="Select from date"
                  dateOnly
                  max={getCurrentDate()}
                /> */}
                <CommonInputFields
                  type="date"
                  placeholder="Select from date"
                  name="RequiredDateFrom"
                  control={control}
                />
              </div>
            </div>
          </div>

          {/* Required Date To*/}
          <div className="col-xl-6 form-group row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequiredDateTo`}>
                Required To Date
              </label>
            </div>
            <div className="col-xl-8">
              <div>
                {/* <AccDatePickerController
                  control={control}
                  name={'RequiredDateTo'}
                  placeholder="Select from date"
                  dateOnly
                  max={getCurrentDate()}
                /> */}
                <CommonInputFields
                  type="date"
                  placeholder="Select to date"
                  name="RequiredDateTo"
                  control={control}
                />
              </div>
            </div>
          </div>

          {/* From Date*/}
          <div className="col-xl-6 form-group row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-CreatedDateFrom`}>
                Created From Date
              </label>
            </div>
            <div className="col-xl-8">
              <div>
                {/* <AccDatePickerController
                  control={control}
                  name={'CreatedDateFrom'}
                  placeholder="Select from date"
                  dateOnly
                  max={getCurrentDate()}
                /> */}
                <CommonInputFields
                  type="date"
                  placeholder="Select from date"
                  name="CreatedDateFrom"
                  control={control}
                />
              </div>
            </div>
          </div>

          {/* To Date*/}
          <div className="col-xl-6 form-group row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-CreatedDateTo`}>
                Created To Date
              </label>
            </div>
            <div className="col-xl-8">
              <div>
                {/* <AccDatePickerController
                  control={control}
                  name={'CreatedDateTo'}
                  placeholder="Select to date"
                  dateOnly
                  max={getCurrentDate()}
                /> */}
                <CommonInputFields
                  type="date"
                  placeholder="Select to date"
                  name="CreatedDateTo"
                  control={control}
                  minDate={new Date(watch('CreatedDateFrom'))}
                />
              </div>
            </div>
          </div>

          {/* Requisition Type */}
          <div className="col-xl-6 form-group mb-3 row">
            <div className="col-xl-4">
              <label
                className="col-form-label fs-5"
                htmlFor={`input-RequisitionType`}>
                Requisition Type
              </label>
            </div>
            <div className="col-xl-8">
              <AccReactSelectInputController
                isClearable={true}
                control={control}
                //   options={transactionList}requisitionTypeDropdownData
                options={
                  requisitionTypeDropdownData?.data?.map((item) => ({
                    id: item.id,
                    name: `${item.name}`
                  })) ?? []
                }
                name="RequisitionType"
                //   onInputChange={setTransactionId}
              />
            </div>
          </div>

          {/* action button  */}
          <div className="col-xl-12 form-group mb-3">
            <div className="d-flex align-items-center  flex-wrap gap-2 ">
              <button
                type="submit"
                className="btn btn-primary px-3"
                disabled={isLoading}>
                Preview
              </button>
              <button
                type="button"
                disabled={isLoading}
                className="btn btn-danger px-3"
                onClick={() => {
                  reset();
                }}>
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>
    </>
  );
};

export default RequisitionFilter;

