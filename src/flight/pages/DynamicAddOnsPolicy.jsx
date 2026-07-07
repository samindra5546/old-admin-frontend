import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextInputController from '../../common/components/FormComponents/TextInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { convertToTitleCase, scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../components/Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../components/Common/TripDetailsRemarksStatus';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifySuccess } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import {
  min1Max16TwoDigitAfterDecimalPointRegExp,
  showSubmitButtonText,
  twoDigitAfterDecimalPointRegExp
} from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';

const FLAG_TYPES = ['None', 'All', 'Only', 'AllExcept'];
const REQUIRED_FLAG_TYPES = ['Only', 'AllExcept'];

const DynamicAddOnsPolicy = () => {
  const [addOnsId, setAddOnsId] = useState(null);

  //.........getting Type data.........//data?.discountType
  const { data: { data: markupType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForDiscountTypes'
  ]);

  // page and size for pagination
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const [activeFields, setActiveFields] = useState({});

  const isFieldActive = (fieldName) => {
    return !!activeFields[fieldName];
  };

  const toggleActiveField = (fieldName, value = null) => {
    setActiveFields((prev) => ({
      ...prev,
      [fieldName]: value || !activeFields[fieldName]
    }));
  };

  const { data: { data: ancillaries = [] } = {} } = useQuery([
    '/api/DynamicAddOnPolicy/DropdownForaddOnTypes'
  ]);

  const {
    refetch: refetchAllDynamicAddOnPolicies,
    isLoading: isAllDynamicAddOnPoliciesLoading,
    data: { data: allAddOns = {} } = {}
  } = useQuery(
    [
      `/api/DynamicAddOnPolicy/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/DynamicAddOnPolicy/Get/${addOnsId}`],
    {
      enabled: !!addOnsId,
      cacheTime: 0,
      onError: (response) => {
        setAddOnsId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // schema
  const schema = yup.object().shape({
    name: yup
      .string()
      .required('Name is required')
      .max(200, 'Name can not be more than 200 characters'),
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
    addOnTypes: yup.array().min(1, 'Ancillary Types are required'),
    supplierId: validateNumber().required('Supplier is required'),
    tripTypes: yup.array().min(1, 'Trip types are required'),
    cabinClasses: yup.array().min(1, 'Cabin classes are required'),
    markupValue: yup
      .string()
      .trim()
      .notRequired()
      .test('isValue', 'Please select markup type', (value, context) => {
        const { markupType } = context.parent;

        // If both markupType and markupValue are empty, no error
        if (!markupType && !value) return true;

        // If value exists but markupType not selected, show error
        if (!markupType && value) return false;

        return true;
      })
      .test(
        'greaterThanZero',
        'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
        (value, context) => {
          const { markupType } = context.parent;

          if (markupType === 'P') {
            if (!value) return false;

            return !!(
              parseFloat(value) > 0 &&
              parseFloat(value) < 100 &&
              twoDigitAfterDecimalPointRegExp?.exec(value)
            );
          }

          return true;
        }
      )
      .test(
        '2DigitAndMax16Num',
        'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
        (value, context) => {
          const { markupType } = context.parent;

          if (markupType === 'F') {
            if (!value) return false;

            return !!min1Max16TwoDigitAfterDecimalPointRegExp?.exec(value);
          }

          return true;
        }
      ),
    isActive: yup.boolean().required('isActive is required'),
    remarks: yup
      .string()
      .notRequired()
      .max(500, 'Remarks can not be more than 500 characters')
  });

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    watch,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    clearErrors('markupValue');
  }, [watch('markupType')]);

  const setFormValues = (data) => {
    reset();
    const newFormValues = data ?? singleData;
    setActiveFields({
      'airlines-switch': Boolean(newFormValues?.airlineFlag !== 'None')
    });

    Object.entries(newFormValues).forEach(([key, value]) => {
      setValue(key, value);
    });

    setFocus('name');
    scrollToForm();
  };

  useEffect(() => {
    if (singleData.id) {
      setFormValues();
    }
  }, [singleData]);

  const { mutate: markupSubmission, isLoading: isMarkupSubmissionLoading } =
    useFlightCreate({
      endpoint: '/api/DynamicAddOnPolicy/Add',
      onSuccess: () => {
        refetchAllDynamicAddOnPolicies();
        handleReset();
      }
    });

  const { mutate: markupUpdate, isLoading: markupUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/DynamicAddOnPolicy/Update',
      onSuccess: () => {
        refetchAllDynamicAddOnPolicies();
        handleReset();
      }
    });

  const handleFormSubmit = (payload) => {
    if (singleData?.id) {
      payload['id'] = singleData?.id;
      markupUpdate(payload);
    } else {
      markupSubmission(payload);
    }
  };

  const handleReset = (clearForm = true) => {
    if (clearForm) {
      reset();
      setActiveFields({});
      setAddOnsId(null);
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
      } = await flightAPI.get(`/api/DynamicAddOnPolicy/Get/${duplicateId}`);

      // eslint-disable-next-line no-unused-vars
      const { id, ...newData } = data;
      newData.name = `${newData.name} - copy`;
      notifySuccess('Copied');
      setAddOnsId(null);
      setFormValues(newData);
    } catch (error) {
      handleOnErrorValidationMessage(error);
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name',
      headerName: 'Dynamic Add Ons Policy Name'
    },
    {
      field: 'supplierName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'addOnTypes',
      renderCell: ({ value }) => {
        return <span>{value?.map((a) => a)?.join(', ')}</span>;
      }
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) =>
        value ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )
    },
    {
      field: 'actions',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => setAddOnsId(row?.id)}
              disabled={addOnsId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <button
            title="Click to copy and create"
            onClick={() => handleDuplicate(row?.id)}
            className="btn btn-warning shadow btn-xs sharp me-1">
            <i className="fa-solid fa-copy"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <div>
      <PageTitle motherMenu="Add Ons" activeMenu="Dynamic Add Ons Policy" />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode?.Add}
        updateComponentCode={FlightComponentCode?.Update}
        isUpdating={!!singleData?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Add Dynamic Add Ons Policy</h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="form-validation">
                {/* Name */}
                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label htmlFor="input-name" className="mb-1 ms-4 ps-1">
                      Name
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <TextInputController
                      control={control}
                      name="name"
                      placeholder={'Enter Dynamic Add Ons Policy Name'}
                    />
                  </div>
                </div>

                <TripDetailsInputs
                  control={control}
                  toggleActiveField={toggleActiveField}
                  isFieldActive={isFieldActive}
                />

                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label
                      htmlFor="input-addOnTypes"
                      className="mb-1 ms-4 ps-1">
                      Add On Type
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <ReactSelectInputController
                      control={control}
                      name="addOnTypes"
                      options={ancillaries}
                      isMulti
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label
                      htmlFor="input-hasPreBooking"
                      className="mb-1 ms-4 ps-1">
                      Has Pre Booking
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <SwitchInputController
                      control={control}
                      name="hasPreBooking"
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label
                      htmlFor="input-hasPostBooking"
                      className="mb-1 ms-4 ps-1">
                      Has Post Booking
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <SwitchInputController
                      control={control}
                      name="hasPostBooking"
                    />
                  </div>
                </div>
                
                <div className="form-group mb-3 row"> </div>
                {/* markup type and markup value */}
                <div className="form-group mb-3 row">
                  {/* type  */}
                  <div className="col-6 row">
                    <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                      <label
                        htmlFor="input-addOnTypes"
                        className="mb-1 ms-4 ps-1">
                        Markup Type
                      </label>
                    </div>
                    <div className="col-lg-8">
                      <SelectInputController
                        control={control}
                        name="markupType"
                        options={markupType}
                      />
                    </div>
                  </div>

                  {/* value */}
                  <div className="col-6 row">
                    <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                      <label
                        htmlFor="input-addOnTypes"
                        className="mb-1 ms-4 ps-1">
                        Markup Value
                      </label>
                    </div>
                    <div className="col-lg-8">
                      <TextInputController
                        control={control}
                        name="markupValue"
                      />
                    </div>
                  </div>
                </div>

                <hr />

                <TripDetailsRemarksStatus
                  control={control}
                  watch={watch}
                  updateHanderData={singleData}
                />

                {/* actions */}
                <div className="form-group mb-3 row gap-2">
                  <div className="col-lg-10 ms-auto d-flex gap-1">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={
                        isMarkupSubmissionLoading || markupUpdateLoading
                      }>
                      {showSubmitButtonText({
                        id: singleData?.id,
                        createLoading: isMarkupSubmissionLoading,
                        updateLoading: markupUpdateLoading
                      })}
                    </button>
                    {!!singleData?.id && (
                      <button
                        type="button"
                        className="btn btn-info"
                        onClick={() => handleReset(!addOnsId)}>
                        Reset
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleReset(true)}>
                      {singleData?.id ? 'Cancel' : 'Reset'}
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
              <h4 className="card-title">Dynamic Add Ons Policy List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <SimpleTableBuilder
                columns={columns}
                data={allAddOns?.data}
                dataLoading={isAllDynamicAddOnPoliciesLoading}
              />

              <TablePagination
                totalPages={allAddOns?.totalPages}
                totalRecords={allAddOns?.totalRecords}
              />
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default DynamicAddOnsPolicy;
