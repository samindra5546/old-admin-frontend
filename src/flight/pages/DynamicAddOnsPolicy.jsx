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
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import TripDetailsInputs from '../components/Common/TripDetailsInputs';
import TripDetailsRemarksStatus from '../components/Common/TripDetailsRemarksStatus';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifySuccess } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { showSubmitButtonText } from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightUpdate from '../hooks/useFlightUpdate';

const schema = yup.object().shape({
  name: yup
    .string()
    .required('Name is required')
    .max(200, 'Name can not be more than 200 characters'),
  airline: validateNumber().required('Airline is required'),
  ancillaryType: validateNumber().required('Anclillary Type is required'),
  suppliers: yup.array().min(1, 'Suppliers are required'),
  tripTypes: yup.array().min(1, 'Trip types are required'),
  cabinClasses: yup.array().min(1, 'Cabin classes are required'),
  isActive: yup.boolean().required('isActive is required'),
  remarks: yup
    .string()
    .notRequired()
    .max(500, 'Remarks can not be more than 500 characters')
});

const DynamicAddOnsPolicy = () => {
  const [addOnsId, setAddOnsId] = useState(null);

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

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const { data: { data: ancillaries = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAncillaryServiceTypes'
  ]);

  const {
    refetch: refetchAllDynamicMarkups,
    isLoading: isAllDynamicMarkupsLoading,
    data: { data: allAddOns = {} } = {}
  } = useQuery(
    [
      `/api/DynamicMarkup/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/DynamicMarkup/Get/${addOnsId}`],
    {
      enabled: !!addOnsId,
      cacheTime: 0,
      onError: (response) => {
        setAddOnsId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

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
      endpoint: '/api/DynamicMarkup/Add',
      onSuccess: () => {
        refetchAllDynamicMarkups();
        handleReset();
      }
    });

  const { mutate: markupUpdate, isLoading: markupUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/DynamicMarkup/Update',
      onSuccess: () => {
        refetchAllDynamicMarkups();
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
      } = await flightAPI.get(`/api/DynamicMarkup/Get/${duplicateId}`);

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
      field: 'suppliers',
      // renderCell: ({ value }) => <div>{value?.map((v) => v)?.join(', ')}</div>
    },
    {
      field: 'tripTypes',
      // renderCell: ({ value }) => <div>{value?.map((v) => v)?.join(', ')}</div>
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

                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label htmlFor="input-airline" className="mb-1 ms-4 ps-1">
                      Airline
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <ReactSelectInputController
                      control={control}
                      name="airline"
                      options={airlines}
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
                      htmlFor="input-anciliaryType"
                      className="mb-1 ms-4 ps-1">
                      Ancillary Type
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <ReactSelectInputController
                      control={control}
                      name="ancillaryType"
                      options={ancillaries}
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
                      options={ancillaries}
                    />
                  </div>
                </div>

                <div className="form-group mb-3 row">
                  <div className="col-lg-3 col-form-label d-flex gap-2 align-items-start">
                    <label
                      htmlFor="input-hasPostTicketing"
                      className="mb-1 ms-4 ps-1">
                      Has Post Ticketing
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                  </div>
                  <div className="col-lg-8">
                    <SwitchInputController
                      control={control}
                      name="hasPostTicketing"
                      options={ancillaries}
                    />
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
                dataLoading={isAllDynamicMarkupsLoading}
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
