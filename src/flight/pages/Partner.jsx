import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { scrollToForm } from '../../utilities/helperUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const Partner = () => {
  const [partnerId, setPartnerId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const defaultValues = {
    name: '',
    code: '',
    description: '',
    isActive: true
  };

  //#region Partner Forms
  const schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Name required')
        .max(50, 'Name should be less than 50 characters'),
      code: yup
        .string()
        .trim()
        .required('Code is required')
        .max(15, 'Code should be less than 15 characters'),
      description: yup
        .string()
        .trim()
        .max(250, 'Description should be less than 250 characters')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } = useValidatedForm(
    schema,
    defaultValues
  );

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'code',
      required: true,
      inputProps: {
        readOnly: !!partnerId
      }
    },
    {
      name: 'description',
      controller: TextAreaInputController,
      inputProps: { rowNumber: 3 }
    },
    {
      name: 'isActive',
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

  //#region Partner Queries
  const {
    data: { data: allPartners = {} } = {},
    isLoading: partnerLoading,
    refetch
  } = useQuery(
    [
      `/api/Partner/GetAll?PageNumber=${page}&PageSize=${size}&SearchText=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singlePartner = {} } = {} } = useQuery(
    [`/api/Partner/Get/${partnerId}`],
    {
      enabled: !!partnerId,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setPartnerId('');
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
      headerName: 'Partner Name'
    },
    {
      field: 'code'
    },
    {
      field: 'description'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ row }) =>
        row?.isActive ? (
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
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={partnerId === row?.id}
                onClick={() => setPartnerId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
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

  //#region Partner Mutations
  const { mutate: createMutation, isLoading: createLoading } = useFlightCreate({
    endpoint: '/api/Partner/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  const { mutate: updateMutation, isLoading: updateLoading } = useFlightUpdate({
    endpoint: '/api/Partner/Update',
    onSuccess: () => {
      reset();
      setPartnerId(null);
      refetch();
    }
  });

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/Partner/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (partnerId) {
      data['id'] = partnerId;
      updateMutation(data);
    } else {
      createMutation(data);
    }
  };

  const handleFormReset = () => {
    setPartnerId(null);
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
      <PageTitle activeMenu="Partner" motherMenu="Discount Setup" />

      <FormPermissionWrapper
        addComponentCode={FlightComponentCode.Add}
        updateComponentCode={FlightComponentCode.Update}
        isUpdating={!!partnerId}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {partnerId ? 'Update' : 'Create'} Partner
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)} id="partner-form">
              <SimpleFormBuilder control={control} formInputs={formInputs} />
              <SimpleFormActions
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(singlePartner)}
                isUpdating={!!partnerId}
                isLoading={createLoading || updateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={FlightComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Partner List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Name or Code" />
              </div>
            </div>
          </div>

          <div className="card-body">
            <SimpleTableBuilder
              columns={tableColumns}
              data={allPartners?.data}
              tableLoading={partnerLoading}
            />

            <TablePagination
              totalPages={allPartners?.totalPages}
              totalRecords={allPartners?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default Partner;
