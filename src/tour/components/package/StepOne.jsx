import React from 'react';
import { Controller } from 'react-hook-form';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { useGetQuery } from '../../../shared/api/Mutations';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import {
  CustomDatePicker,
  CustomInput,
  CustomSelect
} from '../../../shared/hook-form-components/index';
import useHookForm from '../../../shared/hooks/useHookForm';
import FormLabel from '../common/FormLabel';
import { BrochureUpload } from './BrochureUpload';
import PackageImageTable from './PackageImageTable';
import { packageStepOneSchema } from './packageSchema';

const StepOne = ({
  nextStep,
  formData,
  setFormData,
  categories,
  tags,
  days,
  loadingContent,
  isEditMode
}) => {
  const stepOneData = formData?.stepOne;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
    trigger
  } = useHookForm({
    schema: packageStepOneSchema,
    defaultValues: stepOneData
  });

  const isHajjUmrahPackage = watch('isHajjUmrahPackage');
  const packageMode = watch('packageMode');

  const { data: dataTourDirectionList } = useGetQuery(
    ['tour_direction_list'],
    `/tourPackages/tourDirections`
  );

  const { data: dataSuitableForList } = useGetQuery(
    ['suitable_for_list'],
    `/tourAudiences`
  );

  const { data: dataTravelModeList } = useGetQuery(
    ['travel_mode_list'],
    `/tourPackages/travelModes`
  );

  const { data: dataPackageModeList } = useGetQuery(
    ['package_mode_list'],
    `/tourPackages/packageModes`,
    {
      select: (res) =>
        res?.map((i) => ({
          label: i?.displayName,
          value: i?.name,
          hajjUmrah: i?.hajjUmrah
        }))
    }
  );

  const { data: dataSalesChannelList } = useGetQuery(
    'sales_channel_list',
    `/tourPackages/salesChannels`,
    {
      select: (res) =>
        res?.map((item) => ({ label: item?.value, value: item?.intValue }))
    }
  );

  const { data: dataLocationList } = useGetQuery(
    'location_list',
    `/locations/locationDropdown`
  );

  const onSubmit = (data) => {
    setFormData((prev) => ({ ...prev, stepOne: data }));

    nextStep();
  };

  const handleIsHajjUmrahToggle = (e, handler) => {
    setValue('packageCategory', []);
    setValue('packageTag', []);
    setValue(
      'packageMode',
      (isHajjUmrahPackage
        ? dataPackageModeList?.filter(
            (item) => item?.hajjUmrah == isHajjUmrahPackage
          ) ?? []
        : dataPackageModeList)[0]?.value
    );
    setValue('noOfNights', undefined);
    setValue('noOfDays', undefined);
    setValue('activityDuration', 0);

    handler(e);
  };

  const handleLocationChange = (event, handler) => {
    if (!event) return;

    const locationId = event?.target?.value;
    const locationObj = dataLocationList.find((l) => l.id == locationId);

    if (locationObj) {
      setValue('countryId', locationObj?.countryId);
      setValue('cityId', locationObj?.cityId);
    }

    handler(event);
  };

  const handlePackageModeChange = (event, handler) => {
    const value = event.target.value;

    setValue('noOfNights', undefined);
    setValue('noOfDays', undefined);
    setValue('activityDuration', 0);
    handler(value);
  };

  return (
    <div>
      <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
        <div className="card">
          <AppCardHeader title="Package Details">
            <div className="form-group d-flex align-items-center gap-2">
              <FormLabel title="Hajj/Umrah" />
              <div className="form-check form-switch mb-1">
                <Controller
                  name="isHajjUmrahPackage"
                  control={control}
                  defaultValue={stepOneData?.isHajjUmrahPackage}
                  render={({ field }) => (
                    <>
                      <input
                        {...field}
                        onChange={(e) =>
                          handleIsHajjUmrahToggle(e, field.onChange)
                        }
                        style={{ marginLeft: '-20px' }}
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="isHajjUmrahPackage"
                        defaultChecked={stepOneData?.isHajjUmrahPackage}
                      />
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.isHajjUmrahPackage?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
            </div>
          </AppCardHeader>

          <div className="card-body">
            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomInput
                  label="Tour Code"
                  defaultValue={stepOneData.packageCode}
                  placeholder="Enter tour code"
                  name="packageCode"
                  control={control}
                  isRequired
                />
              </div>

              <div className="col-lg-6">
                <CustomInput
                  label="Package Name"
                  defaultValue={stepOneData.packageName}
                  placeholder="Enter package name"
                  name="packageName"
                  control={control}
                  isRequired
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.locationId}
                  name="locationId"
                  label="Location/Tour For"
                  options={dataLocationList}
                  handleChange={handleLocationChange}
                  isRequired
                />
              </div>

              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.tourDirection}
                  name="tourDirection"
                  label="Tour Direction"
                  options={
                    dataTourDirectionList?.length
                      ? dataTourDirectionList.map((i) => ({
                          value: i.name,
                          label: i.value
                        }))
                      : []
                  }
                  isRequired
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.countryId}
                  name="countryId"
                  label="Country"
                  placeholder="---Select location---"
                  options={
                    dataLocationList?.length
                      ? dataLocationList.map((item) => ({
                          label: item?.countryName,
                          value: item?.countryId
                        }))
                      : []
                  }
                  conditions={{ disabled: true }}
                />
              </div>

              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.cityId}
                  name="cityId"
                  label="City"
                  placeholder="---Select location---"
                  options={
                    dataLocationList?.length
                      ? dataLocationList.map((item) => ({
                          label: item?.cityName,
                          value: item?.cityId
                        }))
                      : []
                  }
                  conditions={{
                    disabled: true
                  }}
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.packageCategory}
                  name="packageCategory"
                  label="Package Category"
                  options={categories?.filter((i) => {
                    if (isEditMode) {
                      return i.hajjUmrah == isHajjUmrahPackage;
                    } else {
                      return i.hajjUmrah == isHajjUmrahPackage && i.active;
                    }
                  })}
                  isRequired
                  isMultiSelect
                />
              </div>

              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.packageTag}
                  name="packageTag"
                  label="Package Tag"
                  options={tags?.filter((i) => {
                    if (isEditMode) {
                      return i.hajjUmrah == isHajjUmrahPackage;
                    } else {
                      return i.hajjUmrah == isHajjUmrahPackage && i.active;
                    }
                  })}
                  isRequired
                  isMultiSelect
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.suitableFor}
                  name="suitableFor"
                  label="Suitable For"
                  options={dataSuitableForList}
                  isRequired
                />
              </div>
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.travelMode}
                  name="travelMode"
                  label="Travel Mode"
                  options={dataTravelModeList?.map((i) => ({
                    value: i?.name,
                    label: i?.value
                  }))}
                  isRequired
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <AppCardHeader title="Validity Period" />
          <div className="card-body">
            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.packageMode}
                  name="packageMode"
                  label="Package Mode"
                  options={
                    isHajjUmrahPackage
                      ? dataPackageModeList?.filter(
                          (item) => item?.hajjUmrah == isHajjUmrahPackage
                        )
                      : dataPackageModeList
                  }
                  handleChange={handlePackageModeChange}
                  isRequired
                />
              </div>

              {packageMode === 'NIGHT_STAY' ? (
                <div className="col-lg-6">
                  <div className="row align-items-center">
                    <div className="col-lg-4">
                      <FormLabel title="No. of Nights" required />
                    </div>
                    <div className="col-lg-8">
                      <div className="row align-items-center">
                        <div className="col-lg-4">
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            defaultValue={stepOneData.noOfNights}
                            {...register('noOfNights', {
                              onChange: (e) => {
                                if (parseInt(e?.target?.value) < 0) {
                                  setValue('noOfNights', 0);
                                }
                                setValue(
                                  'noOfDays',
                                  parseInt(e?.target?.value) + 1
                                );
                              }
                            })}
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.noOfNights?.message}
                            </p>
                          )}
                        </div>
                        <div className="col-lg-4">
                          <FormLabel title="No. of Days" required />
                        </div>
                        <div className="col-lg-4">
                          <input
                            type="number"
                            min={0}
                            className="form-control"
                            defaultValue={stepOneData.noOfDays}
                            {...register('noOfDays', {
                              onChange: (e) => {
                                if (parseInt(e?.target?.value) < 0) {
                                  setValue('noOfDays', 0);
                                }
                              }
                            })}
                            readOnly
                          />
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.noOfDays?.message}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="col-lg-6">
                  <CustomInput
                    label="Duration"
                    defaultValue={stepOneData?.activityDuration}
                    placeholder="0"
                    control={control}
                    name="activityDuration"
                    isRequired
                    type="number"
                    conditions={{ min: 0 }}
                  />
                </div>
              )}
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <div className="form-group row align-items-center">
                  <div className="col-lg-4">
                    <FormLabel title="Tour Operation Duration" />
                  </div>
                  <div className="col-lg-8">
                    <div className="row align-items-center">
                      <div className="col-lg-6">
                        <CustomDatePicker
                          control={control}
                          name="packageStartDate"
                          readOnly={isEditMode}
                          dateOnly
                          hideLabel
                        />
                      </div>

                      <div className="col-lg-6">
                        <CustomDatePicker
                          control={control}
                          name="packageEndDate"
                          dateOnly
                          hideLabel
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.selectionOfDays}
                  name="selectionOfDays"
                  label="Tour Operation Days"
                  options={days}
                  isRequired
                  isMultiSelect
                />
              </div>
            </div>

            <div className="row mb-3">
              <div className="col-lg-6">
                <CustomSelect
                  control={control}
                  defaultValue={stepOneData?.salesChannel}
                  name="salesChannel"
                  label="Sales Channel"
                  options={dataSalesChannelList}
                  isRequired
                />
              </div>

              <div className="col-lg-6">
                <div className="row">
                  <div className="col-lg-4">
                    <FormLabel title="Package Booking Method" />
                  </div>
                  <div className="col-lg-6">
                    <div className="d-flex">
                      <div className="form-check form-check-inline cursor-pointer">
                        <input
                          className="form-check-input"
                          type="radio"
                          {...register('packageBookingMethod')}
                          id="inlineRadio1"
                          value={1}
                          defaultChecked={
                            stepOneData?.packageBookingMethod == 1
                          }
                        />
                        <label
                          className="form-check-label mb-0"
                          htmlFor="inlineRadio1">
                          Send Inquiry
                        </label>
                      </div>
                      <div className="form-check form-check-inline cursor-pointer">
                        <input
                          className="form-check-input"
                          type="radio"
                          {...register('packageBookingMethod')}
                          id="inlineRadio2"
                          value={2}
                          disabled
                          readOnly
                          defaultChecked={
                            stepOneData?.packageBookingMethod == 2
                          }
                        />
                        <label
                          className="form-check-label mb-0"
                          htmlFor="inlineRadio2">
                          Booking
                        </label>
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.packageBookingMethod?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-lg-2">
                    <div className="form-group d-flex">
                      <FormLabel title="Status" />
                      <div className="form-check form-switch">
                        <input
                          {...register('status')}
                          style={{ marginLeft: '-20px' }}
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          id="status"
                          defaultChecked={stepOneData.status}
                        />
                        {errors && (
                          <p className="text-danger m-0">
                            {errors.status?.message}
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

        <div className="card">
          <AppCardHeader title="Brochure & Video" />

          <div className="card-body position-relative">
            {loadingContent?.stepOne?.brochure ? (
              <div
                className="position-absolute top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center fs-3 text-white fw-bold rounded"
                style={{
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  zIndex: 1
                }}>
                Loading...
              </div>
            ) : null}

            <div className="row align-items-center">
              <div className="col-lg-6">
                <div className="row justify-content-between">
                  <div className="col-lg-4">
                    <FormLabel title="Brochure Upload" required />
                  </div>
                  <div
                    className="col-lg-8"
                    style={{
                      maxHeight: 200
                    }}>
                    <BrochureUpload control={control} />
                  </div>
                </div>
              </div>

              <div className="col-lg-6">
                <CustomInput
                  label="Video Link"
                  defaultValue={stepOneData?.videoLink}
                  placeholder="Enter video link"
                  control={control}
                  name="videoLink"
                />
              </div>
            </div>
          </div>
        </div>

        {loadingContent?.stepOne?.images ? (
          <div className="card">
            <div className="card-body position-relative">
              <Loader />
            </div>
          </div>
        ) : (
          <>
            <PackageImageTable
              control={control}
              setValue={setValue}
              watch={watch}
              name="image"
              errors={errors}
              isEditMode={false}
              trigger={trigger}
            />
            {errors && (
              <p className="text-danger m-0">
                {errors.image?.message || errors.image?.root?.message}
              </p>
            )}
          </>
        )}

        <div className="d-flex justify-content-end align-items-center gap-2 mt-4">
          <button type="submit" className="btn btn-secondary float-end px-5">
            Continue
          </button>
        </div>
      </form>
    </div>
  );
};

export default StepOne;

