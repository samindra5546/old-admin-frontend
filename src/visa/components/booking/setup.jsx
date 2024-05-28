import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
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
import { useDebounce } from '../../../shared/hooks/useDebounce';
import VisaBookingPaymentTabBody from './payment-tab-body';
import { visaBookingSchema } from './schema';
import TravelerInformation from './traveler-information';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';
import FormLabel from '../../../shared/components/FormLabel';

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
    totalChargePerPersonInWeb: 0,
    totalSupplierCost: 0,
    totalVisaFeeBooking: 0,
    totalServiceChargeBooking: 0,
    convinienceFeeBooking: 0,
    courierFeeBooking: 0,
    otherFeeBooking: 0,
    totalPaid: 0,
    totalDue: 0,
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
    visaMode: [],
    visaType: [],
    visaEntryType: []
  });

  const [inquirySearch, setInquirySearch] = useState('');
  // const [inquiryDebounceSearch, setInquiryDebounceSearch] = useState();
  const debouncedInquirySearchTerm = useDebounce(inquirySearch, 500);

  const { data: inquiryData, isLoading: isInquiryDataLoading } = useGetQuery(
    ['inquiry-number', debouncedInquirySearchTerm],
    `/visaBooking/inquiryNumber/dropDown`,
    {},
    {
      searchText: debouncedInquirySearchTerm
    }
  );
  const {
    data: selectedInquiry,
    isLoading: isSelectedInquiry,
    refetch: inquiryNumDataRefetch
  } = useGetQuery(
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

  const { data: suppliers, isLoading: isSuppliersLoading } = useGetQuery(
    ['suppliers'],
    '/visaBooking/supplier/dropDown',
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.displayName, value: item?.id }))
    }
  );
  const { data: deliveryModes, isLoading: isDeliveryModesLoading } =
    useGetQuery(
      ['delivery-mode'],
      '/visaBooking/passportDeliveryMode/dropDown',
      {
        select: (res) =>
          res?.map((item) => ({ label: item?.displayName, value: item?.id }))
      }
    );
  const { data: nationalities, isLoading: isNationalitiesLoading } =
    useGetQuery(['nationality'], '/visaBooking/nationality', {
      select: (res) =>
        res?.map((item) => ({ label: item?.displayName, value: item?.name }))
    });
  const {
    data: bookingDetails,
    isLoading: isBookingDetailsLoading,
    refetch
  } = useGetQuery(['booking-details', bookingId], `/visaBooking/${bookingId}`, {
    enabled: !!bookingId
  });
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
    getValues,
    reset,
    trigger,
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
    inquiryNumber,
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
      setValue('inquiryNumber', undefined);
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
      setValue('visaModeId', '');
      setValue('visaTypeId', '');
      setValue('totalChargePerPersonInWeb', '');
      setValue('totalVisaFeeBooking', '');
      setValue('totalServiceChargeBooking', '');
    }
    if (!data) return;
    reset();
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
        inquiryNumber: inquiryNumber?.inquiryNumber,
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
      visaEntryType: [
        { value: data?.visaEntryTypeId, label: data?.visaEntryTypeName }
      ],
      visaMode: [{ value: data?.visaModeId, label: data?.visaModeName }],
      visaType: [{ value: data?.visaTypeId, label: data?.visaTypeName }]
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
    setValue('visaModeId', data?.visaModeId);
    setValue('visaTypeId', data?.visaTypeId);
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

  useEffect(() => {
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
      setValue('totalDue', netAmount - defaultState.totalPaid);
    } else {
      setValue('netServiceAmountAfterDiscBooking', netAmount);
      setValue('totalDue', netAmount - defaultState.totalPaid);
    }
    setValue('grossMargin', netAmount - supplier);
    trigger('grossMargin');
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
    if (!inquiryNumber?.editable) return;
    const payload = {
      inquiryNumber: data.inquiryNumber?.inquiryNumber,
      visaInquiryId: data?.inquiryNumber?.id,
      dateOfInquiry: data?.dateOfInquiry
        ? new Date(data?.dateOfInquiry).toISOString()
        : null,
      // processingTime: 'string',
      visaFeePerPerson: inquiryNumber?.visaFeePerPerson,
      serviceChargePerPerson: inquiryNumber?.serviceChargePerPerson,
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
      totalSupplierCost: data?.totalSupplierCost,
      totalVisaFeeBooking: data?.totalVisaFeeBooking,
      totalServiceChargeBooking: data?.totalServiceChargeBooking,
      convinienceFeeBooking: data?.convinienceFeeBooking,
      courierFeeBooking: data?.courierFeeBooking,
      otherFeeBooking: data?.otherFeeBooking,
      totalSellingPriceWithoutDiscBooking:
        data?.totalSellingPriceWithoutDiscBooking,
      discountInAmount: data?.discountInAmount,
      netServiceAmountAfterDiscBooking: data?.netServiceAmountAfterDiscBooking,
      grossMargin: data?.grossMargin,
      totalPaid: data?.totalPaid,
      totalDue: data?.totalDue,
      visaBookingStatus: data?.visaBookingStatus,
      remarksForStatus: data?.remarksForStatus,
      cancellationDate: data?.cancellationDate,
      visaServiceName: data?.visaServiceName,
      // countryWiseVisaServiceId: data?.countryWiseVisaServiceId,
      visaModeId: data?.visaModeId,
      visaTypeId: data?.visaTypeId,
      visaEntryTypeId: inquiryNumber?.visaEntryTypeId,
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
      updateVisaBooking(payload);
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
        {activeTab === 'booking' && (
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
        )}
        <section>
          {/* TAB */}
          <div className="d-flex mb-4" style={{ width: 'fit-content' }}>
            <div
              role="button"
              onClick={() => {
                setActiveTab('booking');
              }}
              className={`user-select-none px-3 py-2 border-bottom ${
                activeTab === 'booking'
                  ? 'fw-bold border-primary border-4'
                  : 'border-light border-2'
              }`}>
              Booking
            </div>
            <div
              role="button"
              onClick={() =>
                payments?.claimGenerationBookingResponse?.id &&
                setActiveTab('payment')
              }
              style={{
                cursor: !payments?.claimGenerationBookingResponse?.id
                  ? 'not-allowed'
                  : 'pointer'
              }}
              className={`${'text-muted'} user-select-none px-3 py-2 border-bottom border-2 ${
                activeTab === 'payment'
                  ? 'fw-bold border-primary border-4'
                  : 'border-light border-2'
              }`}>
              Payment Request & History
            </div>
          </div>
          {/* TAB BODY */}
          {activeTab === 'booking' && (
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
                      <CustomInput
                        control={control}
                        name="visaEntryTypeName"
                        label="Entry Type"
                        conditions={{ disabled: true, readOnly: true }}
                        isRequired
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="visaModeId"
                        label="Visa Mode"
                        placeholder="Select visa mode"
                        options={selectedBookingDropdowns.visaMode}
                        isRequired
                        conditions={{ disabled: true, readOnly: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="visaTypeId"
                        label="Visa Type"
                        placeholder="Select visa type"
                        options={selectedBookingDropdowns.visaType}
                        isRequired
                        conditions={{ disabled: true, readOnly: true }}
                      />
                    </div>
                    <div className="col-lg-6">
                      <CustomSelect
                        control={control}
                        name="supplierId"
                        label="Supplier Name"
                        placeholder="Select Supplier Name"
                        options={suppliers}
                        isRequired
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
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.termsAndCondition?.message}
                          </p>
                        )}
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
                      defaultValue=""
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
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalVisaFeeBooking"
                      defaultValue={defaultState.totalVisaFeeBooking}
                      label="Visa Fee  :"
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalServiceChargeBooking"
                      defaultValue=""
                      label="Service Charge  :"
                      isRequired
                    />
                    <CustomAmountInput
                      control={control}
                      name="convinienceFeeBooking"
                      defaultValue=""
                      label="Convenience Fee  :"
                    />
                    {isDeliveryModeCourier && (
                      <CustomAmountInput
                        control={control}
                        name="courierFeeBooking"
                        defaultValue={0}
                        label="Courier Fee  :"
                      />
                    )}
                    <CustomAmountInput
                      control={control}
                      name="otherFeeBooking"
                      defaultValue=""
                      label="Other Fee  :"
                    />
                    <CustomAmountInput
                      control={control}
                      name="totalSellingPriceWithoutDiscBooking"
                      defaultValue=""
                      label="Total Selling Price :"
                      isRequired
                      conditions={{ disabled: true, readOnly: true }}
                      isFormattedValue
                    />
                    <CustomAmountInput
                      control={control}
                      name="discountInAmount"
                      defaultValue=""
                      label="Discount in Amount  :"
                    />
                    <CustomAmountInput
                      control={control}
                      name="netServiceAmountAfterDiscBooking"
                      defaultValue=""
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
                      defaultValue=""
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
                      defaultValue=""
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
                      defaultValue=""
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
          )}
        </section>
        {activeTab !== 'payment' && (
          <section className="d-flex justify-content-end align-items-center">
            <Button
              variant="secondary"
              className="px-5"
              type="submit"
              disabled={!inquiryNumber?.editable}>
              {bookingId ? 'Update' : 'Save'}
            </Button>
          </section>
        )}
      </form>
      {activeTab === 'payment' && (
        <VisaBookingPaymentTabBody
          paymentData={payments}
          isPaymentsLoading={isPaymentsLoading}
          country={inquiryNumber?.countryName}
          claimData={claimData}
          setClaimData={setClaimData}
          claimPayment={handleClaimPayment}
        />
      )}
    </Fragment>
  );
};

export default VisaBookingSetup;

