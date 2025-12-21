import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import * as yup from 'yup';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import ImageDropzone from '../../flight/components/Common/ImageDropzone';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import HolidayPackagesTable from '../components/AdminPanel/HolidayPackagesTable';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const HolidayPackages = () => {
  const [holidayPackageId, setHolidayPackageId] = useState('');
  const inputFormRef = useRef(null);
  //image size configuration size
  const { ImageConfiguration = {} } = useConfigurationContext();
  const HolidayPackageImageWidth = ImageConfiguration?.HolidayPackageImageWidth;
  const HolidayPackageImageHeight =
    ImageConfiguration?.HolidayPackageImageHeight;

  // getting all data
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const {
    isLoading: allholidayPackagesLoading,
    refetch,
    data: allholidayPackages = {}
  } = useQuery(
    [
      `/api/HolidayPackage/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],

    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  //getting dropdown data
  const { data: { data: serviceCode = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForB2CServiceCode`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );

  //getting dropdown data
  const { data: { data: platformTypes = [] } = {} } = useQuery(
    [`/api/CommonDropdown/DropdownForPlatformTypes`],

    {
      cacheTime: 0,
      onError: (error) => {
        console.log(error);
        toast.error(error.response.data.message);
      }
    }
  );
  //getting Single Data
  const { refetch: singleDataRefetch } = useQuery(
    [`/api/HolidayPackage/Get/${holidayPackageId}`],

    {
      enabled: !!holidayPackageId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        b2cServiceHandler(data);
      },
      onError: (response) => {
        setHolidayPackageId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  //create schema
  let serviceCodeData = serviceCode?.map((item = {}) => `${item?.id}`);
  let platformTypeData = platformTypes?.map((item = {}) => `${item?.id}`);

  const holiday_packages_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Holiday packages name is required')
        .max(200, 'Holiday packages name should be less than 200 characters'),
      webUrl: yup.string().required('URL is required'),
      description: yup.string().required('Description is required'),
      serviceCode: yup
        .mixed()
        .oneOf(serviceCodeData ?? [], 'Choose a service')
        .required(),
      platformType: yup
        .mixed()
        .oneOf(platformTypeData ?? [], 'Choose a platform type')
        .required(),
      image: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Image is required');
        } else {
          return yup.string().required();
        }
      })
    })
    .required();

  // ADD mutation
  const {
    mutate: holidayPackageAddMutate,
    isLoading: holidayPackageAddMutateLoading
  } = useAdminPanelCreate({
    endpoint: '/api/HolidayPackage/Add',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // PUT mutation
  const {
    mutate: holidayPackageUpdateMutate,
    isLoading: holidayPackageUpdateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/HolidayPackage/Update',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
      setHolidayPackageId('');
    }
  });

  // submit form
  const {
    register,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    clearErrors,
    control,
    formState: { errors }
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(holiday_packages_schema)
  });

  // on submit
  const onSubmit = (data) => {
    const payload = {
      ...data,
      image: typeof data.image === 'object' ? data.image : null
    };
    if (holidayPackageId) {
      payload.id = holidayPackageId;
      holidayPackageUpdateMutate(payload);
    } else {
      holidayPackageAddMutate(payload);
    }
  };

  // update handler
  const b2cServiceHandler = (data) => {
    setHolidayPackageId(data?.id);
    clearErrors();
    setValue('name', data.name);
    setValue('serviceCode', `${data.serviceCode}`);
    setValue('platformType', `${data.platformType}`);
    setValue('webUrl', data.webUrl);
    setValue('description', data.description);
    setValue('image', `${data.imageUrl}`);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Holiday Packages"
        motherMenu="Features"
        pageContent="Features"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {holidayPackageId ? 'Update' : 'Create'} Holiday Packages
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <div className="row">
                    <div className="col-xl-6">
                      {/* name  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-holiday-packages-name">
                          Name <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="text"
                            className="form-control"
                            id="val-holiday-packages-name"
                            name="val-holiday-packages-name"
                            placeholder="Enter Holiday Packages Name"
                            autoComplete="on"
                            {...register('name')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.name?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Service Code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-serviceCode">
                          Service <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-serviceCode"
                            name="val-from-serviceCode"
                            // disabled={!!singleCurrencyCon?.id}
                            {...register('serviceCode')}>
                            <option hidden>Please select service</option>
                            {serviceCode?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.serviceCode?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* PlatformType  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-from-platformType">
                          Platform Type <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <select
                            className="form-select"
                            id="val-from-platformType"
                            name="val-from-platformType"
                            {...register('platformType')}>
                            <option hidden>Select Platform Type</option>
                            {platformTypes?.map(({ name, id }) => (
                              <option value={id} key={id}>
                                {name}
                              </option>
                            ))}
                          </select>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.platformType?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* Web Url  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-web-url-name">
                          Web URL <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <input
                            type="url"
                            className="form-control"
                            id="val-web-url-name"
                            name="val-web-url-name"
                            placeholder="Enter Web URL"
                            {...register('webUrl')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.webUrl?.message}
                            </p>
                          )}
                        </div>
                      </div>
                      {/* description  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-description">
                          Description <span className="text-danger ps-1">*</span>
                        </label>
                        <div className="col-lg-6">
                          <textarea
                            className="form-txtarea form-control  no-resize"
                            id="val-description"
                            name="description"
                            rows="4"
                            placeholder="Write your description here..."
                            {...register('description')}></textarea>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.description?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* image */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-image">
                          Image <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-7" id="val-image">
                          <ImageDropzone
                            control={control}
                            lengthInfo={`(Recommended size: Width: ${HolidayPackageImageWidth} px X Height: ${HolidayPackageImageHeight} px)`}
                            aspectRatioInfo={
                              HolidayPackageImageWidth /
                              HolidayPackageImageHeight
                            }
                            registerName={'image'}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="col-xl-6">
                      {/* action button  */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          {!holidayPackageId ? (
                            <button
                              type="submit"
                              className="btn btn-primary"
                              disabled={holidayPackageAddMutateLoading}>
                              {holidayPackageAddMutateLoading
                                ? `Saving...`
                                : 'Save'}
                            </button>
                          ) : (
                            <button type="submit" className="btn btn-primary">
                              {holidayPackageUpdateLoading
                                ? 'Updating...'
                                : 'Update'}
                            </button>
                          )}
                          {holidayPackageId && (
                            <button
                              type="button"
                              onClick={() => {
                                singleDataRefetch();
                              }}
                              className="btn btn-info">
                              Reset
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setHolidayPackageId('');
                            }}
                            className="btn btn-danger">
                            {holidayPackageId ? 'Cancel' : 'Reset'}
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
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Holiday Packages List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <HolidayPackagesTable
                data={allholidayPackages?.data}
                dataLoading={allholidayPackagesLoading}
                page={page}
                setPage={setPage}
                size={size}
                setSize={setSize}
                setId={setHolidayPackageId}
                refetch={refetch}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default HolidayPackages;
