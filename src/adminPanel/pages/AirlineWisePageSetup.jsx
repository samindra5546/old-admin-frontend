import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import FormInputLabel from '../../common/components/FormComponents/FormInputLabel';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import RichTextEditorController from '../../common/components/FormComponents/RichTextEditorController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { detectUnsafeHtml } from '../../flight/helpers/utilities';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import {
  validateEditor,
  validateNumber
} from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const AirlineWisePageSetup = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [airlineId, setAirlineId] = useState(null);

  const {
    refetch,
    isLoading: allDataLoading,
    data: { data: allData = {} } = {}
  } = useQuery(
    [
      `/api/AirlinePage/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: airlines = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForTopAirlines`
  ]);

  const { data: { data: airports = [] } = {} } = useQuery([
    `/api/CommonDropdown/DropdownForAirportWithCities`
  ]);

  // getting single Airline Wise Page Setup data
  const { refetch: singleRefetch } = useQuery(
    [`/api/AirlinePage/Get/${airlineId}`],
    {
      enabled: !!airlineId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setAirlineId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addMutation, isLoading: addLoading } = useAdminPanelCreate({
    endpoint: '/api/AirlinePage/Add',
    isMultiPart: true,
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlinePage/Update',
      isMultiPart: true,
      onSuccess: () => {
        setAirlineId(null);
        refetch();
        reset();
      }
    });

  // Airline Wise Page Setup validation schema
  const baseSchema = yup
    .object()
    .shape({
      topAirlineId: validateNumber().required('Airline is Required'),
      hubAirportId: validateNumber().required('Hub Airport is Required'),
      title: yup
        .string()
        .trim()
        .required('Title is Required')
        .max(200, 'Title must be at most 200 characters'),
      contactDetails: yup
        .string()
        .trim()
        .required('Contact Details is Required')
        .max(500, 'Contact Details must be at most 500 characters'),
      websiteUrl: yup
        .string()
        .trim()
        .required('Website URL is Required')
        .max(200, 'Website URL must be at most 200 characters'),
      iataCode: yup
        .string()
        .trim()
        .required('IATA Code is Required')
        .max(3, 'IATA Code must not exceed 3 characters')
        .matches(/^[A-Z0-9]*$/, 'IATA Code must be uppercase letters'),
      icaoCode: yup
        .string()
        .trim()
        .required('ICAO Code is Required')
        .max(4, 'ICAO Code must not exceed 4 characters')
        .matches(/^[A-Z]*$/, 'ICAO Code must be uppercase letters'),
      fleetSize: validateNumber()
        .required('Fleet Size is Required')
        .min(1, 'Fleet Size must be positive number'),
      foundedYear: yup.string().trim().required('Founded Year is Required'),
      // .length(4, 'Founded Year must be 4 digits'),
      destinationDetails: yup
        .string()
        .trim()
        .required('Destination Details is Required')
        .max(200, 'Destination Details must be at most 200 characters'),
      description: validateEditor('Description'),
      address: yup
        .string()
        .trim()
        .required('Address is Required')
        .max(500, 'Address must be at most 500 characters'),
      metaTitle: yup
        .string()
        .trim()
        .max(200, 'Meta Title must be at most 200 characters')
        .nullable(),
      metaDescription: yup
        .string()
        .trim()
        .max(2000, 'Meta Description must be at most 2000 characters')
        .nullable()
    })
    .required();

  const addSchema = baseSchema
    .shape({
      heroImageFileName: yup
        .mixed()
        .required('Hero Image is required')
        .test('fileSize', 'Maximum file size 2MB', (value) => {
          return value?.size <= 2 * 1024 * 1024;
        }),
      metaImageFileName: yup.lazy((value) => {
        if (value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .notRequired();
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  const updateSchema = baseSchema
    .shape({
      heroImageFileName: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Hero Image is required');
        } else {
          return yup.string().notRequired();
        }
      }),
      metaImageFileName: yup.lazy((value) => {
        if (value && typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .notRequired();
        } else {
          return yup.string().notRequired();
        }
      })
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(airlineId ? updateSchema : addSchema)
  });

  const formSubmitHandler = (data) => {
    if (detectUnsafeHtml(data.description)) return;

    const playLoad = {
      ...data,
      heroImageFileName:
        typeof data.heroImageFileName === 'object'
          ? data.heroImageFileName
          : null,
      metaImageFileName:
        typeof data.metaImageFileName === 'object'
          ? data.metaImageFileName
          : null,
      isMetaImageDeleted: !data.metaImageFileName,
      foundedYear: data.foundedYear?.slice(0, 4)
    };

    if (!airlineId) {
      addMutation(playLoad);
    } else {
      updateMutation({
        id: airlineId,
        ...playLoad
      });
    }
  };

  const setFormValues = (data) => {
    reset();

    inputFields.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue('description', data.description);
    setValue('heroImageFileName', data?.heroImageURL || '');
    setValue('metaImageFileName', data?.metaImageURL || '');

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const inputFields = [
    {
      name: 'topAirlineId',
      label: 'Airline',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlines,
        readOnly: !!airlineId
      }
    },
    {
      name: 'hubAirportId',
      label: 'Hub Airport',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airports
      }
    },
    {
      name: 'title',
      required: true
    },
    {
      name: 'contactDetails',
      required: true
    },
    {
      name: 'websiteUrl',
      label: 'Website URL',
      required: true
    },
    {
      name: 'iataCode',
      label: 'IATA Code',
      required: true
    },
    {
      name: 'icaoCode',
      label: 'ICAO Code',
      required: true
    },
    {
      name: 'fleetSize',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'foundedYear',
      required: true,
      controller: DatePickerController,
      inputProps: {
        yearOnly: true
      }
    },
    {
      name: 'destinationDetails',
      required: true
    },
    {
      name: 'metaTitle'
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Is Active',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    },
    {
      name: 'metaDescription',
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },

    {
      name: 'address',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'heroImageFileName',
      label: 'Hero Image',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: '(Recommanded size 1920*800 px)'
      }
    },
    {
      name: 'metaImageFileName',
      label: 'Meta Image',
      controller: ImageInputController
    }
  ];

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'airlineName',
      headerName: 'Airline'
    },
    {
      field: 'slugName'
    },
    {
      field: 'title'
    },
    {
      field: 'contactDetails'
    },
    {
      field: 'heroImageURL',
      headerName: 'Hero Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        )
    },
    {
      field: 'metaImageURL',
      headerName: 'Meta Image',
      renderCell: ({ value }) =>
        value ? (
          <img
            src={value}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        ) : (
          'N/A'
        )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center sticky-col-right',
      bodyClasses: 'w-10 text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setAirlineId(row?.id)}
              title="Edit"
              disabled={airlineId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={
              AdminComponentCode.AirlineWisePopularDestinationView
            }>
            <Link
              to={`/airline-wise-page-setup/${row?.id}/popular-destination`}>
              <button
                title="Airline Wise Popular Destination"
                className="btn btn-danger shadow btn-xs sharp me-1">
                <i className="fa-solid fa-map-location"></i>
              </button>
            </Link>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.AirlineWiseFleetView}>
            <Link to={`/airline-wise-page-setup/${row?.id}/fleet-of-airline`}>
              <button
                title="Airline Wise Fleet"
                className="btn btn-info shadow btn-xs sharp me-1">
                <i className="fa-solid fa-plane-departure"></i>
              </button>
            </Link>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.AirlineWiseBaggageAllowanceView}>
            <Link to={`/airline-wise-page-setup/${row?.id}/baggage-allowance`}>
              <button
                title="Airline Wise Baggage Allowance"
                className="btn btn-secondary shadow btn-xs sharp me-1">
                <i className="fa-solid fa-suitcase-rolling"></i>
              </button>
            </Link>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.AirlineWiseFlightFacilityView}>
            <Link to={`/airline-wise-page-setup/${row?.id}/flight-facility`}>
              <button
                title="Airline Wise Flight Facility"
                className="btn shadow btn-xs sharp me-1"
                style={{ backgroundColor: '#2ba81b', color: 'white' }}>
                <i className="fa-solid fa-plane-circle-check"></i>
              </button>
            </Link>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.AirlineWiseSeatClassView}>
            <Link to={`/airline-wise-page-setup/${row?.id}/seat-class`}>
              <button
                title="Airline Wise Seat Class"
                className="btn btn-secondary shadow btn-xs sharp me-1">
                <i className="fa-solid fa-chair"></i>
              </button>
            </Link>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.AirlineWiseFlightView}>
            <Link to={`/airline-wise-page-setup/${row?.id}/flight`}>
              <button
                title="Airline Wise Flight"
                className="btn btn-info shadow btn-xs sharp me-1">
                <i className="fa-solid fa-plane"></i>
              </button>
            </Link>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.AirlineWiseFlightScheduleView}>
            <Link to={`/airline-wise-page-setup/${row?.id}/flight-schedule`}>
              <button
                title="Airline Wise Flight Schedule"
                className="btn btn-danger shadow btn-xs sharp me-1">
                <i className="fa-solid fa-calendar-days"></i>
              </button>
            </Link>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airline Wise Page Setup"
        motherMenu="Route Wise Page"
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={airlineId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {airlineId ? 'Update' : 'Create'} Airline Wise Page Setup
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(formSubmitHandler)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />
                    <div className="row form-group">
                      <div className="col-xl-12">
                        {/* description */}
                        <div className="form-group mb-3 row">
                          <div className="col-xl-2">
                            <FormInputLabel
                              label={'Description'}
                              inputName={'description'}
                              required
                            />
                          </div>
                          <div className="col-xl-9 ps-1">
                            <RichTextEditorController
                              minHeight="400"
                              control={control}
                              name="description"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={addLoading || updateLoading}
                      onFormReset={() => {
                        reset();
                        setAirlineId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!airlineId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Airline Wise Page Setup List</h4>
                <TableSearchBar placeholderText="Search with Airline Code(Ex: EK)" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={allData?.data}
                  tableLoading={allDataLoading}
                />

                <TablePagination
                  totalPages={allData?.totalPages}
                  totalRecords={allData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default AirlineWisePageSetup;
