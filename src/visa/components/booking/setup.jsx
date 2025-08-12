import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Tab, Tabs } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomAdvanceSelect,
  CustomAmountInput,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import CustomDatePicker from '../../../shared/hook-form-components/CustomDatePicker';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';
import { useDebounce } from '../../../shared/hooks/useDebounce';
import VisaBookingPaymentTabBody from './payment-tab-body';
import { visaBookingSchema } from './schema';
import TravelerInformation from './traveler-information';
import CustomReadonlyValue from '../../../shared/components/CustomReadonlyValue';

const VisaBookingSetup = () => {
  const { state } = useLocation();
  const [bookingId, setBookingId] = useState(state?.bookingId);
  const [inquiryNum, setInquiryNum] = useState(null);
  const [claimData, setClaimData] = useState({
    amount: '',
    error: '',
    id: null,
    updateMode: false
  });
  const [defaultState, setDefaultState] = useState({
    noOfTravellers: 1,
    totalChargePerPersonInWeb: undefined,
    totalSupplierCost: undefined,
    totalVisaFeeBooking: undefined,
    totalServiceChargeBooking: undefined,
    convinienceFeeBooking: undefined,
    courierFeeBooking: undefined,
    otherFeeBooking: undefined,
    totalPaid: 0,
    totalDue: undefined,
    visaBookingTravellerInfo: [
      {
        travellerName: '',
        passportNumber: '',
        nationality: '',
        dateOfBirth: null,
        passportExpiryDate: null
      }
    ]
  });

  const [activeTab, setActiveTab] = useState('booking');
  const [selectedBookingDropdowns, setSelectedBookingDropdowns] = useState({
    visaMode: '',
    visaType: '',
    visaEntryType: ''
  });

  const [inquirySearch, setInquirySearch] = useState('');
  // const [inquiryDebounceSearch, setInquiryDebounceSearch] = useState();
  const debouncedInquirySearchTerm = useDebounce(inquirySearch, 500);

  const { data: inquiryData } = useGetQuery(
    ['inquiry-number', debouncedInquirySearchTerm],
    `/visaBooking/inquiryNumber/dropDown`,
    {},
    {
      searchText: debouncedInquirySearchTerm
    }
  );
  const { refetch: inquiryNumDataRefetch } = useGetQuery(
    ['inquiry-number', inquiryNum],
    '/visaBooking/inquiryNumber/dropDown',
    {
      enabled: !!inquiryNum,
      onSuccess: (res) => {
        if (res?.code != 'VISA_BOOKING_NOT_FOUND') {
          handleSetDataByInquiryNumber(res?.[0], (data) =>
            setValue('inquiryNumber', data)
          );
        }
      }
    },
    { searchText: inquiryNum }
  );

  // const formatSuppliers = (res, filterActive = false) => {
  //   return res
  //     ?.filter((item) => (filterActive ? item.isActive : true))
  //     ?.map((item) => ({ label: item?.displayName, value: item?.id }));
  // };

  const { data: suppliers } = useGetQuery(
    ['suppliers', bookingId],
    '/visaBooking/supplier/dropDown',
    {
      select: (res) =>
        res?.map((item) => ({
          label: item?.displayName,
          value: item?.id,
          isDisabled: !item?.isActive // Add `isDisabled` flag based on `isActive`
        }))
    }
  );
  const { data: deliveryModes } = useGetQuery(
    ['delivery-mode'],
    '/visaBooking/passportDeliveryMode/dropDown',
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.displayName, value: item?.id }))
    }
  );
  const { data: nationalities } = useGetQuery(
    ['nationality'],
    '/visaBooking/nationality',
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.displayName, value: item?.name }))
    }
  );
  const { data: bookingDetails, refetch: visaBookingRefetch } = useGetQuery(
    ['booking-details', bookingId],
    `/visaBooking/${bookingId}`,
    {
      enabled: !!bookingId
    }
  );
  const {
    data: payments,
    isLoading: isPaymentsLoading,
    refetch: refetchPayments
  } = useGetQuery(
    ['payment-claim', bookingId],
    `/visaClaimGeneration?bookingId=${bookingId}`,
    {
      enabled: !!bookingId,
      onSuccess: (res) => {
        if (!res?.claimGenerationBookingResponse?.id) {
          setActiveTab('booking');
        }
      }
    }
  );

  const { mutate: claimPayment } = usePostMutation('/visaClaimGeneration', {
    onSuccess: () => {
      setClaimData({ amount: '', error: '', id: null });
      refetchPayments();
      visaBookingRefetch();
    }
  });

  const { mutate: updateClaimPayment } = usePutMutation(
    `/visaClaimGeneration/${claimData.id}`,
    {
      onSuccess: () => {
        setClaimData({ amount: '', error: '', id: null });
        refetchPayments();
      }
    }
  );

  const { mutate: submitVisaBooking } = usePostMutation('/visaBooking', {
    onSuccess: (data) => {
      reset();
      setBookingId(data?.data?.data);
      inquiryNumDataRefetch();
    }
  });

  const { mutate: updateVisaBooking } = usePutMutation(
    `/visaBooking/${bookingId}`
  );

  const {
    handleSubmit: handleSetupSubmit,
    setValue,
    control,
    reset,
    trigger,
    setError,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(visaBookingSchema),
    defaultValues: defaultState
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'visaBookingTravellerInfo'
  });

  const [
    inquiryNumberWatch,
    passportDeliveryMode,
    noOfTravellers,
    totalSupplierCost,
    totalVisaFeeBooking,
    totalServiceChargeBooking,
    convinienceFeeBooking,
    courierFeeBooking,
    otherFeeBooking,
    discountInAmount
  ] = useWatch({
    control,
    name: [
      'inquiryNumber',
      'passportDeliveryMode',
      'noOfTravellers',
      'totalSupplierCost',
      'totalVisaFeeBooking',
      'totalServiceChargeBooking',
      'convinienceFeeBooking',
      'courierFeeBooking',
      'otherFeeBooking',
      'discountInAmount'
    ]
  });

  const isDeliveryModeCourier = useMemo(() => {
    if (
      deliveryModes?.find((item) => item?.value == passportDeliveryMode)
        ?.label == 'Courier'
    ) {
      return true;
    } else {
      setValue('courierFeeBooking', 0);
      return false;
    }
  }, [passportDeliveryMode, deliveryModes]);

  const handleInquiryNumberChange = (data, action) => {
    if (action?.action === 'clear') {
      setValue('inquiryNumber', '');
      setValue('dateOfInquiry', '');
      setValue('countryName', '');
      setValue('preferredJourneyDate', '');
      setValue('contactName', '');
      setValue('phoneNumber', '');
      setValue('email', '');
      setValue('noOfTravellers', '');
      setValue('visaEntryType', '');
      setValue('visaServiceName', '');
      setValue('visaEntryTypeName', '');
      setValue('totalChargePerPersonInWeb', '');
      setValue('totalVisaFeeBooking', '');
      setValue('totalServiceChargeBooking', '');
    }
    if (!data) return;

    handleSetDataByInquiryNumber(data, (data) =>
      setValue('inquiryNumber', data)
    );
  };

  const handlePassportDeliveryMode = (event, handler) => {
    setValue('courierAddress', '');
    handler(event);
  };

  const handleClaimPayment = () => {
    if (claimData.error) return;

    if (claimData.amount === '') {
      toast.error('Please input claim amount');
      return;
    }

    if (Number(claimData.amount) <= 0) {
      toast.error('Claim amount must be a positive number');
      return;
    }

    if (!claimData.id) {
      const payload = {
        visaBookingId: bookingId,
        inquiryNumber: inquiryNumberWatch?.inquiryNumber,
        claimDate: new Date().toISOString(),
        claimAmount: Number(claimData.amount)
      };
      claimPayment(payload);
    } else {
      const payload = {
        visaBookingId: bookingId,
        claimDate: new Date().toISOString(),
        inquiryNumber: inquiryNum,
        claimAmount: Number(claimData.amount)
      };
      updateClaimPayment(payload);
    }
  };

  const handleSearchInquiry = (newValue, action) => {
    if (action?.action == 'input-change') {
      setInquirySearch(newValue);
    }
  };

  const handleInquiryBlur = () => {
    setInquirySearch('');
  };

  const handleSetDataByInquiryNumber = (data, handler) => {
    setSelectedBookingDropdowns({
      visaEntryType: data?.visaEntryTypeName,
      visaMode: data?.visaModeName,
      visaType: data?.visaTypeName
    });

    setBookingId(data?.visaBookingId);

    // depend on inquiry number
    setValue('dateOfInquiry', data?.dateOfInquiry);
    setValue('countryName', data?.countryName);
    setValue('visaEntryTypeName', data?.visaEntryTypeName);
    setValue('visaServiceName', data?.visaServiceName);

    if (bookingId && data?.visaBookingId == bookingId) {
      handler(data);
      return;
    }
    setValue('preferredJourneyDate', data?.preferredJourneyDate);
    setValue('contactName', data?.contactName);
    setValue('phoneNumber', data?.phoneNumber);
    setValue('email', data?.email);
    setValue('noOfTravellers', data?.noOfTravellers);
    setValue('visaEntryType', data?.visaEntryTypeId);
    setValue('totalChargePerPersonInWeb', data?.totalChargePerPersonInWeb);
    setValue(
      'totalVisaFeeBooking',
      data?.visaFeePerPerson * data?.noOfTravellers
    );
    setValue(
      'totalServiceChargeBooking',
      data?.serviceChargePerPerson * data?.noOfTravellers
    );
    handler(data);
  };

  const calculate = () => {
    const visaFee =
      typeof totalVisaFeeBooking === 'number'
        ? totalVisaFeeBooking
        : parseFloat(totalVisaFeeBooking) || 0;
    const serviceCharge =
      typeof totalServiceChargeBooking === 'number'
        ? totalServiceChargeBooking
        : parseFloat(totalServiceChargeBooking) || 0;
    const convenience = parseFloat(convinienceFeeBooking) || 0;
    const courier = parseFloat(courierFeeBooking) || 0;
    const other = parseFloat(otherFeeBooking) || 0;
    const discount = parseFloat(discountInAmount) || 0;

    const supplier = parseFloat(totalSupplierCost) || 0;

    const total = visaFee + serviceCharge + convenience + courier + other;
    let netAmount = total;

    setValue('totalSellingPriceWithoutDiscBooking', total);
    if (discount) {
      netAmount = total - discount;
      setValue('netServiceAmountAfterDiscBooking', netAmount);
      setValue('totalDue', netAmount - (defaultState.totalPaid ?? 0));
    } else {
      setValue('netServiceAmountAfterDiscBooking', netAmount);
      setValue('totalDue', netAmount - (defaultState.totalPaid ?? 0));
    }
    setValue('grossMargin', netAmount - supplier);
    trigger('grossMargin');
  };

  useEffect(() => {
    calculate();
  }, [
    totalVisaFeeBooking,
    totalServiceChargeBooking,
    convinienceFeeBooking,
    courierFeeBooking,
    otherFeeBooking,
    discountInAmount,
    totalSupplierCost,
    defaultState?.totalPaid
  ]);

  const handleSetupSave = (data) => {
    if (!inquiryNumberWatch?.editable) return;

    const selectedSupplier = suppliers?.find(
      (supplier) => supplier.value === data?.supplierId
    );
    if (selectedSupplier?.isDisabled) {
      // Use setError to display the error for the 'supplierId' field
      setError(
        'supplierId',
        {
          type: 'manual',
          message:
            'The selected supplier is inactive. Please choose a active supplier.'
        },
        {
          shouldFocus: true
        }
      );
      return;
    }

    const payload = {
      inquiryNumber: data.inquiryNumber?.inquiryNumber,
      visaInquiryId: data?.inquiryNumber?.id,
      dateOfInquiry: data?.dateOfInquiry
        ? new Date(data?.dateOfInquiry).toISOString()
        : null,
      // processingTime: 'string',
      visaFeePerPerson: inquiryNumberWatch?.visaFeePerPerson,
      serviceChargePerPerson: inquiryNumberWatch?.serviceChargePerPerson,
      totalChargePerPersonInWeb: data?.totalChargePerPersonInWeb,
      contactName: data?.contactName,
      phoneNumber: data?.phoneNumber,
      email: data?.email,
      noOfTravellers: data?.noOfTravellers,
      preferredJourneyDate: data?.preferredJourneyDate
        ? new Date(data?.preferredJourneyDate).toISOString()
        : null,
      visaServiceShortDescription: data?.visaServiceShortDescription,
      termsAndCondition: data?.termsAndCondition,
      remarks: data?.remarks,
      passportDeliveryMode: data?.passportDeliveryMode,
      courierAddress: data?.courierAddress,

      totalSupplierCost: data?.totalSupplierCost ?? null,
      totalVisaFeeBooking: data?.totalVisaFeeBooking ?? null,
      totalServiceChargeBooking: data?.totalServiceChargeBooking ?? null,
      convinienceFeeBooking: data?.convinienceFeeBooking ?? null,
      courierFeeBooking: data?.courierFeeBooking ?? null,
      otherFeeBooking: data?.otherFeeBooking ?? null,
      totalSellingPriceWithoutDiscBooking:
        data?.totalSellingPriceWithoutDiscBooking ?? null,
      discountInAmount: data?.discountInAmount ?? null,
      netServiceAmountAfterDiscBooking:
        data?.netServiceAmountAfterDiscBooking ?? null,
      grossMargin: data?.grossMargin ?? null,
      totalPaid: data?.totalPaid ?? 0,
      totalDue: data?.totalDue ?? null,

      visaBookingStatus: data?.visaBookingStatus,
      remarksForStatus: data?.remarksForStatus,
      cancellationDate: data?.cancellationDate,
      visaServiceName: data?.visaServiceName,
      // countryWiseVisaServiceId: data?.countryWiseVisaServiceId,
      visaEntryTypeId: inquiryNumberWatch?.visaEntryTypeId,
      supplierId: data?.supplierId,
      visaBookingTravellerInfo: data?.visaBookingTravellerInfo?.map((item) => ({
        dateOfBirth: item?.dateOfBirth
          ? new Date(item?.dateOfBirth).toISOString()
          : null,
        nationality: item?.nationality,
        travellerName: item?.travellerName,
        passportNumber: item?.passportNumber,
        passportExpiryDate: item?.passportExpiryDate
          ? new Date(item?.passportExpiryDate).toISOString()
          : null
      }))
    };

    if (bookingId) {
      activeTab == 'booking' && updateVisaBooking(payload);
    } else {
      submitVisaBooking(payload);
    }
  };

  useEffect(() => {
    if (!bookingDetails) return;

    const {
      id,
      inquiryNumber,
      bookingDate,
      visaFeePerPerson,
      serviceChargePerPerson,

      visaBookingStatus,
      remarksForStatus,
      cancellationDate,
      visaServiceName,
      visaInquiryId,
      ...rest
    } = bookingDetails;

    setDefaultState(bookingDetails);
    for (const key in rest) {
      if (Object.hasOwnProperty.call(rest, key)) {
        setValue(key, rest[key]);
      }
    }

    setInquiryNum(bookingDetails?.inquiryNumber);
  }, [bookingDetails]);

  useEffect(() => {
    if (state?.inquiryNumber) {
      setInquiryNum(state?.inquiryNumber);
    }
  }, [state]);

  return (
    <Fragment>
      <PageTitle activeMenu="Visa Service Booking" motherMenu="Visa Service" />
      <div className="d-flex justify-content-end align-items-center">
        <CreateOrBackToList
          path={bookingId ? '/visa-booking-list' : '/visa-inquiry-list'}
          type={'list'}
        />
      </div>

      <form
        className="form-validate"
        onSubmit={handleSetupSubmit(handleSetupSave)}>
        <section>
          <div className="card">
            <AppCardHeader title="Search Info" />

            <div className="card-body">
              <div className="row justify-content-lg-between">
                <div className="col-lg-6">
                  <CustomAdvanceSelect
                    control={control}
                    name="inquiryNumber"
                    label="Request ID"
                    placeholder="Select request ID"
                    options={inquiryData}
                    onSearch={handleSearchInquiry}
                    onBlur={handleInquiryBlur}
                    getOptionLabel={(option) => option?.inquiryNumber}
                    getOptionValue={(option) => option?.inquiryNumber}
                    onChange={handleInquiryNumberChange}
                    isClearable
                    isRequired
                  />
                </div>
                <div className="col-lg-6">
                  <CustomDatePicker
                    control={control}
                    name="dateOfInquiry"
                    label="Request Date"
                    isRequired
                    readOnly
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {inquiryNumberWatch ? (
          <div>
            <section>
              <Tabs
                onSelect={(key) => {
                  setActiveTab(key);
                }}
                defaultActiveKey="booking"
                className="custom-tab border-0 ps-2">
                <Tab title="Booking" eventKey="booking">
                  <section>
                    <div className="card">
                      <AppCardHeader title="Visa Service Booking Info" />

                      <div className="card-body">
                        <div className="row justify-content-lg-between gy-3">
                          <div className="col-lg-6">
                            <CustomInput
                              control={control}
                              name="countryName"
                              label="Country"
                              placeholder="Select request ID"
                              conditions={{ disabled: true, readOnly: true }}
                              isRequired
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomDatePicker
                              control={control}
                              name="preferredJourneyDate"
                              label="Preferred Date of Journey"
                              min={new Date()}
                              isRequired
                              dateOnly
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomInput
                              control={control}
                              name="visaServiceName"
                              label="Visa Service Name"
                              conditions={{ disabled: true, readOnly: true }}
                              isRequired
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomReadonlyValue
                              label="Entry Type"
                              value={selectedBookingDropdowns?.visaEntryType}
                            />
                            {/* <CustomInput
                              control={control}
                              name="visaEntryTypeName"
                              label="Entry Type"
                              conditions={{ disabled: true, readOnly: true }}
                              isRequired
                            /> */}
                          </div>
                          <div className="col-lg-6">
                            <CustomReadonlyValue
                              label="Visa Mode"
                              value={selectedBookingDropdowns?.visaMode}
                            />
                            {/* <CustomSelect
                              control={control}
                              name="visaModeId"
                              label="Visa Mode"
                              placeholder="Select visa mode"
                              options={selectedBookingDropdowns.visaMode}
                              isRequired
                              conditions={{ disabled: true, readOnly: true }}
                            /> */}
                          </div>
                          <div className="col-lg-6">
                            <CustomReadonlyValue
                              label="Visa Type"
                              value={selectedBookingDropdowns?.visaType}
                            />
                            {/* <CustomSelect
                              control={control}
                              name="visaTypeId"
                              label="Visa Type"
                              placeholder="Select visa type"
                              options={selectedBookingDropdowns.visaType}
                              isRequired
                              conditions={{ disabled: true, readOnly: true }}
                            /> */}
                          </div>
                          <div className="col-lg-6">
                            <CustomSelect
                              control={control}
                              name="supplierId"
                              label="Supplier Name"
                              placeholder="Select Supplier Name"
                              options={suppliers}
                              // conditions={
                              //   bookingId && { disabled: true, readOnly: true }
                              // }
                              isRequired
                              isOptionDisabled={(option) => option.isDisabled}
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomInput
                              control={control}
                              name="noOfTravellers"
                              label="Number of travelers"
                              placeholder="Number of travelers"
                              isRequired
                              conditions={{ disabled: true, readOnly: true }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="card">
                      <AppCardHeader title="Booking Customer Info" />

                      <div className="card-body">
                        <div className="row justify-content-lg-between gy-3">
                          <div className="col-lg-6">
                            <CustomInput
                              control={control}
                              name="contactName"
                              label="Customer Name"
                              placeholder="Select request ID"
                              conditions={{ disabled: true, readOnly: true }}
                              isRequired
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomInput
                              control={control}
                              name="phoneNumber"
                              label="Phone Number"
                              placeholder="Select request ID"
                              conditions={{ disabled: true, readOnly: true }}
                              isRequired
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomInput
                              control={control}
                              name="email"
                              label="Customer Email Address"
                              placeholder="Select request ID"
                              conditions={{ disabled: true, readOnly: true }}
                              isRequired
                            />
                          </div>
                          <div className="col-lg-6">
                            <CustomSelect
                              control={control}
                              name="passportDeliveryMode"
                              label="Passport Delivery Mode"
                              placeholder="Select Passport Delivery Mode"
                              options={deliveryModes}
                              handleChange={handlePassportDeliveryMode}
                              isRequired
                            />
                          </div>
                          {isDeliveryModeCourier && (
                            <div className="col-lg-12">
                              <CustomInput
                                control={control}
                                name="courierAddress"
                                label="Courier address"
                                placeholder="Write courier address here"
                                isMultiline
                                conditions={{ rows: 2 }}
                                position="2"
                                isRequired
                              />
                            </div>
                          )}
                          <div className="col-lg-12">
                            <CustomInput
                              control={control}
                              name="visaServiceShortDescription"
                              label="Visa Service Short Description"
                              placeholder="Write visa service short description here"
                              isMultiline
                              conditions={{ rows: 2 }}
                              isRequired
                              position="2"
                            />
                          </div>

                          <div className="col-lg-12 row my-3">
                            <div className="col-lg-2">
                              <FormLabel title="Terms and Conditions" />
                            </div>
                            <div className="col-lg-10">
                              <MyJoditEditor
                                control={control}
                                name="termsAndCondition"
                              />
                            </div>
                          </div>
                          <div className="col-lg-12">
                            <CustomInput
                              control={control}
                              name="remarks"
                              label="Remarks"
                              placeholder="Write remarks here"
                              position="2"
                              isMultiline
                              conditions={{ rows: 2 }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="card">
                      <AppCardHeader title="Payment Details" />

                      <div className="card-body">
                        <div
                          className="d-flex flex-column justify-content-end align-items-end gap-2 w-lg-50"
                          style={{ marginLeft: 'auto' }}>
                          <CustomAmountInput
                            control={control}
                            name="totalChargePerPersonInWeb"
                            label="Per Person Price In Web  :"
                            conditions={{ disabled: true, readOnly: true }}
                            isRequired
                            isFormattedValue
                          />
                          <CustomAmountInput
                            control={control}
                            name="totalSupplierCost"
                            defaultValue={defaultState?.totalSupplierCost}
                            label="Total Supplier Cost  :"
                            placeholder="__"
                            isRequired
                          />
                          <CustomAmountInput
                            control={control}
                            name="totalVisaFeeBooking"
                            defaultValue={defaultState.totalVisaFeeBooking}
                            placeholder="__"
                            label="Visa Fee  :"
                            isRequired
                          />
                          <CustomAmountInput
                            control={control}
                            name="totalServiceChargeBooking"
                            label="Service Charge  :"
                            placeholder="__"
                            isRequired
                          />
                          <CustomAmountInput
                            control={control}
                            name="convinienceFeeBooking"
                            placeholder="__"
                            label="Convenience Fee  :"
                            conditions={{ step: 'any' }}
                          />
                          {isDeliveryModeCourier && (
                            <CustomAmountInput
                              control={control}
                              name="courierFeeBooking"
                              placeholder="__"
                              label="Courier Fee  :"
                            />
                          )}
                          <CustomAmountInput
                            control={control}
                            name="otherFeeBooking"
                            placeholder="__"
                            label="Other Fee  :"
                            conditions={{ step: 'any' }}
                          />
                          <CustomAmountInput
                            control={control}
                            name="totalSellingPriceWithoutDiscBooking"
                            label="Total Selling Price :"
                            isRequired
                            conditions={{
                              disabled: true,
                              readOnly: true,
                              formattedValueOptions: { method: 'NA' }
                            }}
                            isFormattedValue
                          />
                          <CustomAmountInput
                            control={control}
                            name="discountInAmount"
                            placeholder="__"
                            label="Discount in Amount  :"
                            conditions={{ step: 'any' }}
                          />
                          <CustomAmountInput
                            control={control}
                            name="netServiceAmountAfterDiscBooking"
                            label="Net Service Amount :"
                            isRequired
                            conditions={{
                              disabled: true,
                              readOnly: true,
                              formattedValueOptions: { method: 'NA' }
                            }}
                            isFormattedValue
                          />
                          <hr />
                          <CustomAmountInput
                            control={control}
                            name="totalPaid"
                            label="Total Paid Amount   :"
                            isRequired
                            conditions={{
                              disabled: true,
                              readOnly: true,
                              formattedValueOptions: { method: 'NA' }
                            }}
                            isFormattedValue
                          />
                          <CustomAmountInput
                            control={control}
                            name="totalDue"
                            label="Total Due Amount   :"
                            isRequired
                            conditions={{
                              disabled: true,
                              readOnly: true,
                              formattedValueOptions: { method: 'NA' }
                            }}
                            isFormattedValue
                          />
                          <CustomAmountInput
                            control={control}
                            name="grossMargin"
                            placeholder="__"
                            label="Gross Margin   :"
                            isRequired
                            conditions={{
                              disabled: true,
                              readOnly: true,
                              formattedValueOptions: { method: 'NA' }
                            }}
                            isFormattedValue
                          />
                        </div>
                      </div>
                    </div>
                    <div className="card">
                      <AppCardHeader title="Travelers Information" />

                      <div className="card-body">
                        {fields?.length > 0 &&
                          fields.map((item, index) => (
                            <TravelerInformation
                              key={item.id}
                              id={item.id}
                              control={control}
                              index={index}
                              name="visaBookingTravellerInfo"
                              nationalities={nationalities}
                              remove={remove}
                              totalItems={fields?.length}
                            />
                          ))}

                        {parseInt(noOfTravellers) > fields?.length && (
                          <div className="d-flex justify-content-end my-3">
                            <button
                              className="btn btn-primary"
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                append({}, { shouldFocus: false });
                              }}>
                              Add Traveler
                            </button>
                          </div>
                        )}
                        {errors && (
                          <p className="text-danger m-0">
                            {errors?.visaBookingTravellerInfo?.root?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                </Tab>

                <Tab
                  title="Payment Request & History"
                  eventKey="payment"
                  disabled={!payments?.claimGenerationBookingResponse?.id}
                  mountOnEnter>
                  <VisaBookingPaymentTabBody
                    paymentData={payments}
                    isPaymentsLoading={isPaymentsLoading}
                    country={inquiryNumberWatch?.countryName}
                    claimData={claimData}
                    setClaimData={setClaimData}
                    claimPayment={handleClaimPayment}
                  />
                </Tab>
              </Tabs>
            </section>

            {activeTab !== 'payment' && (
              <section className="d-flex justify-content-end align-items-center">
                <CustomSubmit
                  isSubmitOnly
                  isUpdateMood={bookingId}
                  disableButton={!inquiryNumberWatch?.editable}
                  submitClassName="px-5"
                />
              </section>
            )}
          </div>
        ) : (
          <div>
            <div className="card alert alert-warning" role="alert">
              <p className="m-0">
                Provide <strong>Request ID</strong> to create new booking or
                update existing one
              </p>
            </div>
          </div>
        )}
      </form>
    </Fragment>
  );
};

export default VisaBookingSetup;

