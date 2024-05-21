import React, { useEffect } from 'react';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import FormLabel from '../common/FormLabel';
import { CustomInput, CustomSelect } from '../hook-form-components/index';
import PackageImageTable from './PackageImageTable';

const ItineraryItem = ({
  control,
  setValue,
  watch,
  totalDays,
  itineraryElements,
  index,
  remove,
  fieldsLength,
  isLoadingContent
}) => {
  useEffect(() => {
    if (!itineraryElements?.length) return;
    const defaultData = watch(`itineraries.${index}.itineraryElementId`);
    setValue(`itineraries.${index}.itineraryElementId`, defaultData);
  }, [itineraryElements]);
  return (
    <section className={`card shadow-sm rounded ${index ? 'my-5' : 'mb-5'}`}>
      <AppCardHeader
        className="p-3"
        title={`Itinerary ${index + 1 < 10 ? `0${index + 1}` : index + 1}`}>
        <button
          className="btn btn-danger"
          disabled={fieldsLength === 1}
          onClick={() => remove(index)}>
          <i className="fa fa-trash"></i>
        </button>
      </AppCardHeader>

      <div className="card-body p-3 mt-3">
        <div className="row mb-3">
          <div className="col-lg-6">
            <CustomSelect
              control={control}
              name={`itineraries.${index}.itineraryDay`}
              options={Array.from({ length: totalDays ?? 1 }, (_, i) => ({
                value: i + 1,
                label: i + 1
              }))}
              label="Select Day"
              isRequired
            />
          </div>

          <div className="col-lg-6">
            <CustomInput
              name={`itineraries.${index}.itineraryTitle`}
              control={control}
              placeholder="Enter Tour Code"
              label="Itinerary Title"
              isRequired
            />
          </div>
        </div>
        <div className="row mb-3">
          <div className="col-lg-6">
            <CustomSelect
              name={`itineraries.${index}.itineraryElementId`}
              control={control}
              options={
                itineraryElements?.length
                  ? itineraryElements.map((item) => ({
                      value: item?.id,
                      label: item?.displayName
                    }))
                  : []
              }
              label="Element"
              isRequired
            />
          </div>

          <div className="col-lg-6">
            <div className="row">
              <div className="col-lg-4">
                <FormLabel title="Time" required />
              </div>
              <div className="col-lg-8">
                <div className="row">
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name={`itineraries.${index}.startTime`}
                      type="time"
                      hideLabel
                    />
                  </div>
                  <div className="col-lg-6">
                    <CustomInput
                      control={control}
                      name={`itineraries.${index}.endTime`}
                      type="time"
                      hideLabel
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <CustomInput
          control={control}
          name={`itineraries.${index}.description`}
          label="Itinerary Description"
          isMultiline
          position="2"
          conditions={{ rows: 2 }}
        />
      </div>
      <div className="mt-4 relative">
        {isLoadingContent && (
          <div
            className="absolute top-1 left-0 w-100 h-100 text-white"
            style={{ background: 'rgba(0,0,0,0.4)' }}>
            Loading...
          </div>
        )}
        <PackageImageTable
          name={`itineraries.${index}.itineraryContents`}
          control={control}
          setValue={setValue}
          watch={watch}
          packageContent={{}}
          sectionTitle="Itinerary Image Upload"
          isHideImageStatus
        />
      </div>
    </section>
  );
};

export default ItineraryItem;

