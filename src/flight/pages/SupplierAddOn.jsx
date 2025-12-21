import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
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

const SupplierAddOn = () => {
  const [supplierAddOnId, setSupplierAddOnId] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //Supplier Add On create schema
  const supplierAddOnSchema = yup
    .object()
    .shape({
      supplierId: yup
        .number()
        .typeError('Please select a Supplier')
        .required('Please select a Supplier'),
      addOnType: yup
        .number()
        .typeError('Please select a Add On Type')
        .required('Please select a Add On Type'),
      code: yup
        .string()
        .trim()
        .required('Code is required')
        .max(50, 'Code should not be more than 50 characters')
        .matches(
          /^[a-zA-Z0-9]+$/,
          'Code should not contain special characters'
        ),
      shortDescription: yup
        .string()
        .trim()
        .required('Shrot Description is required')
        .max(500, 'Shrot Description should not be more than 500 characters'),
      fullDescription: yup
        .string()
        .trim()
        .required('Full Description is required')
        .max(1000, 'Full Description should not be more than 1000 characters'),
      amount: yup
        .number()
        .typeError('Please enter a valid amount')
        .required('Amount is required')
    })
    .required();

  // supplier ad on submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(supplierAddOnSchema)
  });

  // supplier ad on List Query
  const {
    data: { data: allSupplierAddOn = {} } = {},
    isLoading: allSupplierAddOnLoading,
    refetch
  } = useQuery(
    [
      `/api/SupplierAddOn/GetAll?Code=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // get single supplier ad on config
  const { refetch: singleRefetch } = useQuery(
    [`/api/SupplierAddOn/Get/${supplierAddOnId}`, supplierAddOnId],
    {
      enabled: !!supplierAddOnId,
      onSuccess: ({ data = {} }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setSupplierAddOnId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // get all common supplier
  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForSuppliers'
  ]);

  const { data: { data: addOns = [] } = {} } = useQuery([
    '/api/SupplierAddOn/DropdownForAddOnTypes'
  ]);

  // Post Mutation
  const { mutate: createMutation, isLoading: createMutationLoading } =
    useFlightCreate({
      endpoint: '/api/SupplierAddOn/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateMuatationLoading } =
    useFlightUpdate({
      endpoint: '/api/SupplierAddOn/Update',
      onSuccess: () => {
        setSupplierAddOnId();
        refetch();
        reset();
      }
    });

  const { mutate: deleteMutation, isLoading: deleteMutationLoading } =
    useFlightDelete({
      endpoint: '/api/SupplierAddOn/Delete',
      onSuccess: () => {
        refetch();
      }
    });

  // Form submit handler
  const handleFormSubmit = (data) => {
    if (!supplierAddOnId) {
      createMutation(data);
    } else {
      data.id = supplierAddOnId;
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

  const handleFormReset = () => {
    setSupplierAddOnId(null);
    reset();
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };
  const inputFields = [
    {
      name: 'supplierId',
      label: 'Supplier',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: suppliers
      }
    },
    {
      name: 'addOnType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: addOns
      }
    },
    {
      name: 'code',
      required: true
    },
    {
      name: 'amount',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'shortDescription',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
      }
    },
    {
      name: 'fullDescription',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 3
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

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'supplierName'
    },
    {
      field: 'addOnTypeName'
    },
    {
      field: 'code'
    },
    {
      field: 'amount'
    },
    {
      field: 'shortDescription'
    },
    {
      field: 'fullDescription'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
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
                disabled={supplierAddOnId === row?.id}
                onClick={() => setSupplierAddOnId(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={AdminComponentCode.Delete}>
              <button
                onClick={() => handleDelete(row?.id)}
                className="btn btn-danger shadow btn-xs sharp"
                title="Delete"
                disabled={deleteMutationLoading}>
                <i className="fas fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Supplier Add On" motherMenu="Add Ons" />
      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}
            isUpdating={supplierAddOnId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {supplierAddOnId ? 'Update' : 'Create'} Supplier Add On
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
                      isLoading={
                        createMutationLoading || updateMuatationLoading
                      }
                      onFormReset={() => {
                        reset();
                        setSupplierAddOnId(null);
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!supplierAddOnId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.View}>
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">Supplier Add On List</h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Enter Code" />
                  </div>
                </div>
              </div>

              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={allSupplierAddOn?.data}
                  tableLoading={allSupplierAddOnLoading}
                />

                <TablePagination
                  totalPages={allSupplierAddOn?.totalPages}
                  totalRecords={allSupplierAddOn?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default SupplierAddOn;
