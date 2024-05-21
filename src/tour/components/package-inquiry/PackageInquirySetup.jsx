import moment from 'moment';
import React, { Fragment, useRef, useState } from 'react';
import { useFieldArray } from 'react-hook-form';
import Select from 'react-select';
import * as yup from 'yup';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomDatePicker } from '../../../shared/hook-form-components';
import useHookForm from '../../../shared/hooks/useHookForm';
import { TourDialpadStyleSelect } from '../common/tour-dialpad-style-select.component';
import { childAgesList } from '../package-booking/staticData/staticData';
import { TourSmallCounter } from '../package-booking/tour-small-counter.component';

export const PackageInquirySetup = () => {
  const inputFormRef = useRef(null);
  const selectRef = useRef(null);
  const inquiryNumberRef = useRef(null);
  const [isTourSpecificInquiry, setIsTourSpecificInquiry] = useState(true);
  const [savedInquiryId, setSavedInquiryId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [isCreate, setIsCreate] = useState(true);
  const [inquiryType, setInquiryType] = useState('2');
  const [selectedDropdownPackage, setSelectedDropdownPackage] = useState([]);
  const [selectedJourneyDate, setSelectedJourneyDate] = useState('');
  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false);
  const nonInputVariablesInitial = {
    noOfAdults: 1,
    noOfChilds: 0,
    noOfInfants: 0
  };
  const [nonInputVariables, setNonInputVariables] = useState(
    nonInputVariablesInitial
  );
  const [showZeroTravelerError, setShowZeroTravelerError] = useState(false);
  const mobileNumberPattern = /^[0-9\-\+\(\)\s]{9,15}$/gm;
  const emailAddressPattern =
    /^[a-zA-Z0-9_.]{1,40}@[a-zA-Z0-9_.]{1,20}(\.[a-zA-Z0-9]{1,10})+$/;

  const customReactSelectStyles = {
    control: (defaultStyles) => ({
      ...defaultStyles,
      padding: '0 !important',
      fontSize: '1rem',
      fontWeight: '400',
      lineHeight: '1.5',
      color: '#212529',
      backgroundColor: '#fff',
      border: '1px solid #9568ff !important',
      borderRadius: '0.625rem'
    })
  };

  const updateInquiryType = (type) => {
    setInquiryType(type);
    setValue('inquiryType', type);
  };

  const piSchema = yup
    .object({
      customerName: yup
        .string()
        .trim()
        .required('Name is required')
        .max(100, 'Maximum customer name length can be 100 characters'),
      customerEmail: yup
        .string()
        .trim()
        .required('Email is required')
        .matches(emailAddressPattern, 'Must be a valid email address'),
      customerMobile: yup
        .string()
        .trim()
        .required('Mobile number is required')
        .matches(mobileNumberPattern, 'Enter a valid Mobile Number'),
      customerNeed: yup.string().trim().nullable(),
      isHajjUmrah: yup.boolean(),
      journeyDate: yup.date().required('Date is required'),
      inquiryType: yup.string().trim(),
      packageId: yup
        .string()
        .trim()
        .nullable()
        .when('inquiryType', {
          is: '2',
          then: () => yup.string().required('Package is required')
        }),
      locationId: yup
        .string()
        .trim()
        .nullable()
        .when('inquiryType', {
          is: '2',
          then: () => yup.string().required('Location is required')
        }),
      journeySource: yup
        .string()
        .trim()
        .nullable()
        .max(
          100,
          'Maximum journey start location name length can be 100 characters'
        ),
      journeyDestination: yup
        .string()
        .trim()
        .nullable()
        .when('inquiryType', {
          is: '1',
          then: () =>
            yup
              .string()
              .trim()
              .required('Location is required')
              .max(100, 'Maximum location name length can be 100 characters')
        })
    })
    .required();

  const initialFormValues = {
    inquiryType: '2',
    customerName: '',
    customerEmail: '',
    customerMobile: '',
    customerNeed: '',
    isHajjUmrah: false,
    journeySource: '',
    journeyDestination: '',
    journeyDate: null,
    packageId: null,
    locationId: null
  };

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    clearErrors,
    control,
    watch,
    formState: { errors }
  } = useHookForm({
    schema: piSchema,
    defaultValues: initialFormValues
  });

  const {
    fields: childAges,
    append: appendChildAge,
    remove: removeChildAge
  } = useFieldArray({
    name: 'childAges',
    control: control
  });

  const { mutate: piCreateMutation } = usePostMutation(`/packageInquiries`, {
    onSuccess: ({ data }) => {
      setNonInputVariables(nonInputVariablesInitial);
      setShowZeroTravelerError(false);

      setFormValues(data);
      setIsCreate(false);
      setSavedInquiryId(data?.id);
    }
  });

  const { mutate: piUpdateMutate } = usePutMutation(
    `/packageInquiries/${savedInquiryId}`,
    {
      onSuccess: ({ data }) => {
        setNonInputVariables(nonInputVariablesInitial);
        setShowZeroTravelerError(false);

        setFormValues(data?.data);
        setIsCreate(false);
      }
    }
  );

  const onSubmit = (data) => {
    if (inquiryType === '2') {
      data.locationId = locationId;
      data.packageId = packageId;
      data.journeyDestination = null;
    } else {
      data.locationId = null;
      data.packageId = null;
      data.isHajjUmrah = false;
    }
    data.journeyDate = moment(data.journeyDate).format(
      'YYYY-MM-DDTHH:mm:ss.SSS'
    );
    data.childAges = data.childAges?.map((item) => item.age);
    data = { ...data, ...nonInputVariables };

    if (isCreate) {
      piCreateMutation(data);
    } else {
      piUpdateMutate(data);
    }
  };

  const { data: packageList } = useGetQuery(
    ['package_search_list'],
    `/tourPackages/packagesForInquiry`
  );

  const tourPackageDropdownList = packageList
    ?.filter((item) => item.isHajjUmrah === false)
    .map((item) => ({
      label: item.packageNameCode,
      value: item
    }));

  const hajjPackageDropdownList = packageList
    ?.filter((item) => item.isHajjUmrah === true)
    .map((item) => ({
      label: item.packageNameCode,
      value: item
    }));

  const handleDropdownChange = (selectedPackage) => {
    const selectedPackageItem = selectedPackage?.value;
    setLocationId(selectedPackageItem?.locationId);
    setPackageId(selectedPackageItem?.packageId);
    setValue('packageId', selectedPackageItem?.packageNameCode);
    setValue('locationId', selectedPackageItem?.locationName);
    clearErrors(['packageId', 'locationId']);
    setSelectedDropdownPackage(selectedPackage);
  };

  const setFormValues = (data) => {
    clearErrors();
    reset();
    setValue('customerName', data.customerName);
    setValue('customerEmail', data.customerEmail);
    setValue('customerMobile', data.customerMobile);
    setValue('inquiryType', data.inquiryType);
    setValue('isHajjUmrah', data.isHajjUmrah);
    setValue('customerNeed', data.customerNeed);
    setValue('journeySource', data.journeySource);
    setValue('journeyDestination', data.journeyDestination);
    if (data.journeyDate) {
      setValue('journeyDate', moment(data.journeyDate).format('DD-MMM-YYYY'));
    }
    setValue('locationId', data.locationName);
    setValue('packageId', data.packageName);
    setNonInputVariables({
      noOfAdults: data.noOfAdults,
      noOfChilds: data.noOfChilds,
      noOfInfants: data.noOfInfants
    });
    data.childAges.map((age) => {
      appendChildAge({ age: age });
    });
    inquiryNumberRef.current.value = data.inquiryNumber;
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />

      <PageTitle
        activeMenu="Package Inquiry"
        motherMenu="Package"
        pageContent="Package Inquiry"
      />

      <form
        className="form-valide"
        action="#"
        method="post"
        onSubmit={handleSubmit(onSubmit)}>
        <div className="row">
          <div className="col">
            <div className="card">
              <AppCardHeader title="Customer Information" />
              <div className="card-body">
                <div className="row">
                  <div className="col-xl-8">
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerName">
                        Customer Name
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Customer Name"
                          {...register('customerName')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerName?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerMobile">
                        Mobile Number
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Mobile Number"
                          {...register('customerMobile')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerMobile?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerEmail">
                        Email Address
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Enter Email Address"
                          {...register('customerEmail')}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerEmail?.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerMobile">
                        Number of Travellers
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div
                        className="col-lg-8"
                        onClick={(e) => e.stopPropagation()}>
                        <div
                          className="form-control d-flex align-items-center user-select-none justify-content-between text-dark fs-16"
                          onClick={() =>
                            setTravelerAddPanelOpenStatus((prev) => !prev)
                          }>
                          <span>
                            {`${nonInputVariables?.noOfAdults} Adult${
                              nonInputVariables?.noOfAdults > 1 ? 's' : ''
                            }`}
                            {` ${nonInputVariables?.noOfChilds} Child${
                              nonInputVariables?.noOfChilds > 1 ? 'ren ' : ' '
                            }`}
                            {`${nonInputVariables?.noOfInfants} Infant${
                              nonInputVariables?.noOfInfants > 1 ? 's' : ''
                            }`}
                          </span>
                          <i className="fa-solid fa-chevron-down"></i>
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {nonInputVariables?.noOfAdults === 0 &&
                              showZeroTravelerError &&
                              'Minimum one adult is required'}
                          </p>
                        )}
                        {travelerAddPanelOpenStatus && (
                          <div className="form-validation mt-4">
                            <div className="row fs-5">
                              <div className="col-xl-12 d-flex justify-content-between">
                                <label>Adult (Above 12 years)</label>
                                <TourSmallCounter
                                  setNonInputVariables={setNonInputVariables}
                                  nonInputVariables={nonInputVariables}
                                  itemToModify="noOfAdults"
                                  onButtonClick={() => {
                                    !showZeroTravelerError &&
                                      setTimeout(() => {
                                        setShowZeroTravelerError(true);
                                      }, 500);
                                  }}
                                />
                              </div>

                              <div className="col-xl-12">
                                <div className="d-flex justify-content-between mt-2">
                                  <label>Child (Between 2 and 12 years)</label>
                                  <TourSmallCounter
                                    setNonInputVariables={setNonInputVariables}
                                    nonInputVariables={nonInputVariables}
                                    itemToModify="noOfChilds"
                                    onButtonClick={(buttonType) => {
                                      !showZeroTravelerError &&
                                        setTimeout(() => {
                                          setShowZeroTravelerError(true);
                                        }, 500);

                                      if (buttonType === 'add') {
                                        appendChildAge(
                                          { age: null },
                                          {
                                            shouldFocus: false
                                          }
                                        );
                                      } else {
                                        removeChildAge(childAges?.length - 1);
                                      }
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="col-xl-12">
                                {nonInputVariables?.noOfChilds > 0 && (
                                  <p
                                    className="font-weight-light"
                                    style={{
                                      fontSize: '14px',
                                      fontWeight: 'bold'
                                    }}>
                                    Select Child Age
                                  </p>
                                )}
                                <div className="row gy-3 mb-3">
                                  {childAges.map((child, index) => {
                                    return (
                                      <div key={index} className="col-6">
                                        <div
                                          className="mx-auto"
                                          style={{ width: 'fit-content' }}>
                                          <TourDialpadStyleSelect
                                            items={childAgesList?.map(
                                              (childAge) => ({
                                                label: childAge?.age,
                                                value: childAge?.age
                                              })
                                            )}
                                            placeholderFn={() => {
                                              return `Child ${
                                                index + 1 > 0 && index + 1 < 10
                                                  ? `0${index + 1}`
                                                  : index + 1
                                              }`;
                                            }}
                                            fieldName="childAges"
                                            indexNumber={index}
                                            propertyName="age"
                                            setValue={setValue}
                                            getValues={getValues}
                                            register={register}
                                            errors={errors}
                                          />
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="col-xl-12">
                                <div className="d-flex justify-content-between mt-2">
                                  <label>Infant (Below 2 Years)</label>
                                  <TourSmallCounter
                                    setNonInputVariables={setNonInputVariables}
                                    nonInputVariables={nonInputVariables}
                                    itemToModify="noOfInfants"
                                    onButtonClick={() => {
                                      !showZeroTravelerError &&
                                        setTimeout(() => {
                                          setShowZeroTravelerError(true);
                                        }, 500);
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="form-group mb-3 row d-flex align-items-center">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="inquiryType">
                        Inquiry Type
                      </label>
                      <div className="col-lg-8">
                        <p className="d-inline-block mb-0">
                          <input
                            type="radio"
                            checked={inquiryType === '2'}
                            className="form-check-input align-top"
                            onClick={() => {
                              updateInquiryType('2');
                              setIsTourSpecificInquiry(true);
                            }}
                          />
                          <span className="px-2">Tour Package</span>
                        </p>
                        <p className="d-inline-block mb-0 mx-3">
                          <input
                            type="radio"
                            disabled={watch('isHajjUmrah') === true}
                            className="form-check-input align-top"
                            checked={inquiryType === '1'}
                            onClick={() => {
                              updateInquiryType('1');
                              setIsTourSpecificInquiry(false);
                            }}
                          />
                          <span className="px-2">Custom Inquiry</span>
                        </p>
                      </div>
                    </div>

                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="isHajjUmrah">
                        Hajj/Umrah
                      </label>
                      <div className="col-lg-8">
                        <input
                          defaultChecked={false}
                          className="form-check-input align-bottom"
                          role="switch"
                          type="checkbox"
                          {...register('isHajjUmrah', {
                            onChange: (e) => {
                              if (watch('isHajjUmrah') === true) {
                                updateInquiryType('2');
                                setIsTourSpecificInquiry(true);
                              }
                              setPackageId('');
                              setValue('packageId', '');
                              setSelectedDropdownPackage([]);
                            }
                          })}
                        />
                        <span className="px-3">Yes</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <AppCardHeader
                title={
                  isTourSpecificInquiry ? 'Tour Package' : 'Customize Package'
                }
              />
              <div className="card-body">
                <div className="row">
                  <div className="col-xl-8">
                    {isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="packageId"
                            required
                            title="Package Name/Code"
                          />
                        </div>
                        {/* <label
                          className="col-lg-4 col-form-label"
                          htmlFor="packageId">
                          Package Name/Code
                          <span className="text-danger">&nbsp;*</span>
                        </label> */}
                        <div className="col-lg-8">
                          <Select
                            ref={selectRef}
                            value={selectedDropdownPackage}
                            inputId="selectInputElement"
                            isClearable={true}
                            onChange={handleDropdownChange}
                            options={
                              watch('isHajjUmrah')
                                ? hajjPackageDropdownList
                                  ? hajjPackageDropdownList
                                  : []
                                : tourPackageDropdownList
                                  ? tourPackageDropdownList
                                  : []
                            }
                            placeholder="Search a package"
                            styles={customReactSelectStyles}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.packageId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="form-group mb-3 row">
                      <div className="col-lg-4">
                        <FormLabel id="inquiryNumber" title="Inquiry ID" />
                      </div>
                      {/* <label
                        className="col-lg-4 col-form-label"
                        htmlFor="inquiryNumber">
                        Inquiry ID
                      </label> */}
                      <div className="col-lg-8">
                        <input
                          ref={inquiryNumberRef}
                          disabled
                          id="inquiryNumber"
                          name="inquiryNumber"
                          type="text"
                          className="form-control"
                          placeholder="---------------"
                        />
                      </div>
                    </div>

                    {isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="locationId"
                            required
                            title="Location"
                          />
                        </div>
                        {/* <label
                          className="col-lg-4 col-form-label"
                          htmlFor="locationId">
                          Location
                          <span className="text-danger">&nbsp;*</span>
                        </label> */}
                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Write tour location"
                            {...register('locationId')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.locationId?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="mb-3">
                      <CustomDatePicker
                        control={control}
                        name="journeyDate"
                        format="DD-MMM-yyyy"
                        isRequired
                        label="When you want to go"
                        otherProps={{ style: { width: '100%' } }}
                        separator="center"
                      />
                    </div>

                    {/* <div className="form-group mb-3 row">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="journeyDate">
                        When you want to go
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-8">
                        <div className="position-relative">
                          <Controller
                            control={control}
                            name="journeyDate"
                            render={({ field }) => (
                              <DatePicker
                                {...field}
                                autoComplete="off"
                                isClearable={false}
                                showPopperArrow={false}
                                selected={field.value}
                                minDate={new Date()}
                                onChange={(date) => {
                                  // clearErrors('journeyDate');
                                  field.onChange(date);
                                  // setValue('journeyDate', date);
                                  setSelectedJourneyDate(date);
                                }}
                                wrapperClassName="d-block"
                                className="form-control"
                                placeholderText="Select Date"
                                dateFormat="dd-MMM-yyyy"
                              />
                            )}
                          />

                          <span
                            className=" position-absolute"
                            style={{
                              top: '50%',
                              transform: 'translateY(-50%)',
                              right: '15px',
                              color: '#c1c1c1'
                            }}>
                            <i
                              className="fa-solid fa-calendar-days "
                              style={{ color: '#c1c1c1' }}></i>
                          </span>
                        </div>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.journeyDate?.message}
                          </p>
                        )}
                      </div>
                    </div> */}

                    {!isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="journeySource"
                            required
                            title="Where you leaving from"
                          />
                        </div>
                        {/* <label
                          className="col-lg-4 col-form-label"
                          htmlFor="journeySource">
                          Where you leaving from
                        </label> */}
                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Write customer location"
                            {...register('journeySource')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.journeySource?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {!isTourSpecificInquiry && (
                      <div className="form-group mb-3 row">
                        <div className="col-lg-4">
                          <FormLabel
                            id="journeyDestination"
                            required
                            title="Location"
                          />
                        </div>
                        {/* <label
                          className="col-lg-4 col-form-label"
                          htmlFor="journeyDestination">
                          Location
                          <span className="text-danger">&nbsp;*</span>
                        </label> */}
                        <div className="col-lg-8">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Writie tour location"
                            {...register('journeyDestination')}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.journeyDestination?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="form-group mb-3 row">
                      <div className="col-lg-4">
                        <FormLabel
                          id="customerNeed"
                          title="Customer need in brief"
                        />
                      </div>
                      {/* <label
                        className="col-lg-4 col-form-label"
                        htmlFor="customerNeed">
                        Customer need in brief
                      </label> */}
                      <div className="col-lg-8">
                        <textarea
                          type="text"
                          className="form-txtarea form-control"
                          rows="4"
                          placeholder="Write Overview Here"
                          {...register('customerNeed')}></textarea>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.customerNeed?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-2 mb-4">
          <div className="row">
            <div className="form-group mb-3">
              <div className="col-lg-12 p-0 text-end">
                <button type="submit" className="btn btn-secondary me-3">
                  {isCreate ? 'Save' : 'Update'}
                </button>
                <button
                  type="reset"
                  className="btn btn-outline-secondary"
                  onClick={() => {
                    reset();
                    setSelectedDropdownPackage([]);
                    setSelectedJourneyDate(null);
                    updateInquiryType('2');
                    setIsTourSpecificInquiry(true);
                    setIsCreate(true);
                    childAges.length = 0;
                    setNonInputVariables(nonInputVariablesInitial);
                    setShowZeroTravelerError(false);
                    setTravelerAddPanelOpenStatus(false);
                  }}>
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Fragment>
  );
};

