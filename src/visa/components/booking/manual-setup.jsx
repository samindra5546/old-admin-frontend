import { Fragment, useEffect, useMemo, useState } from 'react';
import { useFieldArray, useWatch } from 'react-hook-form';
import { useGetQuery, usePostMutation } from '../../../shared/api/Mutations';
import FormLabel from '../../../shared/components/FormLabel';
import PageTitle from '../../../shared/components/Pagetitle';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CreateOrBackToList } from '../../../shared/components/table/CustomTableActions';
import {
  CustomAmountInput,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components';
import CustomDatePicker from '../../../shared/hook-form-components/CustomDatePicker';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import MyJoditEditor from '../../../shared/hook-form-components/MyJoditEditor';
import useHookForm from '../../../shared/hooks/useHookForm';
import { visaBookingSchema } from './schema';
import TravelerInformation from './traveler-information';
import CustomReadonlyValue from '../../../shared/components/CustomReadonlyValue';
import { useNavigate } from 'react-router-dom';

const VisaBookingSetupWithoutInquiry = () => {
  const navigate = useNavigate();
  const [visaServiceIdentity, setVisaServiceIdentity] = useState(null);
  const [countryId, setCountryId] = useState(null);

  const [defaultState, setDefaultState] = useState({
    noOfTravellers: 1,
    totalChargePerPersonInWeb: '',
    totalSupplierCost: '',
    totalVisaFeeBooking: '',
    totalServiceChargeBooking: '',
    convinienceFeeBooking: '',
    courierFeeBooking: '',
    otherFeeBooking: '',
    totalPaid: 0,
    totalDue: '',
    visaEntryTypeName: '',
    visaModeName: '',
    visaTypeName: '',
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

  // visa booking type
  const { data: bookingType } = useGetQuery(
    ['visa-booking-type'],
    '/visaBooking/bookingType'
  );

  // visa mode dropdown
  const { data: visaModeList } = useGetQuery(
    ['visa-mode'],
    '/countryWiseVisaService/visaMode/dropDown'
  );

  // visa entry type dropdown
  const { data: visaEntryTypeList } = useGetQuery(
    ['visa-entry-type'],
    '/countryWiseVisaService/entryType/dropDown'
  );

  // visa type dropdown
  const { data: visaTypeList } = useGetQuery(
    ['visa-type'],
    '/countryWiseVisaService/visaType/dropDown'
  );

  // get country list
  const { data: countryList } = useGetQuery(
    ['country-list'],
    '/visaInquiries/active/countryNames/DropDown'
  );

  const { data: suppliers } = useGetQuery(
    ['suppliers'],
    '/visaBooking/supplier/dropDown',
    {
      select: (res) =>
        res?.map((item) => ({
          label: item?.displayName,
          value: item?.id,
          isDisabled: !item?.isActive
        }))
    }
  );

  const { data: deliveryModes } = useGetQuery(
    ['delivery-mode'],
    '/visaBooking/passportDeliveryMode/dropDown'
  );

  const { data: nationalities } = useGetQuery(
    ['nationality'],
    '/visaBooking/nationality',
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.displayName, value: item?.name }))
    }
  );

  //visa service name
  const { data: inheritFromVisaNameList } = useGetQuery(
    ['inherit-from-dropdown'],
    `/countryWiseVisaService/country/${countryId}`,
    {
      enabled: !!countryId,
      select: (res) =>
        res?.map((item) => ({
          id: item?.id,
          name: item?.visaServiceName
        }))
    }
  );

  // get visa service details by id
  const { data: visaServiceDetails, isLoading: isVisaDataLoading } =
    useGetQuery(
      [`visa-service-details`, visaServiceIdentity],
      `/countryWiseVisaService/${visaServiceIdentity}`,
      {
        onSuccess: (data) => {
          if (data) {
            const travelerCount = parseInt(noOfTravellers) || 1;

            setValue(
              'totalVisaFeeBooking',
              data?.visaFeePerPerson * travelerCount
            );
            setValue(
              'totalChargePerPersonInWeb',
              data?.visaFeePerPerson * travelerCount
            );
            setValue(
              'totalServiceChargeBooking',
              data?.serviceChargePerPerson * travelerCount
            );

            const selectedVisaMode = visaModeList?.find(
              (item) => item?.id == data?.visaModeId
            );
            const selectedVisaType = visaTypeList?.find(
              (item) => item?.id == data?.visaTypeId
            );
            const selectedVisaEntryType = visaEntryTypeList?.find(
              (item) => item?.id == data?.visaEntryTypeId
            );

            // set display names
            setValue('visaModeName', selectedVisaMode?.displayName);
            setValue('visaTypeName', selectedVisaType?.displayName);
            setValue('visaEntryTypeName', selectedVisaEntryType?.displayName);

            // set ids
            setValue('visaModeId', data?.visaModeId);
            setValue('visaTypeId', data?.visaTypeId);
            setValue('visaEntryTypeId', data?.visaEntryTypeId);

            // clear  errors
            setError('totalVisaFeeBooking', null);
            setError('totalServiceChargeBooking', null);
            setError('totalChargePerPersonInWeb', null);
            setError('visaModeName', null);
            setError('visaTypeName', null);
            setError('visaEntryTypeName', null);
            setError('visaServiceName', null);
            setError('visaServiceId', null);

            calculate();
          }
        },
        enabled: !!visaServiceIdentity
      }
    );

  const { mutate: submitVisaBooking, isLoading: isSubmitLoading } =
    usePostMutation('/visaBooking', {
      onSuccess: (data) => {
        navigate('/visa-booking-list/update', {
          state: {
            bookingId: data?.data?.data
          }
        });
      }
    });

  const {
    handleSubmit,
    setValue,
    control,
    reset,
    trigger,
    setError,
    getValues,
    formState: { errors }
  } = useHookForm({
    schema: visaBookingSchema,
    defaultValues: defaultState
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'visaBookingTravellerInfo'
  });

  const [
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

  useEffect(() => {
    if (!visaServiceDetails) return;

    const travellerCount = Math.max(parseInt(noOfTravellers) || 1, 1);

    const { visaFeePerPerson, serviceChargePerPerson } = visaServiceDetails;

    setValue('totalVisaFeeBooking', visaFeePerPerson * travellerCount);
    setValue(
      'totalServiceChargeBooking',
      serviceChargePerPerson * travellerCount
    );
    setValue('totalChargePerPersonInWeb', visaFeePerPerson * travellerCount);
  }, [noOfTravellers, visaServiceDetails]);

  const isDeliveryModeCourier = useMemo(() => {
    if (
      deliveryModes?.find((item) => item?.id == passportDeliveryMode)?.name ==
      'Courier'
    ) {
      return true;
    } else {
      setValue('courierFeeBooking', 0);
      return false;
    }
  }, [passportDeliveryMode, deliveryModes]);

  const handlePassportDeliveryMode = (event, handler) => {
    setValue('courierAddress', '');
    handler(event);
  };

  const handleCountryChange = (event) => {
    const value = event?.target?.value;
    setCountryId(value);

    // clear visa service related fields when country changes
    setVisaServiceIdentity(null);
    setValue('visaModeName', '');
    setValue('visaTypeName', '');
    setValue('visaEntryTypeName', '');
    setValue('visaModeId', null);
    setValue('visaTypeId', null);
    setValue('visaEntryTypeId', null);
    setValue('visaServiceId', null);
    setValue('visaServiceName', '');

    // reset pricing fields
    setValue('totalVisaFeeBooking', '');
    setValue('totalServiceChargeBooking', '');
    setValue('totalChargePerPersonInWeb', '');
  };

  const handleInheritFrom = (selectedOption) => {
    if (!selectedOption) {
      setValue('visaServiceName', '');
      setValue('visaServiceId', null);
      return;
    }
    const value = selectedOption?.target?.value * 1;

    setError('visaServiceName', null);
    setVisaServiceIdentity(value);
    setValue('visaServiceId', value);
    setValue('visaServiceName', value);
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
    const selectedSupplier = suppliers?.find(
      (supplier) => supplier.value === data?.supplierId
    );
    if (selectedSupplier?.isDisabled) {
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

    const findVisaServiceName = inheritFromVisaNameList?.find(
      (item) => item?.id == data?.visaServiceName
    );

    const payload = {
      dateOfInquiry: null,
      inquiryNumber: null,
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
      visaServiceName: findVisaServiceName?.name,
      countryWiseVisaServiceId: data?.visaServiceId,
      visaBookingType: data?.visaBookingType,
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
      })),
      countryName: data?.countryName,
      visaModeName: data?.visaModeName,
      visaTypeName: data?.visaTypeName,
      visaModeId: data?.visaModeId,
      visaTypeId: data?.visaTypeId,
      visaEntryTypeId: data?.visaEntryTypeId,
      visaFeePerPerson: data?.totalVisaFeeBooking,
      serviceChargePerPerson: data?.totalServiceChargeBooking
    };

    submitVisaBooking(payload);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Create Visa Booking" motherMenu="Visa Service" />
      <div className="d-flex justify-content-end align-items-center">
        <CreateOrBackToList path={'/visa-booking-list'} type={'list'} />
      </div>

      <form className="form-validate" onSubmit={handleSubmit(handleSetupSave)}>
        <div>
          <section>
            <div className="card">
              <AppCardHeader title="Visa Service Booking Info" />

              <div className="card-body">
                <div className="row justify-content-lg-between gy-3">
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="countryName"
                      label="Country Name"
                      placeholder="Select Country Name"
                      options={countryList}
                      isRequired
                      isOptionDisabled={(option) => option.isDisabled}
                      handleChange={handleCountryChange}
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
                    <CustomSelect
                      control={control}
                      name="visaServiceName"
                      label="Visa Service Name"
                      placeholder="Select Visa Service Name"
                      options={inheritFromVisaNameList}
                      isRequired
                      isOptionDisabled={(option) => option.isDisabled}
                      handleChange={handleInheritFrom}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomReadonlyValue
                      label="Entry Type"
                      value={getValues('visaEntryTypeName')}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomReadonlyValue
                      label="Visa Mode"
                      value={getValues('visaModeName')}
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomReadonlyValue
                      label="Visa Type"
                      value={getValues('visaTypeName')}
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
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomSelect
                      control={control}
                      name="visaBookingType"
                      label="Booking Type"
                      placeholder="Select Booking Type"
                      options={bookingType}
                      isRequired
                      isOptionDisabled={(option) => option.isDisabled}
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
                      placeholder="Enter customer name"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="phoneNumber"
                      label="Phone Number"
                      placeholder="Enter phone number"
                      isRequired
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name="email"
                      label="Customer Email Address"
                      placeholder="Enter email address"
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

          <section className="d-flex justify-content-end align-items-center">
            <CustomSubmit
              isSubmitOnly
              disableButton={isSubmitLoading}
              submitClassName="px-5"
              isLoading={isSubmitLoading}
            />
          </section>
        </div>
      </form>
    </Fragment>
  );
};

export default VisaBookingSetupWithoutInquiry;

