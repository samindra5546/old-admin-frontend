import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import { greaterThanZeroRegExp } from '../../utilities/validationUtils';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../components/Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../components/Common/TripDetailsRemarksStatus';
import DynamicDiscountInputExtras from '../components/Flight/DynamicDiscount/DynamicDiscountInputExtras';
import DynamicDiscountTable from '../components/Flight/DynamicDiscount/DynamicDiscountTable';
import PromoCodeModal from '../components/Flight/DynamicDiscount/PromoCodeModal';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifySuccess } from '../components/SharedLayouts/Toaster';
import { validAndActivationValidationSchemaInject } from '../helpers/commonValidationSchemas';
import flightAPI from '../helpers/flightAPI';
import { showSubmitButtonText } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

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
    .max(10, 'Discount code can not be more than 10 characters')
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
    .test(
      'greaterThanZero',
      'Value must be greater than 0 and less than or equal to 50, with up to 2 decimal places',
      (value) => {
        return !!(
          parseFloat(value) > 0 &&
          parseFloat(value) <= 50 &&
          greaterThanZeroRegExp?.exec(value)
        );
      }
    ),
  maximumDiscountAmount: yup
    .number()
    .typeError('The field cannot be left blank.')
    .required('The field cannot be left blank.')
    .test(
      'greaterThanZero',
      'Value must be greater than 0, with up to 2 decimal places',
      (value) => {
        return !!(
          parseFloat(value) > 0 &&
          //  &&
          // parseFloat(value) <= 20000
          greaterThanZeroRegExp?.exec(value)
        );
      }
    ),
  isActive: yup.boolean().required('isActive is required'),
  isPromoCode: yup.boolean().required('Has Promo-Code is required'),
  remarks: yup
    .string()
    .notRequired()
    .max(500, 'Remarks can not be more than 500 characters'),
  resourcePath: yup
    .string()
    .max(2000, 'Blog Resource Path should be less than 2000 characters')
    .notRequired(),
  externalLink: yup
    .string()
    .url('Please input valid url')
    .max(2000, 'External Link should be less than 2000 characters')
    .notRequired()
});

const DynamicDiscount = () => {
  const [discountForUpdateId, setDiscountForUpdateId] = useState(null);
  const [openPromoModal, setOpenPromoModal] = useState(false);
  const [idForUpdate, setIdForUpdate] = useState(null);

  // page and size for pagination
  const { page, size, searchParam, setPage, setSize, rollbackPageByRecords } =
    useUrlPagination();

  const [activeFields, setActiveFields] = useState({});

  const isFieldActive = (fieldName) => {
    return !!activeFields[fieldName];
  };

  const handleOpenPromoModal = () => setOpenPromoModal(true);
  const handleClosePromoModal = () => setOpenPromoModal(false);

  const toggleActiveField = (fieldName, value = null) => {
    setActiveFields((prev) => ({
      ...prev,
      [fieldName]: value || !activeFields[fieldName]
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
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: dynamicDiscountForUpdate = {} } = {} } = useQuery(
    [`/api/DynamicDiscount/Get/${discountForUpdateId}`],
    {
      enabled: !!discountForUpdateId,
      cacheTime: 0,
      onError: (response) => {
        setDiscountForUpdateId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const dynamicDiscountSchemaWithDates =
    validAndActivationValidationSchemaInject(
      dynamicDiscountSchema,
      dynamicDiscountForUpdate
    );

  const { control, handleSubmit, reset, setValue, setFocus, watch } = useForm({
    mode: 'onChange',
    resolver: yupResolver(dynamicDiscountSchemaWithDates)
  });

  const setFormValues = (data) => {
    reset();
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
      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!dynamicDiscountForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {dynamicDiscountForUpdate?.id ? 'Update ' : 'Add'} Dynamic
              Discount
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="form-validation">
                {/* Name */}
                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label htmlFor="val-name" className="mb-1 ms-4 ps-1">
                      Discount Name<span className="text-danger">&nbsp;*</span>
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
                    <label
                      htmlFor="val-discountCode"
                      className="mb-1 ms-4 ps-1">
                      Discount Code<span className="text-danger">&nbsp;*</span>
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
                      Description<span className="text-danger">&nbsp;*</span>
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
                      {showSubmitButtonText({
                        id: dynamicDiscountForUpdate?.id,
                        updateLoading: discountUpdateLoading,
                        createLoading: isDiscountSubmissionLoading
                      })}
                    </button>
                    {!!dynamicDiscountForUpdate?.id && (
                      <button
                        type="button"
                        className="btn btn-info"
                        onClick={() => handleReset(!discountForUpdateId)}>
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
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Dynamic Discount List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <DynamicDiscountTable
                handleOpenPromoModal={handleOpenPromoModal}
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
                setIdForUpdate={setIdForUpdate}
                refetch={refetchAllDynamicDiscounts}
                discountForUpdateId={discountForUpdateId}
                handleDuplicate={handleDuplicate}
              />

              <PromoCodeModal
                setIdForUpdate={setIdForUpdate}
                updateId={idForUpdate}
                openPromoModal={openPromoModal}
                handleClosePromoModal={handleClosePromoModal}
              />
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default DynamicDiscount;
