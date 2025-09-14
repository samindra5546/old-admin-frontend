import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { SecurityComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import copyToClipboard from '../../flight/helpers/copyToClipboard';
import {
  defaultConfirmation,
  deleteConfirmation
} from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useSecurityCreate from '../hooks/useSecurityCreate';
import useSecurityDelete from '../hooks/useSecurityDelete';
import useSecurityUpdate from '../hooks/useSecurityUpdate';

const APIConsumer = () => {
  const [consumerId, setConsumerId] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region consumer Forms
  const consumerSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('API Consumer name required')
        .max(200, 'API Consumer name should be less than 200 characters'),
      tokenExpirationMinutes: yup
        .number()
        .typeError('Token Expiration Minutes should be number')
        .required('Token Expiration Minutes is required')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(consumerSchema);

  const formInputs = [
    {
      name: 'name',
      label: 'API Consumer Name',
      required: true
    },
    {
      name: 'tokenExpirationMinutes',
      required: true,
      inputProps: {
        type: 'number'
      }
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
  //#endregion

  //#region consumer Queries
  const {
    data: { data: allConsumers = {} } = {},
    isLoading: allConsumerLoading,
    refetch: allConsumerRefetch
  } = useQuery(
    [
      `/api/ApiConsumer/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: consumerForUpdate = {} } = {} } = useQuery(
    [`/api/ApiConsumer/Get/${consumerId}`],
    {
      enabled: !!consumerId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setConsumerId(null);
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
      field: 'name',
      headerName: 'Consumer Name'
    },
    {
      field: 'tokenExpirationMinutes'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => (
        <span className={value ? '' : 'text-danger'}>
          {value ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={SecurityComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={consumerId === row?.id}
                onClick={() => setConsumerId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <button
              title="Click to copy API Key"
              onClick={() => copyToClipboard(row?.apiKey)}
              className="btn btn-secondary shadow btn-xs sharp me-1">
              <i className="fa-solid fa-copy"></i>
            </button>
            <PermissionWrapper componentCode={SecurityComponentCode.GetApiKey}>
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                title="Refresh API Key"
                disabled={consumerId === row?.id}
                onClick={() => handleApiConsumerKeyUpdate(row?.id)}>
                <i className="fa-solid fa-arrows-rotate"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={SecurityComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete">
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region consumer Mutations
  const { mutate: consumerCreateMutation, isLoading: consumerCreateLoading } =
    useSecurityCreate({
      endpoint: '/api/ApiConsumer/Add',
      onSuccess: () => {
        allConsumerRefetch();
        reset();
      }
    });

  const { mutate: consumerUpdateMutation, isLoading: consumerUpdateLoading } =
    useSecurityUpdate({
      endpoint: '/api/ApiConsumer/Update',
      onSuccess: () => {
        reset();
        setConsumerId(null);
        allConsumerRefetch();
      }
    });

  const { mutate: deleteMutation } = useSecurityDelete({
    endpoint: 'api/ApiConsumer/Delete',
    onSuccess: () => {
      allConsumerRefetch();
    }
  });

  const { mutate: updateApiKeyMutation } = useSecurityUpdate({
    endpoint: 'api/ApiConsumer/GetApiKey',
    onSuccess: () => {
      allConsumerRefetch();
    }
  });

  const updateApiKey = (id) => {
    updateApiKeyMutation({
      id: id
    });
  };

  const handleFormSubmit = (data) => {
    if (consumerId) {
      data['id'] = consumerId;
      consumerUpdateMutation(data);
    } else {
      consumerCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setConsumerId(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  const handleApiConsumerKeyUpdate = async (id) => {
    if (!id) return;

    const { isConfirmed } = await defaultConfirmation(
      'Are you sure to refresh API Key',
      'Yes',
      'No'
    );
    if (!isConfirmed) return;
    updateApiKey(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="API Consumer" motherMenu="Configuration" />

      <FormPermissionWrapper
        addComponentCode={SecurityComponentCode.Add}
        updateComponentCode={SecurityComponentCode.Update}
        isUpdating={!!consumerId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {consumerId ? 'Update' : 'Create'} API Consumer
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)} id="consumer-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(consumerForUpdate)}
                isUpdating={!!consumerId}
                isLoading={consumerCreateLoading || consumerUpdateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={SecurityComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">API Consumer List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allConsumers?.data}
              tableLoading={allConsumerLoading}
            />

            <TablePagination
              totalPages={allConsumers?.totalPages}
              totalRecords={allConsumers?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default APIConsumer;
