import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useWatch } from 'react-hook-form';
import { useGetQuery } from '../../../../shared/api/Mutations';
import { AppCardHeader } from '../../../../shared/components/card/CardHeader';
import {
  CustomAdvanceSelect,
  CustomAmountInput,
  CustomInput,
  CustomSelect
} from '../../../../shared/hook-form-components/index';
import { useDebounce } from '../../../../shared/hooks/useDebounce';
import useHookForm from '../../../../shared/hooks/useHookForm';
import { schema } from './step-one-form-options';

export const VisaServiceCreationStepOne = ({
  formData,
  setFormData,
  nextStep,
  state
}) => {
  const [inheritFromText, setInheritFromText] = useState('');
  const [inheritedFromId, setInheritedFromId] = useState(null);

  const debouncedSearchTerm = useDebounce(inheritFromText, 500);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
    setValue
  } = useHookForm({
    defaultValues: formData,
    schema: schema
  });

  const setFormFunction = (item) => {
    setValue('visaServiceName', item.visaServiceName);
    setValue('validity', item.validity);
    setValue('maxStay', item.maxStay);
    setValue('disclaimer', item.disclaimer);
    setValue('processingTime', item.processingTime);
    setValue('salesChannel', item.salesChannel);
    setValue('visaFeePerPerson', item.visaFeePerPerson);
    setValue('serviceChargePerPerson', item.serviceChargePerPerson);
    setValue('totalChargePerPersonInWeb', item.totalChargePerPersonInWeb);
    setValue('visaModeId', item.visaModeId);
    setValue('visaTypeId', item.visaTypeId);
    setValue('visaEntryTypeId', item.visaEntryTypeId);
    {
      state && setValue('visaCountryId', item.visaCountryId);
    }
    setValue('isActive', item.isActive);
    setValue('applicationGuideline', item.applicationGuideline);
    setValue('whoCanApply', item.whoCanApply);
    setValue('requiredDocuments', item.requiredDocuments);
    setValue('additionalInformation', item.additionalInformation);
    setValue('policy', item.policy);
    setFeeValues({
      serviceChargePerPerson: item.serviceChargePerPerson,
      visaFeePerPerson: item.visaFeePerPerson,
      totalChargePerPersonInWeb: item.totalChargePerPersonInWeb
    });
  };

  //api calls
  //visa service name
  const {
    data: inheritFromVisaNameList,
    isLoading: inheritFromVisaNameListLoading,
    refetch: inheritFromVisaNameRefetch
  } = useGetQuery(
    [`inherit-from-dropdown + ${debouncedSearchTerm}`],
    `countryWiseVisaService/countryWiseVisaService/dropDown`,
    {
      select: (data) =>
        data?.map((item) => ({
          label: item?.name,
          value: item?.id
        }))
    },
    debouncedSearchTerm
      ? {
          searchText: debouncedSearchTerm
        }
      : null
  );

  //visa service on change of inherit From
  const {
    data: visaServicedataOnInheritedFrom,
    isLoading: visaServiceOnInheritedFromLoading,
    refetch: visaServiceOnInheritedFromRefetch
  } = useGetQuery(
    [`inherit-from + ${inheritedFromId}`],
    `countryWiseVisaService/${inheritedFromId}`,
    {
      onSuccess: (data) => {
        setFormFunction(data);
      },
      enabled: !!inheritedFromId
    }
  );
  //country name
  const {
    data: countryList,
    isLoading: countryLoading,
    refetch: countryRefetch
  } = useGetQuery(
    [`country-name`],
    `countryWiseVisaService/visaCountry/dropDown`,
    {
      onSuccess: (data) => {}
    }
  );
  //entry type
  const {
    data: entryTypeList,
    isLoading: entryTypeLoading,
    refetch: entryTypeRefetch
  } = useGetQuery([`entry-type`], `countryWiseVisaService/entryType/dropDown`, {
    onSuccess: (data) => {}
  });
  //visa type
  const {
    data: visaTypeList,
    isLoading: visaTypeLoading,
    refetch: visaTypeRefetch
  } = useGetQuery([`visa-type`], `countryWiseVisaService/visaType/dropDown`, {
    onSuccess: (data) => {}
  });
  //visa mode
  const {
    data: visaModeList,
    isLoading: visaModeLoading,
    refetch: visaModeRefetch
  } = useGetQuery([`visa-mode`], `countryWiseVisaService/visaMode/dropDown`, {
    onSuccess: (data) => {}
  });
  //sales channel
  const {
    data: salesChannelList,
    isLoading: salesChannelLoading,
    refetch: salesChannelRefetch
  } = useGetQuery(
    [`sales-channel`],
    `countryWiseVisaService/salesChannel/dropDown`,
    {
      onSuccess: (data) => {}
    }
  );

  const [isActive, totalChargePerPersonInWeb] = useWatch({
    control,
    name: ['isActive', 'totalChargePerPersonInWeb']
  });

  const feeDefaults = {
    visaFeePerPerson: formData?.visaFeePerPerson ?? 0,
    serviceChargePerPerson: formData?.serviceChargePerPerson ?? 0,
    totalChargePerPersonInWeb: formData?.totalChargePerPersonInWeb ?? 0
  };
  const [feeValues, setFeeValues] = useState(feeDefaults);

  useEffect(() => {
    const visaFeePerPerson = parseFloat(feeValues?.visaFeePerPerson) || 0;
    const serviceChargePerPerson =
      parseFloat(feeValues?.serviceChargePerPerson) || 0;

    setFeeValues((prev) => ({
      ...prev,
      totalChargePerPersonInWeb: visaFeePerPerson + serviceChargePerPerson
    }));
    setValue(
      'totalChargePerPersonInWeb',
      visaFeePerPerson + serviceChargePerPerson
    );
  }, [feeValues?.visaFeePerPerson, feeValues?.serviceChargePerPerson]);

  const onSubmit = (value) => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      ...value
    }));
    nextStep();
  };

  const handleInheritFrom = (v, action, e) => {
    if (!v?.value) {
      reset();
    }
    setInheritedFromId(v?.value);
    setValue('inheritFrom', v);
  };

  useEffect(() => {
    setInheritedFromId(state?.inheritFromId);
  }, []);

  return (
    <div>
      <form id="stepOneForm" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <AppCardHeader title="Visa Service Setup" />

          <div className="card-body">
            <div className="row mb-3">
              <div className="col-lg-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="visaCountryId"
                  control={control}
                  label="Country name"
                  options={countryList?.map((country) => ({
                    label: country?.name,
                    value: country?.id
                  }))}
                />
              </div>

              <div className="col-lg-6 mb-sm-3">
                <CustomAdvanceSelect
                  name="inheritFrom"
                  control={control}
                  placeholder="Write Inherit From - Visa Service Name"
                  label="Inherit From - Visa Service Name"
                  options={inheritFromVisaNameList}
                  onChange={handleInheritFrom}
                  handleSearch={(value, action) => {
                    setInheritFromText(value);
                  }}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="visaServiceName"
                  control={control}
                  label="Visa Service Name"
                  placeholder="Write Visa Service Name"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  placeholder="Select Mode"
                  name="visaModeId"
                  control={control}
                  label="Visa Mode"
                  options={visaModeList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  placeholder="Select Visa Type"
                  name="visaTypeId"
                  control={control}
                  label="Visa Type"
                  options={visaTypeList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  placeholder="Select Entry Type"
                  name="visaEntryTypeId"
                  control={control}
                  label="Entry Type"
                  options={entryTypeList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="validity"
                  control={control}
                  label="Validity"
                  placeholder="Write Validity"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="maxStay"
                  control={control}
                  label="Maximum Stay"
                  placeholder="Write Maximum Stay"
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-xl-6 mb-sm-3">
                <CustomInput
                  isRequired
                  name="processingTime"
                  control={control}
                  label="Processing Time (In Days)"
                  placeholder="Write Processing Time"
                />
              </div>
              <div className="col-xl-6 mb-sm-3">
                <CustomSelect
                  isRequired
                  name="salesChannel"
                  control={control}
                  label="Sales Channel"
                  placeholder="Select Sales Channel"
                  options={salesChannelList?.map((item) => ({
                    label: item?.name,
                    value: item?.id
                  }))}
                />
              </div>
            </div>
            <div className="row mb-3">
              <div className="col-xl-6">
                <CustomInput
                  name="disclaimer"
                  control={control}
                  label="Disclaimer"
                  placeholder="Write Disclaimer"
                />
              </div>
              <div className="col-xl-6">
                <div className="text-nowrap d-flex gap-2 align-items-center">
                  <label
                    role="button"
                    className="col-lg-4 col-form-label user-select-none text-dark fw-bold"
                    htmlFor="isActive">
                    Status
                  </label>
                  <div className="col-lg-6 form-check form-switch">
                    <input
                      defaultChecked={
                        getValues('isActive') != undefined
                          ? getValues('isActive')
                          : true
                      }
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      id="isActive"
                      {...register('isActive')}
                    />
                    <label htmlFor="isActive" className="form-check-label mx-2">
                      {getValues('isActive') == true ? 'Active' : 'Inactive'}
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* <DevTool control={control} placement="bottom-left" /> */}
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
                label="Visa Fee (Per Person)"
                name="visaFeePerPerson"
                onChange={(event, handler) => {
                  setFeeValues((prev) => ({
                    ...prev,
                    visaFeePerPerson: event.target?.value
                  }));
                  handler(event);
                }}
                isRequired
              />
              <CustomAmountInput
                control={control}
                label="Service Charge (Per Person)"
                name="serviceChargePerPerson"
                onChange={(event, handler) => {
                  setFeeValues((prev) => ({
                    ...prev,
                    serviceChargePerPerson: event.target?.value
                  }));
                  handler(event);
                }}
                isRequired
              />
              <CustomAmountInput
                control={control}
                label="Per Person price in Web :"
                name="totalChargePerPersonInWeb"
                defaultValue={0}
                conditions={{ disabled: true, readOnly: true }}
                isFormattedValue
                isRequired
              />
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-end">
          <Button variant="secondary" type="submit" className="px-5">
            Continue
          </Button>
        </div>
      </form>
    </div>
  );
};

