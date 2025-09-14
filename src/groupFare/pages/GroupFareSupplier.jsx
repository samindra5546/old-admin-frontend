import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import { GroupFareComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useGroupFareCreate from '../hooks/useGroupFareCreate';
import useGroupFareDelete from '../hooks/useGroupFareDelete';
import useGroupFareUpdate from '../hooks/useGroupFareUpdate';

const GroupFareSupplier = () => {
  const [supplierIdForUpdate, setSupplierIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');

  //#region Group Fare Supplier Forms
  const supplierSchema = yup
    .object()
    .shape({
      commonSupplierId: yup
        .number('Common Supplier is required')
        .required('Common Supplier is required')
        .transform((p, o) => (o === '' ? null : p)),
      remarks: yup
        .string()
        .trim()
        .notRequired()
        .max(200, 'Remarks should not exceed 200 characters')
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(supplierSchema);

  const {
    control: filterControl,
    handleSubmit: filterSubmit,
    reset: filterReset
  } = useForm();

  const {
    data: { data: commonSuppliers = [] } = {},
    isLoading: commonSuppliersLoading
  } = useQuery(['/api/Common/DropdownForCommonSuppliers']);

  const formInputs = [
    {
      name: 'commonSupplierId',
      label: 'Supplier Code & Name',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: commonSuppliers,
        isLoading: commonSuppliersLoading
      }
    },
    {
      name: 'remarks',
      controller: TextAreaInputController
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

  //#region Group Fare Supplier Queries
  const { data: { data: countryOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForCountries'
  ]);

  const { data: { data: supplierTypeOptions = [] } = {} } = useQuery([
    '/api/Common/DropdownForSupplierTypes'
  ]);

  const searchFields = [
    {
      name: 'SupplierCode'
    },
    {
      name: 'SupplierTypeId',
      controller: SelectInputController,
      inputProps: {
        options: supplierTypeOptions
      }
    },
    {
      name: 'CountryId',
      label: 'Country Name',
      controller: ReactSelectInputController,
      inputProps: {
        options: countryOptions
      }
    },
    {
      name: 'ContactPerson'
    }
  ];

  const {
    data: { data: allGroupFareSupplier = {} } = {},
    isLoading: allGroupFareSupplierLoading,
    refetch: allGroupFareSupplierRefetch
  } = useQuery(
    [
      `/api/Supplier/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}&${queryFilters}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const { data: { data: supplierForUpdate = {} } = {} } = useQuery(
    [`/api/Supplier/Get/${supplierIdForUpdate}`],
    {
      enabled: !!supplierIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSupplierIdForUpdate('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'supplierCode'
    },
    {
      field: 'commonSupplierName',
      headerName: 'Supplier Name'
    },
    {
      field: 'contactPerson'
    },
    {
      field: 'phoneNumber'
    },
    {
      field: 'email',
      headerName: 'Email Address'
    },
    {
      field: 'address'
    },
    {
      field: 'countryName',
      headerName: 'Country'
    },
    {
      field: 'remarks'
    },
    {
      field: 'status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {/* <PermissionWrapper componentCode="5103"> */}
            <PermissionWrapper componentCode={GroupFareComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit"
                disabled={supplierIdForUpdate === row?.id}
                onClick={() => setSupplierIdForUpdate(row?.id)}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            {/* </PermissionWrapper> */}
            <PermissionWrapper componentCode={GroupFareComponentCode.Delete}>
              <button
                onClick={() => handleSupplierDelete(row?.id)}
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

  //#region Group Fare Supplier Mutations
  const { mutate: supplierCreateMutation, isLoading: supplierCreateLoading } =
    useGroupFareCreate({
      endpoint: '/api/Supplier/Add',
      onSuccess: () => {
        allGroupFareSupplierRefetch();
        reset();
      }
    });

  const { mutate: supplierUpdateMutation, isLoading: supplierUpdateLoading } =
    useGroupFareUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        reset();
        setSupplierIdForUpdate(null);
        allGroupFareSupplierRefetch();
      }
    });

  const { mutate: supplierDeleteMutation } = useGroupFareDelete({
    endpoint: '/api/Supplier/Delete',
    onSuccess: () => {
      allGroupFareSupplierRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (supplierIdForUpdate) {
      data['id'] = supplierIdForUpdate;
      supplierUpdateMutation(data);
    } else {
      supplierCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setSupplierIdForUpdate(null);
    reset();
  };

  const handleSupplierDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    supplierDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Group Fare Supplier" motherMenu="Configuration" />

      <FormPermissionWrapper
        addComponentCode={GroupFareComponentCode.Add}
        updateComponentCode={GroupFareComponentCode.Update}
        isUpdating={!!supplierForUpdate?.id}>
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">
              {!supplierForUpdate?.id ? 'Create' : 'Update'} Group Fare Supplier
            </h4>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit(handleFormSubmit)}>
              <SimpleFormBuilder
                isSingleColumn
                control={control}
                formInputs={formInputs}
              />
              <SimpleFormActions
                isSingleColumn
                onFormReset={handleFormReset}
                onUpdateReset={() => setFormValues(supplierForUpdate)}
                isUpdating={!!supplierForUpdate?.id}
                isLoading={supplierCreateLoading || supplierUpdateLoading}
              />
            </form>
          </div>
        </div>
      </FormPermissionWrapper>

      <PermissionWrapper componentCode={GroupFareComponentCode.View}>
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Group Fare Supplier List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Supplier Name" />
                <button
                  className={`action-btn-rounded ${
                    show ? 'bg-danger' : 'bg-primary'
                  }`}
                  onClick={toggleFilterMenu}>
                  <i
                    className={`fa ${
                      show ? 'fa-times' : 'fa-filter'
                    } text-white fs-5 d-block`}
                  />
                </button>
              </div>
            </div>

            <FilterFormBuilder
              control={filterControl}
              handleSubmit={filterSubmit}
              reset={filterReset}
              show={show}
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
            />
          </div>

          <div className="card-body">
            <CustomTable
              columns={tableColumns}
              data={allGroupFareSupplier?.data}
              tableLoading={allGroupFareSupplierLoading}
            />

            <TablePagination
              totalPages={allGroupFareSupplier?.totalPages}
              totalRecords={allGroupFareSupplier?.totalRecords}
            />
          </div>
        </div>
      </PermissionWrapper>
    </div>
  );
};

export default GroupFareSupplier;
