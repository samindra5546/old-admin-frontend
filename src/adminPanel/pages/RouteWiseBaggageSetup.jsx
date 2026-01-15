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
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const RouteWiseBaggageSetup = () => {
  const [baggageId, setBaggageId] = useState('');
  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const { routePageId } = useParams();

  const defaultValues = {
    isActive: true
  };

  const schema = yup
    .object()
    .shape({
      cabinBaggageUnit: yup
        .string()
        .trim()
        .required('Cabin Baggage Unit is required'),
      checkInBaggageUnit: yup
        .string()
        .trim()
        .required('Cabin Baggage Unit is required'),
      cabinBaggage: validateNumber().required('Cabin Baggage is required'),
      checkInBaggage: validateNumber().required('Check In Baggage is required'),
      slugId: yup
        .number()
        .typeError('Please select a Slug')
        .required('Please select a Slug'),
      airlineId: yup
        .number()
        .typeError('Please select an Airline')
        .required('Please select an Airline')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const {
    data: { data: allBaggages = {} } = {},
    isLoading: allBaggagesLoading,
    refetch
  } = useQuery(
    [
      `/api/Baggages/GetAll?PageNumber=${page}&PageSize=${size}&SlugId=${routePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { refetch: singleRefetch } = useQuery(
    [`/api/Baggages/Get/${baggageId}`, baggageId],
    {
      enabled: !!baggageId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setBaggageId('');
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

  const { data: { data: units = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForUnits'
  ]);

  // Post Mutation
  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Baggages/Add',
      onSuccess: () => {
        refetch();
        reset({ ...defaultValues });
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Baggages/Update',
      onSuccess: () => {
        setBaggageId();
        refetch();
        reset({ ...defaultValues });
      }
    });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/Baggages/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!baggageId) {
      createMutation(data);
    } else {
      data.id = baggageId;
      updateMutation(data);
    }
  };

  const setFormValue = (data) => {
    reset();
    inputFields.forEach(({ name }) => {
      setValue(name, data[name]);
    });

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
      name: 'airlineId',
      label: 'Airline',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airlines
      }
    },
    {
      name: 'cabinBaggage',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'checkInBaggage',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'cabinBaggageUnit',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: units
      }
    },
    {
      name: 'checkInBaggageUnit',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: units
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
      field: 'cabinBaggage',
      renderCell: ({ value, row }) => `${value} ${row.cabinBaggageUnit}`
    },
    {
      field: 'checkInBaggage',
      renderCell: ({ value, row }) => `${value} ${row.checkInBaggageUnit}`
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
            componentCode={AdminComponentCode.RouteWiseBaggageSetupUpdate}>
            <button
              onClick={() => setBaggageId(row?.id)}
              disabled={baggageId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseBaggageSetupDelete}>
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
        activeMenu="Route Wise Baggage Setup"
        motherMenu="Route Wise Page"
        isBack
      />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.RouteWiseBaggageSetupAdd}
            updateComponentCode={AdminComponentCode.RouteWiseBaggageSetupUpdate}
            isUpdating={baggageId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {baggageId ? 'Update' : 'Create'} Route Wise Baggage Setup
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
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
                        setBaggageId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!baggageId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            permissionCode={AdminComponentCode.RouteWiseBaggageSetupView}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Route Wise Baggage Setup List</h4>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={allBaggages?.data}
                  tableLoading={allBaggagesLoading}
                />

                <TablePagination
                  totalPages={allBaggages?.totalPages}
                  totalRecords={allBaggages?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseBaggageSetup;
