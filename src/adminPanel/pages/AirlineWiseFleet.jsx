import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const AirlineWiseFleet = () => {
  const [fleetId, setFleetId] = useState('');
  const { airlinePageId } = useParams();
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    aircraftModel: '',
    numberOfAircraft: null,
    isActive: true
  };

  const schema = yup
    .object()
    .shape({
      aircraftModel: yup
        .string()
        .trim()
        .required('Aircraft Model required')
        .max(200, 'Aircraft Model should be less than 200 characters'),
      numberOfAircraft: validateNumber()
        .required('Number of Aircraft is Required')
        .integer('Number of Aircraft must be an integer')
        .min(1, 'Number of Aircraft should be at least 1')
        .max(99999, 'Number of Aircraft should not more than 5 digits')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    schema,
    defaultValues
  );

  const formInputs = [
    {
      name: 'aircraftModel',
      required: true
    },
    {
      name: 'numberOfAircraft',
      required: true,
      inputProps: { type: 'number' }
    },
    {
      name: 'isActive',
      label: 'Status',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Active',
        inactiveText: 'Inactive'
      }
    }
  ];

  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus(formInputs[0].name);
    scrollToForm();
  };

  const {
    data: { data: allData = {} } = {},
    isLoading: allDataLoading,
    refetch: allDataRefetch
  } = useQuery(
    [
      `/api/AirlineWiseFleet/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}&AirlinePageId=${airlinePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AirlineWiseFleet/Get/${fleetId}`],
    {
      enabled: !!fleetId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setFleetId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'airlineName'
    },
    {
      field: 'aircraftModel'
    },
    {
      field: 'numberOfAircraft'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={AdminComponentCode.AirlineWiseFleetUpdate}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={fleetId === row?.id}
                onClick={() => setFleetId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  const { mutate: createMutation, isLoading: createLoading } =
    useAdminPanelCreate({
      endpoint: '/api/AirlineWiseFleet/Add',
      isMultiPart: true,
      onSuccess: () => {
        allDataRefetch();
        reset();
      }
    });

  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/AirlineWiseFleet/Update',
      isMultiPart: true,
      onSuccess: () => {
        reset();
        setFleetId(null);
        allDataRefetch();
      }
    });

  const handleFormSubmit = (data) => {
    if (fleetId) {
      data['id'] = fleetId;
      updateMutation({ ...data, airlinePageId: airlinePageId });
    } else {
      createMutation({ ...data, airlinePageId: airlinePageId });
    }
  };

  const handleFormReset = () => {
    setFleetId(null);
    reset();
  };

  return (
    <div>
      <PageTitle
        activeMenu="Airline Wise Fleet"
        motherMenu="Airline Wise Page Setup"
        isBack
      />

      <FormPermissionWrapper
        addComponentCode={AdminComponentCode.AirlineWiseFleetAdd}
        updateComponentCode={AdminComponentCode.AirlineWiseFleetUpdate}
        isUpdating={!!fleetId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {fleetId ? 'Update' : 'Create'} Airline Wise Fleet
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)} id="fleet-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(singleData)}
                isUpdating={!!fleetId}
                isLoading={createLoading || updateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper
        componentCode={AdminComponentCode.AirlineWiseFleetView}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Airline Wise Fleet List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Aircraft Model" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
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
  );
};

export default AirlineWiseFleet;
