import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { scrollToForm } from '../../../../utilities/helperUtils';
import { validAndActivationValidationSchemaInject } from '../../../helpers/commonValidationSchemas';
import flightAPI from '../../../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../../Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../../Common/TripDetailsRemarksStatus';
import PageTitle from '../../SharedLayouts/PageTitle';
import { notifySuccess } from '../../SharedLayouts/Toaster';
import DynamicDiscountInputExtras from './DynamicDiscountInputExtras';
import DynamicDiscountTable from './DynamicDiscountTable';

const FLAG_TYPES = ['None', 'All', 'Only', 'AllExcept'];
const REQUIRED_FLAG_TYPES = ['Only', 'AllExcept'];

const dynamicDiscountSchema = yup.object().shape({
  name: yup
    .string()
    .required('Name is required')
    .max(200, 'Name can not be more than 200 characters'),
  discountCode: yup
    .string()
    .trim()
    .required('Discount code is required')
    .min(6, 'Discount code can not be less than 6 characters')
    .max(200, 'Discount code can not be more than 200 characters')
    .matches(/^[a-zA-Z0-9]*$/, 'Discount code must be alphanumeric'),
  description: yup
    .string()
    .required('Description is required')
    .max(500, 'Description can not be more than 500 characters'),
  suppliers: yup.array().min(1, 'Suppliers are required'),
  tripTypes: yup.array().min(1, 'Trip types are required'),
  cabinClasses: yup.array().min(1, 'Cabin classes are required'),
  airlineFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Airline flag is required'),
  airlines: yup
    .array()
    .when('airlineFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Airlines are required')
        : schema.notRequired()
    ),
  originAirportFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Origin airport flag is required'),
  originAirports: yup
    .array()
    .when('originAirportFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Origin airports are required')
        : schema.notRequired()
    ),
  destinationAirportFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Destination airport flag is required'),
  destinationAirports: yup
    .array()
    .when('destinationAirportFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Destination airports are required')
        : schema.notRequired()
    ),
  originCityFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Origin city flag is required'),
  originCities: yup
    .array()
    .when('originCityFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Origin Cities are required')
        : schema.notRequired()
    ),
  destinationCityFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Destination city flag is required'),
  destinationCities: yup
    .array()
    .when('destinationCityFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Destination Cities are required')
        : schema.notRequired()
    ),
  originCountryFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Origin country flag is required'),
  originCountries: yup
    .array()
    .when('originCountryFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Origin Countries are required')
        : schema.notRequired()
    ),
  destinationCountryFlag: yup
    .string()
    .oneOf(FLAG_TYPES)
    .required('Destination country flag is required'),
  destinationCountries: yup
    .array()
    .when('destinationCountryFlag', (value, schema) =>
      REQUIRED_FLAG_TYPES.includes(value[0])
        ? schema.min(1, 'Destination Countries are required')
        : schema.notRequired()
    ),
  discountRate: yup
    .number()
    .typeError('The field cannot be left blank.')
    .required('The field cannot be left blank.')
    .min(1, 'Must be greater than zero.')
    .max(50, 'Must be lower than or equal 50 percent.')
    .test({
      name: 'is-decimal',
      message: 'Should have at most two decimal places',
      test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
    }),
  maximumDiscountAmount: yup
    .number()
    .typeError('The field cannot be left blank.')
    .required('The field cannot be left blank.')
    .min(1, 'Must be greater than zero.')
    .max(20000, 'Must be lower than or equal 20000')
    .test({
      name: 'is-decimal',
      message: 'Should have at most two decimal places',
      test: (val) => /^\d+(\.\d{1,2})?$/.test(val || '')
    }),
  isActive: yup.boolean().required('isActive is required'),
  remarks: yup.string().max(500, 'Remarks can not be more than 500 characters')
});

const DynamicDiscount = () => {
  const [discountForUpdateId, setDiscountForUpdateId] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const [activeFields, setActiveFields] = useState({});

  const isFieldActive = (fieldName) => {
    return !!activeFields[fieldName];
  };

  const toggleActiveField = (fieldName, value = null) => {
    setActiveFields((prev) => ({
      ...prev,
      [fieldName]: value ? value : !activeFields[fieldName]
    }));
  };

  const {
    refetch: refetchAllDynamicDiscounts,
    isLoading: isAllDynamicDiscountsLoading,
    data: { data: allDynamicDiscounts = {} } = {}
  } = useQuery(
    [
      `/api/DynamicDiscount/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: dynamicDiscountForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicDiscount/Get/${discountForUpdateId}`],
    {
      enabled: !!discountForUpdateId
    }
  );

  const dynamicDiscountSchemaWithDates =
    validAndActivationValidationSchemaInject(
      dynamicDiscountSchema,
      dynamicDiscountForUpdate
    );

  const { control, handleSubmit, reset, setValue, setFocus, watch } = useForm({
    mode: 'all',
    resolver: yupResolver(dynamicDiscountSchemaWithDates)
  });

  const setFormValues = (data) => {
    const newFormValues = data ?? dynamicDiscountForUpdate;
    setActiveFields({
      'airlines-switch': Boolean(newFormValues?.airlineFlag !== 'None'),
      'airport-switch': Boolean(
        newFormValues?.originAirportFlag !== 'None' ||
          newFormValues?.destinationAirportFlag !== 'None'
      ),
      'city-switch': Boolean(
        newFormValues?.originCityFlag !== 'None' ||
          newFormValues?.destinationCityFlag !== 'None'
      ),
      'country-switch': Boolean(
        newFormValues?.originCountryFlag !== 'None' ||
          newFormValues?.destinationCountryFlag !== 'None'
      )
    });

    Object.entries(newFormValues).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus('name');
    scrollToForm();
  };

  useEffect(() => {
    if (dynamicDiscountForUpdate.id) {
      setFormValues();
    }
  }, [dynamicDiscountForUpdate]);

  // ADD mutation
  const { mutate: discountSubmission, isLoading: isDiscountSubmissionLoading } =
    useFlightCreate({
      endpoint: '/api/DynamicDiscount/Add',
      onSuccess: () => {
        refetchAllDynamicDiscounts();
        handleReset();
      }
    });

  // PUT mutation
  const { mutate: discountUpdate, isLoading: discountUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/DynamicDiscount/Update',
      onSuccess: () => {
        refetchAllDynamicDiscounts();
        handleReset();
      }
    });

  const handleFormSubmit = (payload) => {
    if (dynamicDiscountForUpdate?.id) {
      payload['id'] = dynamicDiscountForUpdate?.id;
      discountUpdate(payload);
    } else {
      discountSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setDiscountForUpdateId(null);
    } else {
      setFormValues();
    }
  };

  // duplicate
  const handleDuplicate = async (id) => {
    if (!id) return;
    getSingleData(id);
  };

  const getSingleData = async (duplicateId) => {
    try {
      const {
        data: { data }
      } = await flightAPI.get(`/api/DynamicDiscount/Get/${duplicateId}`);

      // eslint-disable-next-line no-unused-vars
      const { id, ...newData } = data;
      newData.name = `${newData.name} - copy`;
      notifySuccess('Copied');
      setDiscountForUpdateId(null);
      setFormValues(newData);
    } catch (error) {
      handleOnErrorValidationMessage(error);
    }
  };

  return (
    <div>
      <PageTitle motherMenu="Dynamic Selection" activeMenu="Discount" />
      <div className="card">
        <div className="card-header">
          <h4 className="card-title">Add Dynamic Discount</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <div className="form-validation">
              {/* Name */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                    Discount Name
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>
                <Controller
                  control={control}
                  name="name"
                  defaultValue={''}
                  render={({ field, fieldState: { error } }) => (
                    <div className="col-lg-8">
                      <input
                        className="form-control"
                        id="val-name"
                        name="val-name"
                        placeholder="Enter Dynamic Discount Name"
                        {...field}
                      />
                      {error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>
              {/* Code */}
              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-discountCode" className="mb-1 ms-4 ps-1">
                    Discount Code
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>
                <Controller
                  control={control}
                  name="discountCode"
                  defaultValue={''}
                  render={({ field, fieldState: { error } }) => (
                    <div className="col-lg-8">
                      <input
                        className="form-control"
                        id="val-discountCode"
                        name="val-discountCode"
                        placeholder="Enter Dynamic Discount Code"
                        {...field}
                      />
                      {error && (
                        <p className="text-danger m-0">{error?.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>

              <div className="form-group mb-3 row">
                <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                  <label htmlFor="val-description" className="mb-1 ms-4 ps-1">
                    Description
                    <span className="text-danger">&nbsp;*</span>
                  </label>
                </div>
                <div className="col-lg-8">
                  <Controller
                    control={control}
                    name="description"
                    defaultValue={''}
                    render={({ field, fieldState: { error } }) => (
                      <>
                        <textarea
                          className="form-txtarea form-control no-resize"
                          id="val-description"
                          name="val-description"
                          rows="4"
                          placeholder="Write description"
                          {...field}
                        />

                        {!!error && (
                          <p className="text-danger m-0">{error?.message}</p>
                        )}
                      </>
                    )}
                  />
                </div>
              </div>

              <TripDetailsInputs
                control={control}
                toggleActiveField={toggleActiveField}
                isFieldActive={isFieldActive}
              />

              <hr />
              <DynamicDiscountInputExtras control={control} />

              <TripDetailsRemarksStatus
                control={control}
                watch={watch}
                updateHanderData={dynamicDiscountForUpdate}
              />

              {/* actions */}
              <div className="form-group mb-3 row gap-2">
                <div className="col-lg-10 ms-auto d-flex gap-1">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={
                      isDiscountSubmissionLoading || discountUpdateLoading
                    }>
                    {isDiscountSubmissionLoading || discountUpdateLoading
                      ? 'Loading...'
                      : dynamicDiscountForUpdate?.id
                        ? 'Update'
                        : 'Add'}
                  </button>
                  {!!dynamicDiscountForUpdate?.id && (
                    <button
                      type="button"
                      className="btn btn-info"
                      onClick={() =>
                        handleReset(discountForUpdateId ? false : true)
                      }>
                      Reset
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleReset(true)}>
                    {dynamicDiscountForUpdate?.id ? 'Cancel' : 'Reset'}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-flex justify-content-between flex-wrap gap-2">
            <h4 className="card-title">Dynamic Discount List</h4>
            <TableSearchBar />
          </div>
          <div className="card-body">
            <DynamicDiscountTable
              data={allDynamicDiscounts}
              dataLoading={isAllDynamicDiscountsLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              updateHandler={(id) => {
                setDiscountForUpdateId(id);
                reset();
              }}
              refetch={refetchAllDynamicDiscounts}
              discountForUpdateId={discountForUpdateId}
              handleDuplicate={handleDuplicate}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicDiscount;
