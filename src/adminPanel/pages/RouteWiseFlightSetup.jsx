import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TimePickerController from '../../common/components/FormComponents/TimePickerController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const formatDays = (activeDays = []) => {
  if (!activeDays) return 'S · M · T · W · T · F · S';
  const daysArray = Array.isArray(activeDays)
    ? activeDays
    : typeof activeDays === 'string'
      ? activeDays.split(',').map((d) => d.trim())
      : [];

  if (daysArray.length === 0) return 'S · M · T · W · T · F · S';

  const allDays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];
  const shortDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const activeSet = new Set(daysArray);

  return allDays
    .map((day, i) => (activeSet.has(day) ? shortDays[i] : '-'))
    .join(' · ');
};

const RouteWiseFlightSetup = () => {
  const [flightId, setFlightId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const { routePageId } = useParams(0);

  const defaultValues = {
    isFeatured: true,
    isActive: true
  };

  const schema = yup
    .object()
    .shape({
      slugId: yup
        .number()
        .typeError('Please select a Slug')
        .required('Please select a Slug'),
      price: validateNumber().required('Price is required'),
      airlineId: validateNumber().required('Airline is required'),
      days: yup
        .array()
        .nullable()
        .transform((val) => (val === '' ? [] : val)),
      duration: yup.string().trim().required('Duration is required'),
      departureTime: yup.string().trim().required('Departure Time is required'),
      arrivalTime: yup.string().trim().required('Arrival Time is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema),
    defaultValues: {
      ...defaultValues,
      arrivalAirportId: null,
      departureAirportId: null
    }
  });

  const {
    data: { data: allFlights = {} } = {},
    isLoading: allFlightsLoading,
    refetch
  } = useQuery(
    [
      `/api/Flights/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}&SlugId=${routePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { refetch: singleRefetch } = useQuery(
    [`/api/Flights/Get/${flightId}`, flightId],
    {
      enabled: !!flightId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setFlightId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { data: { data: slugs = [] } = {} } = useQuery([
    '/api/Slugs/GetDropdownForSlugs'
  ]);

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/Airline/DropdownForAirlines'
  ]);

  // Post Mutation
  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Flights/Add',
      onSuccess: () => {
        refetch();
        reset({ ...defaultValues });
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Flights/Update',
      onSuccess: () => {
        setFlightId();
        refetch();
        reset({ ...defaultValues });
      }
    });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/Flights/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  // Form submit handler
  const handleFormSubmit = (data) => {
    const payload = { ...data, days: data.days?.map((d) => d.name) };

    if (!flightId) {
      createMutation(payload);
    } else {
      payload.id = flightId;
      updateMutation(payload);
    }
  };

  const setFormValue = (data) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setValue(
      'days',
      data.daysList?.map((d) => ({ id: d, name: d }))
    );

    setFocus(inputFields[0].name);
    scrollToForm();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    reset({ ...defaultValues });
  };

  const inputFields = [
    {
      name: 'slugId',
      label: 'Slug',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: slugs,
        showLabelForSlug: true
      }
    },
    {
      name: 'days',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        options: [
          { id: 'Saturday', name: 'Saturday' },
          { id: 'Sunday', name: 'Sunday' },
          { id: 'Monday', name: 'Monday' },
          { id: 'Tuesday', name: 'Tuesday' },
          { id: 'Wednesday', name: 'Wednesday' },
          { id: 'Thursday', name: 'Thursday' },
          { id: 'Friday', name: 'Friday' }
        ]
      }
    },
    {
      name: 'airlineId',
      label: 'Airline',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airlines
      }
    },
    {
      name: 'duration',
      controller: TimePickerController,
      required: true,
      inputProps: { isSecond: false }
    },
    {
      name: 'departureTime',
      controller: TimePickerController,
      required: true,
      inputProps: { isSecond: false }
    },
    {
      name: 'arrivalTime',
      controller: TimePickerController,
      required: true,
      inputProps: { isSecond: false }
    },
    {
      name: 'price',
      required: true
    },
    {
      name: 'isFeatured',
      switchLabel: 'Is Featured',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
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
      field: 'slugName'
    },
    {
      field: 'airlineName'
    },
    {
      field: 'isFeatured',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          isActive={value}
          activeText="Yes"
          inactiveText="No"
        />
      )
    },
    {
      field: 'departureTime',
      renderCell: ({ value }) => value?.slice(0, 5)
    },
    {
      field: 'departureAirportName'
    },
    {
      field: 'arrivalTime',
      renderCell: ({ value }) => value?.slice(0, 5)
    },
    {
      field: 'arrivalAirportName'
    },
    {
      field: 'duration'
    },
    {
      field: 'days',
      headerName: 'Days (S M T W T F S)',
      renderCell: ({ value }) => <div>{formatDays(value)}</div>
    },
    {
      field: 'price'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      bodyClasses: 'text-center',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseFlightSetupUpdate}>
            <button
              onClick={() => setFlightId(row?.id)}
              disabled={flightId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseFlightSetupDelete}>
            <button
              onClick={() => handleDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Route Wise Flight Setup"
        motherMenu="Route Wise Page"
        isBack
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.RouteWiseFlightSetupAdd}
            updateComponentCode={AdminComponentCode.RouteWiseFlightSetupUpdate}
            isUpdating={flightId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {flightId ? 'Update' : 'Create'} Route Wise Flight Setup
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-validate"
                    onSubmit={handleSubmit(handleFormSubmit)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={createLoading || updateLoading}
                      onFormReset={() => {
                        reset({ ...defaultValues });
                        setFlightId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!flightId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            permissionCode={AdminComponentCode.RouteWiseFlightSetupView}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Route Wise Flight Setup List</h4>
                <TableSearchBar placeholderText="Slug or Airline" />
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={allFlights?.data}
                  tableLoading={allFlightsLoading}
                />

                <TablePagination
                  totalPages={allFlights?.totalPages}
                  totalRecords={allFlights?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseFlightSetup;
