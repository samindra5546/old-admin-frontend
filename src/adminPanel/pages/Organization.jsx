import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const Organization = () => {
  const [organizationIdForUpdate, setOrganizationIdForUpdate] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    name: ''
  };

  //#region Organization Forms
  const organizationSchema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Organization name required')
        .max(200, 'Organization name should be less than 200 characters')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    organizationSchema,
    defaultValues
  );

  const formInputs = [
    {
      name: 'name',
      label: 'Organization Name',
      required: true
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

  //#region Organization Queries
  const {
    data: { data: allOrganization = {} } = {},
    isLoading: allOrganizationSupplierLoading,
    refetch: allOrganizationRefetch
  } = useQuery(
    [
      `/api/Organization/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: organizationForUpdate = {} } = {} } = useQuery(
    [`/api/Organization/Get/${organizationIdForUpdate?.id}`],
    {
      enabled: !!organizationIdForUpdate?.id,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setOrganizationIdForUpdate('');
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
      headerName: 'Organization Name'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={organizationIdForUpdate?.id === row?.id}
                onClick={() => setOrganizationIdForUpdate(row)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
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

  //#region Organization Mutations
  const {
    mutate: organizationCreateMutation,
    isLoading: organizationCreateLoading
  } = useAdminPanelCreate({
    endpoint: '/api/Organization/Add',
    onSuccess: () => {
      allOrganizationRefetch();
      reset();
    }
  });

  const {
    mutate: organizationUpdateMutation,
    isLoading: organizationUpdateLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/Organization/Update',
    onSuccess: () => {
      reset();
      setOrganizationIdForUpdate(null);
      allOrganizationRefetch();
    }
  });

  const { mutate: deleteMutation } = useAdminPanelDelete({
    endpoint: '/api/Organization/Delete',
    onSuccess: () => {
      allOrganizationRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (organizationIdForUpdate?.id) {
      data['id'] = organizationIdForUpdate?.id;
      organizationUpdateMutation(data);
    } else {
      organizationCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setOrganizationIdForUpdate(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Organization" motherMenu="Configuration" />

      <FormPermissionWrapper
        addComponentCode={AdminComponentCode.Add}
        updateComponentCode={AdminComponentCode.Update}
        isUpdating={!!organizationIdForUpdate}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {organizationIdForUpdate?.id ? 'Update' : 'Create'} Organization
            </h4>
          </div>
          <div className="card-body">
            <form
              onSubmit={handleSubmit(handleFormSubmit)}
              id="organization-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(organizationForUpdate)}
                isUpdating={!!organizationIdForUpdate?.id}
                isLoading={
                  organizationCreateLoading || organizationUpdateLoading
                }
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Organization List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allOrganization?.data}
              tableLoading={allOrganizationSupplierLoading}
            />

            <TablePagination
              totalPages={allOrganization?.totalPages}
              totalRecords={allOrganization?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default Organization;
