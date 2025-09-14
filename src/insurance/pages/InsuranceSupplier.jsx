import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SelectInputController from '../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { scrollToForm } from '../../utilities/helperUtils';
import useInsuranceCreate from '../hooks/useInsuranceCreate';
import useInsuranceDelete from '../hooks/useInsuranceDelete';
import useInsuranceUpdate from '../hooks/useInsuranceUpdate';

const InsuranceSupplier = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const [supplierIdForUpdate, setSupplierIdForUpdate] = useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region Insurance Supplier Forms
  const supplierSchema = yup
    .object()
    .shape({
      commonSupplierId: yup
        .number('Common Supplier is required')
        .required('Common Supplier is required')
        .transform((p, o) => (o === '' ? null : p)),
      remarks: yup.string().notRequired()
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

  //#region Insurance Supplier Queries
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
      name: 'SupplierType',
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
    data: { data: allInsuranceSupplier = {} } = {},
    isLoading: allInsuranceSupplierLoading,
    refetch: allInsuranceSupplierRefetch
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
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'email',
      headerName: 'Email Address'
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
      renderCell: ({ value }) => (
        <ActiveStatusTableCell isActive={value === 'Active'} />
      )
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-10',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit"
              onClick={() => setSupplierIdForUpdate(row?.id)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => handleSupplierDelete(row?.id)}
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </div>
        );
      }
    }
  ];
  //#endregion

  //#region Insurance Supplier Mutations
  const { mutate: supplierCreateMutation, isLoading: supplierCreateLoading } =
    useInsuranceCreate({
      endpoint: '/api/Supplier/Add',
      onSuccess: () => {
        allInsuranceSupplierRefetch();
        reset();
      }
    });

  const { mutate: supplierUpdateMutation, isLoading: supplierUpdateLoading } =
    useInsuranceUpdate({
      endpoint: '/api/Supplier/Update',
      onSuccess: () => {
        reset();
        setSupplierIdForUpdate(null);
        allInsuranceSupplierRefetch();
      }
    });

  const { mutate: supplierDeleteMutation } = useInsuranceDelete({
    endpoint: '/api/Supplier/Delete',
    onSuccess: () => {
      allInsuranceSupplierRefetch();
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
      <PageTitle activeMenu="Insurance Supplier" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {!supplierForUpdate?.id ? 'Create' : 'Update'} Insurance Supplier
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

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Insurance Supplier List</h4>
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
            data={allInsuranceSupplier?.data}
            tableLoading={allInsuranceSupplierLoading}
          />

          <TablePagination
            totalPages={allInsuranceSupplier?.totalPages}
            totalRecords={allInsuranceSupplier?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default InsuranceSupplier;
