import { useState } from 'react';
import * as yup from 'yup';
import { Button } from 'react-bootstrap';
import PageTitle from '../../../shared/components/Pagetitle';
import { AppCardHeader } from '../../../shared/components/card/CardHeader';
import { CustomInput } from '../../../shared/hook-form-components';
import CustomCheck from '../../../shared/hook-form-components/CustomCheck';
import CustomSubmit from '../../../shared/hook-form-components/CustomSubmitComponent';
import { usePutMutation, useGetQuery } from '../../../shared/api/Mutations';
import useHookForm from '../../../shared/hooks/useHookForm';

export const PropertySearchConfig = () => {
  const [isEditMode, setIsEditMode] = useState(false);

  // validation schema
  const propertySearchConfigSchema = yup
    .object({
      currentDateBookable: yup
        .boolean()
        .required('Please specify if current date is bookable'),
      defaultBookingOffsetDays: yup
        .number()
        .typeError('Default booking date must be a number')
        .positive('Default booking date must be a positive number')
        .integer('Default booking date must be a whole number (no decimals)')
        .min(1, 'Default booking date must be at least 1')
        .max(30, 'Default booking date cannot exceed 30')
        .required('Default booking date is required')
    })
    .required();

  const { handleSubmit, control, reset } = useHookForm({
    schema: propertySearchConfigSchema,
    defaultValues: {
      currentDateBookable: false,
      defaultBookingOffsetDays: 1
    }
  });

  // update mutation
  const { mutate: updateMutate, isLoading: configUpdateLoading } =
    usePutMutation(`/config/property_search`, {
      onSuccess: () => {
        refetch();
        setIsEditMode(false);
      }
    });

  // get config
  const { data: propertySearchConfigData, refetch } = useGetQuery(
    ['propertySearchConfigData'],
    `/config/property_search`,
    {
      onSuccess: (data) => {
        const defaultValues = {
          currentDateBookable: data?.currentDateBookable || false,
          defaultBookingOffsetDays: data?.defaultBookingOffsetDays || 1
        };

        reset(defaultValues);
      }
    }
  );

  const handleReset = () => {
    reset({
      currentDateBookable:
        propertySearchConfigData?.currentDateBookable || false,
      defaultBookingOffsetDays:
        propertySearchConfigData?.defaultBookingOffsetDays || 1
    });
  };

  const onSubmit = (data) => {
    updateMutate({
      isCurrentDateBookable: data?.currentDateBookable,
      defaultBookingOffsetDays: data?.defaultBookingOffsetDays
    });
  };

  // toggle edit mode
  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  return (
    <>
      <PageTitle
        activeMenu={'Property Search Configuration'}
        motherMenu="Hotel Configurations"
        pageContent="Property Search Configuration"
      />

      <div className="col-lg-12 row">
        <div className="card">
          <AppCardHeader title="Property Search Configuration" />

          <div className="card-body form-validation">
            {isEditMode ? (
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="col-lg-6 mb-3">
                  <CustomCheck
                    type="switch"
                    label="Is Current Date Bookable"
                    name="currentDateBookable"
                    control={control}
                    options={[
                      { label: 'Yes', value: true },
                      { label: 'No', value: false }
                    ]}
                    isSwitchSingleItem
                    inlineLabel
                    isRequired
                  />

                  <div className="mt-3">
                    <CustomInput
                      name="defaultBookingOffsetDays"
                      label="Default Booking Date"
                      placeholder="Enter Default Booking Date"
                      isRequired
                      control={control}
                      type="number"
                      isNumberLeftAlign={true}
                    />
                  </div>
                </div>
                <div className="mt-4 d-flex flex-row justify-content-end mr-10">
                  <CustomSubmit
                    isLoading={configUpdateLoading}
                    isUpdateMood={true}
                    onReset={handleReset}
                    isCancelButton={false}
                  />
                </div>
              </form>
            ) : (
              <div>
                <div className="col-lg-6">
                  <div className="form-group mb-3">
                    <div className="row align-items-center fs-5">
                      <div className="col-md-5">
                        <label className="form-label mb-0">
                          Is Current Date Bookable
                        </label>
                      </div>
                      <div className="col-md-7">
                        <div className="form-control-static d-block p-2 rounded">
                          {propertySearchConfigData?.currentDateBookable
                            ? 'Yes'
                            : 'No'}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <div className="row align-items-center fs-5">
                      <div className="col-md-5">
                        <label className="form-label mb-0">
                          Default Booking Date
                        </label>
                      </div>
                      <div className="col-md-7">
                        <div className="form-control-static d-block p-2 rounded">
                          {propertySearchConfigData?.defaultBookingOffsetDays ||
                            1}{' '}
                          Days from current date
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 d-flex flex-row justify-content-end mr-10">
                  <Button variant="primary" onClick={toggleEditMode}>
                    Edit
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default PropertySearchConfig;

