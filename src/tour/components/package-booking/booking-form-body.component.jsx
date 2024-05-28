import React, { Fragment, useEffect, useState } from 'react';
import { Controller, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Select from 'react-select';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CustomDatePicker } from '../../../shared/hook-form-components';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';
import useHookForm from '../../../shared/hooks/useHookForm';
import { numberFormat } from '../../../shared/utils/numberFormat';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { PACKAGE_BOOKING } from '../../constants/constants';
import { AppInput } from '../common/AppInput';
import { AppArrayInput } from '../common/app-array-input.component';
import { AppSelectControlled } from '../common/app-select-controlled.component';
import { AppTextarea } from '../common/app-textarea.component';
import { AppTourReadonlyInput } from '../common/app-tour-readonly-input.component';
import { SearchableCreatableSelect } from '../common/searchable-creatable-select.component';
import { reactSelectStyles } from '../common/searchable-select.component';
import { TourDialpadStyleSelect } from '../common/tour-dialpad-style-select.component';
import {
  getChildAgesArray,
  getPackageBookingFormSchema,
  getTravelerArray,
  packageBookingFormDefaultValues,
  resetTourPackageFormFields,
  setPackageBookingForm,
  setTourPackageFormSection
} from './package-booking-form-state';
import { childAgesList } from './staticData/staticData';
import { TourSmallCounter } from './tour-small-counter.component';
import { TourSmallInput } from './tour-small-input.component';
import { TourSmallTextDisplay } from './tour-small-text-display.component';

export const BookingFormBody = ({
  inquiryId,
  bookingId,
  setSelectedPackage,
  fetchedFormData
}) => {
  const navigate = useNavigate();

  const [nonInputPaymentValues, setNonInputPaymentValues] = useState({
    perPersonCostPrice: null,
    defaultMarkup: null,
    packagePriceAfterDefaultMarkup: null,
    totalPackageSalesPriceAfterDiscount: null,
    totalPaid: 0,
    totalDue: null
  });

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    clearErrors,
    register,
    unregister,
    resetField,
    formState: { errors },
    trigger
  } = useHookForm({
    schema: getPackageBookingFormSchema(),
    defaultValues: packageBookingFormDefaultValues
  });

  const nonInputVariablesInitial = {
    isPackageActivityBased: false,
    noOfTravelers: 1,
    noOfAdults: 1,
    noOfChilds: 0,
    noOfInfants: 0
  };
  const [nonInputVariables, setNonInputVariables] = useState(
    nonInputVariablesInitial
  );
  useEffect(() => {
    // This is to unregister the un-needed inputs from hook-form
    if (nonInputVariables?.isPackageActivityBased) {
      unregister('noOfDays');
      unregister('noOfNights');
    } else {
      unregister('activityDuration');
    }
  }, [nonInputVariables?.isPackageActivityBased]);

  const [
    packageCostPrice,
    currentMarkup,
    totalPackageSalesPrice,
    discount,
    tourCode,
    inquiryLocation,
    discountType,
    travelerInformation,
    defaultMarkupType,
    currentMarkupType
  ] = useWatch({
    control,
    name: [
      'packageCostPrice',
      'currentMarkup',
      'totalPackageSalesPrice',
      'discount',
      'tourCode',
      'inquiryLocation',
      'discountType',
      'travelerInformation',
      'defaultMarkupType',
      'currentMarkupType'
    ]
  });

  const [otherPolicy, setOtherPolicy] = useState(null);

  useEffect(() => {
    const packageCostPriceNumeric = parseFloat(packageCostPrice);
    const defaultMarkupNumeric = parseFloat(
      nonInputPaymentValues.defaultMarkup
    );

    // package price after applying default markup
    let calculatedPackagePriceAfterDefaultMarkup = 0;
    if (parseInt(defaultMarkupType) === 1) {
      calculatedPackagePriceAfterDefaultMarkup =
        packageCostPriceNumeric + defaultMarkupNumeric;
    } else if (parseInt(defaultMarkupType) === 2) {
      calculatedPackagePriceAfterDefaultMarkup =
        packageCostPriceNumeric +
        packageCostPriceNumeric * (defaultMarkupNumeric / 100);
    }
    if (calculatedPackagePriceAfterDefaultMarkup) {
      setNonInputPaymentValues((prev) => ({
        ...prev,
        packagePriceAfterDefaultMarkup: parseFloat(
          calculatedPackagePriceAfterDefaultMarkup?.toFixed(2)
        )
      }));
    }
  }, [packageCostPrice, nonInputPaymentValues.defaultMarkup]);

  useEffect(() => {
    // total package sales price
    let calculatedTotalPackageSalesPrice = 0;

    // if there is currentMarkup, then don't consider default markup for calculation
    // else keep the calculated package sales price with default markup.
    const currentMarkupNumeric = parseFloat(currentMarkup);
    const defaultMarkupNumeric = parseFloat(
      nonInputPaymentValues.defaultMarkup
    );
    const packageCostPriceNumeric = parseFloat(packageCostPrice);
    if (currentMarkupNumeric) {
      if (parseInt(currentMarkupType) === 1) {
        calculatedTotalPackageSalesPrice =
          packageCostPriceNumeric + currentMarkupNumeric;
      } else if (parseInt(currentMarkupType) === 2) {
        calculatedTotalPackageSalesPrice =
          packageCostPriceNumeric +
          packageCostPriceNumeric * (currentMarkupNumeric / 100);
      }
    } else {
      if (parseInt(defaultMarkupType) === 1) {
        calculatedTotalPackageSalesPrice =
          packageCostPriceNumeric + defaultMarkupNumeric;
      } else if (parseInt(defaultMarkupType) === 2) {
        calculatedTotalPackageSalesPrice =
          packageCostPriceNumeric +
          packageCostPriceNumeric * (defaultMarkupNumeric / 100);
      }
    }
    if (calculatedTotalPackageSalesPrice) {
      setValue(
        'totalPackageSalesPrice',
        parseFloat(calculatedTotalPackageSalesPrice.toFixed(2)),
        {
          shouldValidate: true
        }
      );
    } else if (packageCostPriceNumeric) {
      setValue(
        'totalPackageSalesPrice',
        parseFloat(packageCostPriceNumeric.toFixed(2)),
        {
          shouldValidate: true
        }
      );
    }
  }, [
    packageCostPrice,
    currentMarkup,
    nonInputPaymentValues.defaultMarkup,
    defaultMarkupType,
    currentMarkupType
  ]);

  useEffect(() => {
    // total package sales price after discount
    // discountedTotal is totalPackageSalesPriceAfterDiscount
    const totalPackageSalesPriceNumeric = parseFloat(totalPackageSalesPrice);
    const discountNumeric = parseFloat(discount);
    const totalPaidNumeric = parseFloat(nonInputPaymentValues.totalPaid);

    let discountedTotal = totalPackageSalesPriceNumeric;
    if (discountNumeric) {
      if (parseInt(discountType) === 1) {
        discountedTotal = totalPackageSalesPriceNumeric - discountNumeric;
      } else if (parseInt(discountType) === 2) {
        discountedTotal =
          totalPackageSalesPriceNumeric -
          totalPackageSalesPriceNumeric * (discountNumeric / 100);
      }
    }
    if (discountedTotal >= 0 || discountedTotal < 0) {
      setNonInputPaymentValues((prev) => ({
        ...prev,
        totalPackageSalesPriceAfterDiscount: Math.ceil(discountedTotal)
      }));

      if (totalPaidNumeric) {
        setNonInputPaymentValues((prev) => ({
          ...prev,
          totalDue: Math.ceil(discountedTotal - totalPaidNumeric)
        }));
      } else {
        setNonInputPaymentValues((prev) => ({
          ...prev,
          totalDue: Math.ceil(discountedTotal)
        }));
      }
    }
  }, [
    totalPackageSalesPrice,
    discount,
    nonInputPaymentValues.totalPaid,
    discountType
  ]);

  const {
    fields: travelers,
    append: appendTraveler,
    remove: removeTraveler
  } = getTravelerArray(control);

  const {
    fields: childAges,
    append: appendChildAge,
    remove: removeChildAge
  } = getChildAgesArray(control);

  const [travelerAddPanelOpenStatus, setTravelerAddPanelOpenStatus] =
    useState(false);
  const [travelerInfoPanelOpenStatus, setTravelerInfoPanelOpenStatus] =
    useState(false);

  // this uses client-side react-select component search
  const [customLocation, setCustomLocation] = useState(null);
  const { data: locations } = useGetQuery(
    ['locations'],
    `/locations/locationDropdown`,
    {
      select: (data) => {
        const dropdownData = data?.map((location) => ({
          label: location?.displayName,
          value: location.id
        }));

        if (!fetchedFormData?.locationId && fetchedFormData?.inquiryLocation) {
          dropdownData?.push({
            label: fetchedFormData?.inquiryLocation,
            value: fetchedFormData?.inquiryLocation
          });
        }
        if (customLocation) {
          dropdownData?.push(customLocation);
        }

        return dropdownData;
      }
    }
  );

  // This initially sets data to the form based on the inquiry/booking response
  useEffect(() => {
    if ((fetchedFormData?.id || fetchedFormData?.tourInquiryId) && locations) {
      if (inquiryId) {
        // Package Cost Price, Current Markup and Discount will not be set for inquiry
        if ('packageTotalCostPrice' in fetchedFormData) {
          delete fetchedFormData.packageTotalCostPrice;
        }
        if ('currentMarkup' in fetchedFormData) {
          delete fetchedFormData.currentMarkup;
        }
        if ('isCurrentMarkUpBookingInPercentage' in fetchedFormData) {
          delete fetchedFormData.isCurrentMarkUpBookingInPercentage;
        }
        if ('isPackageCurrentMarkUpInPercentage' in fetchedFormData) {
          delete fetchedFormData.isPackageCurrentMarkUpInPercentage;
        }
        if ('discount' in fetchedFormData) {
          delete fetchedFormData.discount;
        }
        if ('isDiscountInPercentage' in fetchedFormData) {
          delete fetchedFormData.isDiscountInPercentage;
        }
      }

      setPackageBookingForm(fetchedFormData, setValue, locations);
      setNonInputPaymentValues((prev) => ({
        ...prev,
        perPersonCostPrice:
          fetchedFormData?.perPersonCost &&
          parseFloat(fetchedFormData?.perPersonCost?.toFixed(2)),
        totalPackageSalesPriceAfterDiscount: fetchedFormData?.packageNetPrice
          ? Math.ceil(fetchedFormData?.packageNetPrice)
          : null,
        totalDue: Math.ceil(fetchedFormData?.totalDue),
        totalPaid: parseFloat(fetchedFormData?.totalPaid?.toFixed(2)) || 0
      }));
      setNonInputVariables((prev) => ({
        ...prev,
        isPackageActivityBased: fetchedFormData?.activity === 1 ? true : false,
        noOfTravelers: fetchedFormData?.noOftravelers || 1,
        noOfAdults: fetchedFormData?.noOfAdults || 1,
        noOfChilds: fetchedFormData?.noOfChilds || 0,
        noOfInfants: fetchedFormData?.noOfInfants || 0
      }));
      setValue('discountType', fetchedFormData?.isDiscountInPercentage ? 2 : 1);
      if (fetchedFormData?.bookingNumber !== null) {
        setValue(
          'currentMarkupType',
          fetchedFormData?.isCurrentMarkUpBookingInPercentage === true ||
            fetchedFormData?.isCurrentMarkUpBookingInPercentage === null
            ? 2
            : 1
        );
      } else if (fetchedFormData?.bookingNumber === null) {
        setValue(
          'currentMarkupType',
          fetchedFormData?.isPackageCurrentMarkUpInPercentage === true ||
            fetchedFormData?.isPackageCurrentMarkUpInPercentage === null
            ? 2
            : 1
        );
      }

      const ageArray = [];
      for (let i = 0; i < fetchedFormData?.noOfChilds; i++) {
        ageArray?.push({ age: fetchedFormData?.childAges?.[i]?.childAge });
      }
      appendChildAge(ageArray);
    }
  }, [fetchedFormData?.id, fetchedFormData?.tourInquiryId, locations]);

  // Submit Function
  const onSubmit = handleSubmit((data) => {
    const travelerListProcessed = [];

    data?.travelerInformation?.forEach((traveler) => {
      if (
        traveler?.age ||
        traveler?.emailAddress ||
        traveler?.gender ||
        traveler?.nidCardNumber ||
        traveler?.mobileNumber ||
        traveler?.name
      ) {
        const payloadTraveler = {
          age: traveler?.age,
          email: traveler?.emailAddress,
          gender: traveler?.gender || null,
          identityInformation: traveler?.nidCardNumber,
          mobileNumber: traveler?.mobileNumber,
          name: traveler?.name
        };
        travelerListProcessed?.push(payloadTraveler);
      }
    });

    const childPolicyListProcessed = data?.childPolicies?.map(
      (policy) => policy.value
    );

    let payload = {
      name: data?.bookingName,
      mobileNumber: data?.mobileNumber,
      bookingDate: data?.bookingDate,
      email: data?.bookingEmail,
      address: data?.invoiceAddress,
      packageName: data?.tourName,
      tourPackageId: data?.tourPackageId,
      packageCode: data?.tourCode,
      locationId:
        data?.tourLocation === data?.inquiryLocation // custom location
          ? null
          : data?.tourLocation,
      inquiryLocation: data?.inquiryLocation,
      tourDirection: data?.tourDirection,
      packageMode: data?.packageMode,
      travelMode: data?.travelMode,
      audienceId: data?.packageFor,
      journeyDate: data?.journeyDate,
      isHajjUmrahPackage: data?.isHajjUmrah,
      tourDescription: data?.tourDescription,
      packageBookingMethod: data?.tourPackageId ? 2 : 1, // 1 for inquiry-based booking
      refundPolicyId: data?.refundPolicyId,
      otherPolicy: data?.otherPolicy,
      noOfTravellers: nonInputVariables?.noOfTravelers,
      travellerInformation: travelerListProcessed,
      noOfAdults: nonInputVariables?.noOfAdults,
      noOfChilds: nonInputVariables?.noOfChilds,
      noOfInfants: nonInputVariables?.noOfInfants,
      paymentInstruction: data?.paymentInstruction,
      remarks: data?.remarks,
      packageSalesPriceWeb: data?.packageSalesPriceWeb,
      packageTotalCostPrice: data?.packageCostPrice,
      defaultMarkup: nonInputPaymentValues.defaultMarkup,
      currentMarkup: data?.currentMarkup,
      packageSalesPrice: data?.totalPackageSalesPrice,
      isDiscountInPercentage: parseInt(discountType) !== 1,
      isPackageDefaultMarkupInPercentage:
        fetchedFormData?.isPackageDefaultMarkupInPercentage,
      IsPackageCurrentMarkUpInPercentage:
        fetchedFormData?.isPackageCurrentMarkUpInPercentage,
      isCurrentMarkUpBookingInPercentage: parseInt(currentMarkupType) !== 1,
      discount: data?.discount,
      packageNetPrice:
        nonInputPaymentValues.totalPackageSalesPriceAfterDiscount,
      totalPaid: nonInputPaymentValues.totalPaid,
      totalDue: nonInputPaymentValues.totalDue,
      childPolicyIds: childPolicyListProcessed,
      bookingChildAge: data?.childAges?.map((childAge) => childAge?.age)
    };

    if (nonInputVariables?.isPackageActivityBased) {
      payload = {
        ...payload,
        activityDuration: data?.activityDuration,
        noOfNights: null,
        noOfDays: null
      };
    } else {
      payload = {
        ...payload,
        activityDuration: null,
        noOfNights: data?.noOfNights,
        noOfDays: data?.noOfDays
      };
    }
    if (manualValidationCheck()) {
      if (bookingId) {
        payload = {
          ...payload,
          tourInquiryId: inquiryId || fetchedFormData?.tourInquiryId,
          bookingId: bookingId
        };
        tourPutMutate(payload);
      } else if (inquiryId) {
        payload = { ...payload, tourInquiryId: inquiryId, bookingId: null };
        tourPostMutate(payload);
      } else {
        tourPostMutate(payload);
      }
    }
  });

  const manualValidationCheck = () => {
    if (
      nonInputVariables?.noOfTravelers < 1 ||
      nonInputVariables?.noOfAdults < 1 ||
      nonInputVariables?.noOfChilds < 0 ||
      nonInputVariables?.noOfInfants < 0
    ) {
      return false;
    }
    return true;
  };

  // package booking post
  const { mutate: tourPostMutate, isLoading: tourPostLoading } =
    usePostMutation(`/tourBookings`, {
      onSuccess: (result) => {
        navigate(PACKAGE_BOOKING, {
          state: {
            bookingId: result?.data?.data
          }
        });
      }
    });

  // package booking put
  const { mutate: tourPutMutate, isLoading: tourPutLoading } = usePutMutation(
    `/tourBookings`,
    {
      onSuccess: () => {
        navigate(PACKAGE_BOOKING, {
          state: {
            bookingId
          }
        });
      }
    }
  );

  // Don't fetch package data initially, it already comes with booking or inquiry response
  // Or it will be blank for new form
  const [packageFetchId, setPackageFetchId] = useState(null);
  useGetQuery(
    [`single-package-for-package-booking-form-${packageFetchId}`],
    `/tourPackages/package-code/${packageFetchId}`,
    {
      enabled: packageFetchId !== null,
      onSuccess: (data) => {
        const modifiedData = {
          ...data,
          tourPackageId: data?.id
        };
        if (modifiedData.id) {
          delete modifiedData.id;
        }
        setTourPackageFormSection(modifiedData, setValue, locations, trigger);
        setNonInputPaymentValues((prev) => ({
          ...prev,
          perPersonCostPrice:
            data?.perPersonCost && parseFloat(data?.perPersonCost?.toFixed(2))
        }));
        setNonInputVariables((prev) => ({
          ...prev,
          isPackageActivityBased: data?.activity === 1 ? true : false
        }));
      }
    }
  );

  // this uses client-side react-select component search
  const [customPackage, setCustomPackage] = useState(null);
  const { data: packageDropdown } = useGetQuery(
    ['tour-packages'],
    '/tourPackages/package-code/active-all',
    {
      select: (data) => {
        const dropdownData = data?.map((tourPackage) => ({
          label: `${tourPackage?.packageName}, ${tourPackage?.tourCode}`,
          value: tourPackage?.tourCode,
          packageName: tourPackage?.packageName,
          packageId: tourPackage?.id
        }));
        // Appends new tourPackage data (if it doesn't already exist in the list)
        if (!fetchedFormData?.tourPackageId && fetchedFormData?.packageCode) {
          dropdownData?.push({
            label: fetchedFormData?.packageCode,
            value: fetchedFormData?.packageCode,
            packageName: fetchedFormData?.packageCode
          });
        }

        if (customPackage?.value) {
          dropdownData?.push(customPackage);
        }

        return dropdownData;
      }
    }
  );

  // data for tour directions
  const { data: tourDirections } = useGetQuery(
    ['tour-directions'],
    `/tourPackages/tourDirections`,
    {
      select: (data) =>
        data?.map((location) => ({
          id: location.name,
          name: location?.value
        }))
    }
  );

  // data for travel modes
  const { data: travelModes } = useGetQuery(
    ['travel-modes'],
    `/tourPackages/travelModes`,
    {
      select: (data) =>
        data?.map((location) => ({
          id: location.name,
          name: location?.value
        }))
    }
  );

  // data for travel modes
  const { data: packageModes } = useGetQuery(
    ['package-modes'],
    `/tourPackages/packageModes`,
    {
      select: (data) =>
        data?.map((packageMode) => ({
          id: packageMode.name,
          name: packageMode?.displayName
        }))
    }
  );

  // data for audiences / 'Package For'
  const { data: audiences } = useGetQuery(
    ['package-for-audiences'],
    `/tourPackages/audience/active-all`,
    {
      select: (data) =>
        data?.map((audience) => ({
          id: audience.id,
          name: audience?.audienceName
        }))
    }
  );

  const { data: genders } = useGetQuery(
    ['tour-genders'],
    `/tourBookings/gender/list`,
    {
      select: (data) =>
        data?.map((gender) => ({
          id: gender.value,
          name: gender?.type
        }))
    }
  );

  // data for child policy dropdown
  const { data: refundPolicyDropdown } = useGetQuery(
    ['refund-policy'],
    '/refundPolicies/active-all',
    {
      select: (data) =>
        data?.map((policy) => ({
          id: policy?.id,
          name: policy?.policyTitle
        }))
    }
  );

  // data for child policy dropdown
  const { data: childPolicyDropdown } = useGetQuery(
    ['child-policies'],
    '/childPolicies/active-all',
    {
      select: (data) =>
        data?.map((policy) => ({
          label: policy?.policyTitle,
          value: policy?.id
        }))
    }
  );

  const { data: dataGeneralPolicy } = useGetQuery(
    ['general_policy'],
    `/generalPolicies`
  );

  useEffect(() => {
    if (dataGeneralPolicy?.defaultMarkup >= 0) {
      setNonInputPaymentValues((prev) => ({
        ...prev,
        defaultMarkup:
          dataGeneralPolicy?.defaultMarkup &&
          parseFloat(dataGeneralPolicy?.defaultMarkup?.toFixed(2))
      }));

      setValue(
        'defaultMarkupType',
        dataGeneralPolicy?.isDefaultMarkupInPercentage === true ||
          dataGeneralPolicy?.isDefaultMarkupInPercentage === null
          ? 2
          : 1
      );
    }
  }, [dataGeneralPolicy?.defaultMarkup]);

  /**
   * Number of travelers
   */
  const [showZeroTravelerError, setShowZeroTravelerError] = useState(false);
  // whenever an adult or child is added, noOfTravelers gets updated
  useEffect(() => {
    setNonInputVariables((prev) => ({
      ...prev,
      noOfTravelers:
        nonInputVariables?.noOfChilds +
        nonInputVariables?.noOfAdults +
        nonInputVariables?.noOfInfants
    }));
  }, [
    nonInputVariables?.noOfChilds,
    nonInputVariables?.noOfAdults,
    nonInputVariables?.noOfInfants
  ]);

  const refillHandlerForUpdateMode = () => {
    setPackageBookingForm(fetchedFormData, setValue);
  };

  useEffect(() => {
    function hideTravelerAddPanel() {
      setTravelerAddPanelOpenStatus(false);
    }

    document.addEventListener('click', hideTravelerAddPanel);

    return () => {
      document.removeEventListener('click', hideTravelerAddPanel);
    };
  }, []);

  const handleTravelerAdd = () => {
    if (travelerInformation?.length < nonInputVariables?.noOfTravelers) {
      if ('travellerInformation' in fetchedFormData) {
        const travelerToAdd =
          fetchedFormData?.travellerInformation?.[travelerInformation?.length];

        if (travelerToAdd) {
          const travelerProcessed = {
            name: travelerToAdd?.name,
            mobileNumber: travelerToAdd?.mobileNumber,
            emailAddress: travelerToAdd?.email,
            nidCardNumber: travelerToAdd?.identityInformation,
            age: travelerToAdd?.age,
            gender: travelerToAdd?.gender?.value
          };

          appendTraveler(travelerProcessed, { shouldFocus: false });
        } else {
          appendTraveler({}, { shouldFocus: false });
        }
      } else {
        appendTraveler({}, { shouldFocus: false });
      }
    }
  };

  /**
   * packageFor, tourName, tourDirection and packageMode will remain disabled (because they belong to their corresponding tour package)
   * for all cases except when generalInquiry is loaded, since it has no tour package associated with it.
   * Even for bookings created with generalInquiry have a custom package, so it also follows the same rule.
   */
  const shouldPackagePropertyFieldBeImmutable = () => {
    return (
      fetchedFormData?.inquiryType === 2 ||
      (fetchedFormData?.inquiryType === 1 && fetchedFormData?.bookingNumber)
    );
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="card">
        <AppCardHeader title="Booking Customer Info" />

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                <AppInput
                  isRequired
                  name="bookingName"
                  label="Booking Name"
                  placeholder="Name here"
                  register={register}
                  errors={errors}
                />
                <AppInput
                  isRequired
                  name="bookingEmail"
                  label="Booking Email"
                  placeholder="Email here"
                  register={register}
                  errors={errors}
                />
                <AppInput
                  isRequired
                  name="invoiceAddress"
                  label="Invoice Address"
                  placeholder="Invoice address here"
                  register={register}
                  errors={errors}
                />
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label className="col-lg-4 col-form-label">
                    Booking Date<span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <CustomDatePicker
                      isRequired
                      name="bookingDate"
                      label="Booking Date"
                      hideLabel
                      control={control}
                    />
                  </div>
                </div>

                <AppInput
                  isRequired
                  name="mobileNumber"
                  label="Mobile Number"
                  placeholder="Mobile number here"
                  register={register}
                  errors={errors}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <AppCardHeader title="Booking Information">
          <div className="text-nowrap d-flex align-items-center gap-3">
            <>
              <label
                className="col-form-label user-select-none"
                htmlFor="isHajjUmrah">
                Is Hajj/Umrah
              </label>
              <div className="form-check form-switch">
                <input
                  disabled={bookingId || inquiryId}
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  id="isHajjUmrah"
                  {...register('isHajjUmrah')}
                />
              </div>
            </>
          </div>
        </AppCardHeader>

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                {fetchedFormData?.packageCode ? (
                  <AppTourReadonlyInput
                    data={tourCode}
                    label="Tour Code"
                    isRequired
                    dimmed
                  />
                ) : (
                  <SearchableCreatableSelect
                    onChange={(e) => {
                      setSelectedPackage && setSelectedPackage(e);
                      if (!e) {
                        // when clear (x) button clicked
                        if (!inquiryId) {
                          resetTourPackageFormFields(resetField);
                        }
                        setValue('tourPackageId', null); // manually clear it
                      } else {
                        if (e?.__isNew__) {
                          // on custom select/create
                          Object.assign(e, {
                            packageId: null,
                            packageName: e?.value,
                            label: e?.value
                          });

                          // set the custom package in the dropdown
                          setValue('tourPackageId', e?.packageId);
                          setValue('tourCode', e?.value);

                          // clear the rest of the tour package related fields
                          if (!inquiryId) {
                            resetTourPackageFormFields(resetField);
                          }

                          // this adds custom package to the package dropdown
                          setCustomPackage(e);
                        } else {
                          // on regular select (non-custom)
                          setValue('tourPackageId', e?.packageId);
                          setPackageFetchId(e?.packageId);

                          // setting selected package in the parent (setup) component
                          // for payment component use
                          setSelectedPackage({
                            id: e?.packageId,
                            code: e?.value,
                            name: e?.packageName
                          });
                        }
                      }
                    }}
                    fieldName="tourCode"
                    label="Tour Code"
                    items={packageDropdown}
                    isRequired
                    control={control}
                  />
                )}

                {fetchedFormData?.locationId ? (
                  <AppTourReadonlyInput
                    data={inquiryLocation}
                    label="Tour Location"
                    isRequired
                    dimmed
                  />
                ) : (
                  <SearchableCreatableSelect
                    onChange={(e) => {
                      if (e?.__isNew__) {
                        setCustomLocation(e);
                      }
                      setValue('inquiryLocation', e?.label);
                    }}
                    fieldName="tourLocation"
                    label="Tour Location"
                    items={locations}
                    isRequired
                    control={control}
                  />
                )}

                <AppSelectControlled
                  items={travelModes}
                  name="travelMode"
                  label="Travel Mode"
                  placeholder="Select travel mode"
                  isRequired
                  control={control}
                />

                <AppSelectControlled
                  items={audiences}
                  name="packageFor"
                  label="Package For"
                  placeholder="Select audience"
                  isRequired
                  disabled={shouldPackagePropertyFieldBeImmutable()}
                  control={control}
                />
                {!nonInputVariables?.isPackageActivityBased ? (
                  <AppInput
                    name="noOfNights"
                    label="No. of Nights"
                    placeholder="Enter the number of nights"
                    onChange={(e) => {
                      if (!Number.isNaN(parseInt(e.target.value))) {
                        setValue('noOfDays', parseInt(e.target.value) + 1);
                        clearErrors(['noOfDays']);
                      } else {
                        resetField('noOfDays');
                      }
                    }}
                    isRequired
                    register={register}
                    errors={errors}
                  />
                ) : null}

                {nonInputVariables?.isPackageActivityBased ? (
                  <AppInput
                    name="activityDuration"
                    label="Activity Duration"
                    placeholder="Enter the activity duration"
                    isRequired
                    register={register}
                    errors={errors}
                  />
                ) : null}
              </div>
              <div className="col-lg-6">
                <AppInput
                  name="tourName"
                  label="Tour Name"
                  placeholder="Enter tour name"
                  isRequired
                  disabled={shouldPackagePropertyFieldBeImmutable()}
                  register={register}
                  errors={errors}
                />

                <AppSelectControlled
                  items={tourDirections}
                  name="tourDirection"
                  label="Tour Direction"
                  placeholder="Select tour direction"
                  isRequired
                  disabled={shouldPackagePropertyFieldBeImmutable()}
                  control={control}
                />

                <div className="form-group mb-3 row">
                  <label className="col-lg-4 col-form-label">
                    Journey Date<span className="text-danger">&nbsp;*</span>
                  </label>
                  <div className="col-lg-6">
                    <CustomDatePicker
                      isRequired
                      name="journeyDate"
                      label="Journey Date"
                      min={dateFormatter(new Date())}
                      hideLabel
                      control={control}
                    />
                  </div>
                </div>

                <AppSelectControlled
                  items={packageModes}
                  onChange={(e) => {
                    const packageMode = e.target.value;
                    setNonInputVariables((prev) => ({
                      ...prev,
                      isPackageActivityBased:
                        packageMode === 'ACTIVITY_BASED' ? true : false
                    }));
                  }}
                  name="packageMode"
                  label="Package Mode"
                  placeholder="Select package mode"
                  isRequired
                  disabled={shouldPackagePropertyFieldBeImmutable()}
                  control={control}
                />

                {!nonInputVariables?.isPackageActivityBased ? (
                  <AppInput
                    disabled
                    name="noOfDays"
                    label="No. of Days"
                    placeholder="Enter the number of days"
                    isRequired
                    register={register}
                    errors={errors}
                  />
                ) : null}
              </div>
              <div className="col-xl-12">
                <AppTextarea
                  name="tourDescription"
                  label="Tour Description"
                  placeholder="Enter tour description"
                  rows={5}
                  isRequired
                  twoColumns
                  control={control}
                />

                <AppInput
                  name="paymentInstruction"
                  label="Payment Instruction"
                  placeholder="Enter payment instruction"
                  twoColumns
                  register={register}
                  errors={errors}
                />

                <AppInput
                  name="remarks"
                  label="Remarks"
                  placeholder="Enter remarks"
                  twoColumns
                  register={register}
                  errors={errors}
                />

                <div className="form-group mb-3 row">
                  <label className="col-lg-2 col-form-label">
                    Number of Travelers
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="col-lg-9">
                    <div
                      className="form-control d-flex align-items-center user-select-none justify-content-between text-muted fs-6"
                      onClick={() => {
                        setTravelerAddPanelOpenStatus((prev) => !prev);
                      }}>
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
                    {errors && (
                      <p className="text-danger m-0">
                        {
                          errors?.['childAges']?.find(
                            (v) => v?.['age']?.message
                          )?.['age']?.message
                        }
                      </p>
                    )}

                    {nonInputVariables?.noOfTravelers < 0 ||
                      nonInputVariables?.noOfAdults < 0 ||
                      nonInputVariables?.noOfChilds < 0 ||
                      (nonInputVariables?.noOfInfants < 0 && (
                        <p className="text-danger m-0">
                          Incorrect Traveler Count
                        </p>
                      ))}

                    {travelerAddPanelOpenStatus && (
                      <div className="form-validation mt-4">
                        <div className="row fs-5">
                          <div className="col-xl-12 d-flex justify-content-between">
                            <label>Adult (Age above 12 years)</label>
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
                              <label>Child (Age 2 to 12 years)</label>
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
                                style={{ fontSize: '14px' }}>
                                Select age of child
                              </p>
                            )}
                            <div className="row gy-3 mb-3">
                              {childAges.map((child, index) => {
                                return (
                                  <div
                                    key={index}
                                    className="col-6 col-sm-6 col-md-4">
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
                              <label>Infant (Age below 2 years)</label>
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
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className="card overflow-hidden"
        style={{
          ...(travelerInfoPanelOpenStatus
            ? { height: 'auto' }
            : { height: '74px' })
        }}>
        <AppCardHeader title="Travelers Information">
          <div className="form-check form-switch">
            <input
              defaultChecked={travelerInfoPanelOpenStatus}
              className="form-check-input"
              type="checkbox"
              role="switch"
              onChange={() => setTravelerInfoPanelOpenStatus((prev) => !prev)}
            />
          </div>
        </AppCardHeader>

        {travelers?.map((traveler, index) => (
          <Fragment key={traveler.id}>
            {index !== 0 && <hr />}
            <div className="card-body">
              <div className="d-flex justify-content-end align-items-center pb-4">
                <button
                  type="button"
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => removeTraveler(index)}>
                  <i className="fa fa-trash"></i>
                </button>
              </div>

              <div className="form-validation">
                <div className="row">
                  <div className="col-xl-6">
                    <AppArrayInput
                      fieldName="travelerInformation"
                      indexNumber={index}
                      propertyName="name"
                      label="Name"
                      placeholder="Traveler name here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="travelerInformation"
                      indexNumber={index}
                      propertyName="mobileNumber"
                      label="Mobile Number"
                      placeholder="Traveler mobile number here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="travelerInformation"
                      indexNumber={index}
                      propertyName="emailAddress"
                      label="Email Address"
                      placeholder="Traveler email address here"
                      register={register}
                      errors={errors}
                    />
                  </div>
                  <div className="col-xl-6">
                    <AppArrayInput
                      fieldName="travelerInformation"
                      indexNumber={index}
                      propertyName="age"
                      label="Age"
                      placeholder="Traveler age here"
                      register={register}
                      errors={errors}
                    />
                    <AppArrayInput
                      fieldName="travelerInformation"
                      indexNumber={index}
                      propertyName="nidCardNumber"
                      label="NID Card Number"
                      placeholder="Traveler NID card number here"
                      register={register}
                      errors={errors}
                    />
                    <AppSelectControlled
                      name={`travelerInformation.${index}.gender`}
                      items={genders}
                      label="Gender"
                      placeholder="Select gender"
                      control={control}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Fragment>
        ))}

        <div className="row">
          <div className="col-lg-6 offset-lg-5 card-body ">
            <div className="col-lg-10 d-flex gap-3 justify-content-end">
              <button
                style={{ backgroundColor: '#362465' }}
                onClick={handleTravelerAdd}
                type="button"
                className="btn btn-primary">
                Add More
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <AppCardHeader title="Booking Policy" />

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-xl-6">
                <AppSelectControlled
                  items={refundPolicyDropdown}
                  name="refundPolicyId"
                  label="Refund Policy"
                  placeholder="Select Item"
                  control={control}
                />
              </div>
              <div className="col-xl-6">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-4 col-form-label"
                    htmlFor={'childPolicies'}>
                    Child Policy
                  </label>
                  <div className="col-lg-6">
                    <Controller
                      control={control}
                      name="childPolicies"
                      render={({ field, fieldState }) => (
                        <>
                          <Select
                            isMulti
                            inputId={field.name}
                            {...field}
                            value={field.value ? field.value : []}
                            options={childPolicyDropdown}
                            styles={reactSelectStyles}
                            components={{
                              IndicatorSeparator: () => null
                            }}
                            isClearable
                          />
                          {fieldState?.error && (
                            <p className="text-danger m-0">
                              {fieldState?.error?.message}
                            </p>
                          )}
                        </>
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="row">
              <div className="col-xl-12">
                <div className="form-group mb-3 row">
                  <label
                    className="col-lg-2 col-form-label"
                    htmlFor={'childPolicies'}>
                    Other Policy
                  </label>
                  <div className="col-lg-9">
                    <MyJoditEditor
                      value={otherPolicy ?? ''}
                      control={control}
                      name="otherPolicy"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <AppCardHeader title="Payment Details" />

        <div className="card-body">
          <div className="form-validation">
            <div className="row">
              <div className="col-md-12 col-lg-10 offset-lg-1 col-xl-9 offset-xl-2 d-flex flex-column align-items-end">
                <div className="col-12">
                  <TourSmallTextDisplay
                    name="perPersonCostPrice"
                    label="Package Cost Price (Per Person) :"
                    value={nonInputPaymentValues.perPersonCostPrice?.toFixed(2)}
                    currency="BDT"
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  <TourSmallInput
                    name="packageSalesPriceWeb"
                    label="Discounted Package Sales Price (Per Person in Web) :"
                    currency="BDT"
                    isRequired
                    isDisabled
                    register={register}
                    errors={errors}
                  />

                  <TourSmallInput
                    name="packageCostPrice"
                    label="Total Package Cost Price :"
                    currency="BDT"
                    isRequired
                    register={register}
                    errors={errors}
                  />

                  <div className="form-group row mb-2">
                    <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                      <label
                        htmlFor="defaultMarkup"
                        className="mb-0 d-flex align-items-center gap-3">
                        Default Markup :
                      </label>
                    </div>
                    <div className="col-4" style={{ fontSize: '1rem' }}>
                      <div className="d-flex align-items-center">
                        <input
                          type="text"
                          className="form-control"
                          value={nonInputPaymentValues.defaultMarkup?.toFixed(
                            2
                          )}
                          id="defaultMarkup"
                          {...register('defaultMarkup')}
                          readOnly={true}
                          style={{ textAlign: 'right' }}
                        />
                        {parseInt(defaultMarkupType) === 1 ? (
                          <strong className="text-end" style={{ width: '5ch' }}>
                            BDT
                          </strong>
                        ) : (
                          <strong className="text-end" style={{ width: '5ch' }}>
                            %
                          </strong>
                        )}
                      </div>
                    </div>
                  </div>

                  <TourSmallTextDisplay
                    name="packagePriceAfterDefaultMarkup"
                    label="Total Package Price After Default Markup :"
                    value={nonInputPaymentValues.packagePriceAfterDefaultMarkup?.toFixed(
                      2
                    )}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />

                  <div className="form-group row mb-2">
                    <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                      <label
                        htmlFor="currentMarkup"
                        className="mb-0 d-flex align-items-center gap-3">
                        Current Markup :
                        <Controller
                          control={control}
                          name="currentMarkupType"
                          render={({ field }) => {
                            return (
                              <div className="d-flex flex-column flex-md-row gap-2">
                                <div className="d-flex gap-2 align-items-center">
                                  <input
                                    type="radio"
                                    id="currentMarkupAmount"
                                    checked={parseInt(currentMarkupType) === 1}
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      trigger('currentMarkup');
                                    }}
                                    value={1}
                                  />
                                  <label
                                    className={`mb-0 ${
                                      parseInt(currentMarkupType) === 1
                                        ? 'fw-bold'
                                        : ''
                                    }`}
                                    style={
                                      parseInt(currentMarkupType) === 1
                                        ? { color: '#000' }
                                        : { color: '#555' }
                                    }
                                    role="button"
                                    htmlFor="currentMarkupAmount">
                                    Amount
                                  </label>
                                </div>

                                <div className="d-flex gap-2 align-items-center">
                                  <input
                                    type="radio"
                                    id="currentMarkupPercentage"
                                    checked={parseInt(currentMarkupType) === 2}
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      trigger('currentMarkup');
                                    }}
                                    value={2}
                                  />
                                  <label
                                    className={`mb-0 ${
                                      parseInt(currentMarkupType) === 2
                                        ? 'fw-bold'
                                        : ''
                                    }`}
                                    style={
                                      parseInt(currentMarkupType) === 2
                                        ? { color: '#000' }
                                        : { color: '#555' }
                                    }
                                    role="button"
                                    htmlFor="currentMarkupPercentage">
                                    Percentage
                                  </label>
                                </div>
                              </div>
                            );
                          }}
                        />
                      </label>
                    </div>
                    <div className="col-4" style={{ fontSize: '1rem' }}>
                      <div className="d-flex align-items-center">
                        <input
                          type="text"
                          className="form-control"
                          id="currentMarkup"
                          {...register('currentMarkup')}
                          style={{ textAlign: 'right' }}
                        />
                        {parseInt(currentMarkupType) === 1 ? (
                          <strong className="text-end" style={{ width: '5ch' }}>
                            BDT
                          </strong>
                        ) : (
                          <strong className="text-end" style={{ width: '5ch' }}>
                            %
                          </strong>
                        )}
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors?.['currentMarkup']?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <TourSmallInput
                    isDisabled
                    name="totalPackageSalesPrice"
                    label="Total Package Sales Price :"
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />

                  <div className="form-group row mb-2">
                    <div className="col-8 col-form-label d-flex gap-2 align-items-center justify-content-end">
                      <label
                        htmlFor="discount"
                        className="mb-0 d-flex align-items-center gap-3">
                        Discount :
                        <Controller
                          control={control}
                          name="discountType"
                          render={({ field }) => {
                            return (
                              <div className="d-flex flex-column flex-md-row gap-2">
                                <div className="d-flex gap-2 align-items-center">
                                  <input
                                    type="radio"
                                    id="amount"
                                    checked={parseInt(discountType) === 1}
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      trigger('discount');
                                    }}
                                    value={1}
                                  />
                                  <label
                                    className={`mb-0 ${
                                      parseInt(discountType) === 1
                                        ? 'fw-bold'
                                        : ''
                                    }`}
                                    style={
                                      parseInt(discountType) === 1
                                        ? { color: '#000' }
                                        : { color: '#555' }
                                    }
                                    role="button"
                                    htmlFor="amount">
                                    Amount
                                  </label>
                                </div>

                                <div className="d-flex gap-2 align-items-center">
                                  <input
                                    type="radio"
                                    id="percentage"
                                    checked={parseInt(discountType) === 2}
                                    {...field}
                                    onChange={(e) => {
                                      field.onChange(e);
                                      trigger('discount');
                                    }}
                                    value={2}
                                  />
                                  <label
                                    className={`mb-0 ${
                                      parseInt(discountType) === 2
                                        ? 'fw-bold'
                                        : ''
                                    }`}
                                    style={
                                      parseInt(discountType) === 2
                                        ? { color: '#000' }
                                        : { color: '#555' }
                                    }
                                    role="button"
                                    htmlFor="percentage">
                                    Percentage
                                  </label>
                                </div>
                              </div>
                            );
                          }}
                        />
                      </label>
                    </div>
                    <div className="col-4" style={{ fontSize: '1rem' }}>
                      <div className="d-flex align-items-center">
                        <input
                          type="text"
                          className="form-control"
                          id="discount"
                          {...register('discount')}
                          style={{ textAlign: 'right' }}
                        />
                        {parseInt(discountType) === 1 ? (
                          <strong className="text-end" style={{ width: '5ch' }}>
                            BDT
                          </strong>
                        ) : (
                          <strong className="text-end" style={{ width: '5ch' }}>
                            %
                          </strong>
                        )}
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors?.['discount']?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <TourSmallTextDisplay
                    label="Total Package Sales Price after discount :"
                    name="totalPackageSalesPriceAfterDiscount"
                    value={numberFormat(
                      Number(
                        nonInputPaymentValues.totalPackageSalesPriceAfterDiscount
                      )
                    )}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />
                </div>

                <hr className="w-100" />

                <div className="col-12">
                  <TourSmallTextDisplay
                    name="totalPaid"
                    label="Total Paid :"
                    value={numberFormat(nonInputPaymentValues.totalPaid, {
                      method: 'round'
                    })}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />

                  <TourSmallTextDisplay
                    name="totalDue"
                    label="Total Due :"
                    value={numberFormat(nonInputPaymentValues.totalDue, {
                      method: 'round'
                    })}
                    currency="BDT"
                    register={register}
                    errors={errors}
                  />
                </div>

                <div className="col-12 mt-3">
                  <div className="form-group mb-3 row gap-2">
                    <div className="d-flex justify-content-end gap-1">
                      {/* Test Button */}
                      {/* <button
                        className="btn btn-danger"
                        onClick={() => {
                          console.log(errors);
                        }}>
                        Errors
                      </button> */}
                      {/* Test Button */}
                      <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ backgroundColor: '#362465' }}
                        onClick={() => setShowZeroTravelerError(true)}
                        disabled={tourPostLoading || tourPutLoading}>
                        {bookingId
                          ? tourPutLoading
                            ? 'Updating...'
                            : 'Update'
                          : tourPostLoading
                            ? 'Saving...'
                            : 'Save'}
                      </button>

                      {bookingId ? (
                        <>
                          <button
                            type="button"
                            onClick={refillHandlerForUpdateMode}
                            className="btn btn-info">
                            Reset
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(PACKAGE_BOOKING)}
                            className="btn btn-danger">
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => navigate(PACKAGE_BOOKING)}
                          className="btn btn-danger">
                          Reset
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

