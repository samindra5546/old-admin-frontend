import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import SelectInputController from '../../../../common/components/FormComponents/SelectInputController';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import PageTitle from '../../SharedLayouts/PageTitle';

const DefaultSupplierCommission = () => {
  const [supplierCommissionId, setSupplierCommissionId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, rollbackPageByRecords } = useUrlPagination();

  //getting all supplier data
  const { refetch: singleRefetch } = useQuery(
    [`/api/DefaultSupplierCommission/Get/${supplierCommissionId}`],
    {
      enabled: !!supplierCommissionId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      }
    }
  );
  //getting all supplier data
  const {
    isLoading: allSupplierLoading,
    data: { data: allSupplierCommissions = {} } = {},
    refetch
  } = useQuery(
    [
      `/api/DefaultSupplierCommission/GetAll?PageNumber=${page}&PageSize=${size}`,
      page,
      size
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting suppliers
  const { data: { data: suppliers = [] } = {} } = useQuery(
    [`/api/Supplier/DropdownForSuppliers`],
    {
      cacheTime: 0,
      onError: (error) => {
        toast.error(error?.response?.data?.message);
      }
    }
  );

  //supplier commission create validation schema
  let supplierData = suppliers?.map((item = {}) => item?.id);

  //.........getting Type data.........//data?.discountType
  const { data: { data: comissionType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  let typeData = comissionType?.map((item = {}) => `${item?.id}`);

  const supplierSchema = yup
    .object({
      supplierId: yup
        .number()
        .typeError('Please select supplier')
        .oneOf(supplierData ?? [], 'Choose a supplier')
        .required(),
      commissionType: yup
        .mixed()
        .oneOf(typeData ?? [], 'Choose a type')
        .required(),
      commissionValue: yup
        .string()
        .test('isValue', 'Please type commission value', (value, context) => {
          return !!context.parent.commissionType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on commissionType
            if (context.parent.commissionType === 'P') {
              return (
                parseInt(value) > 0 &&
                parseInt(value) < 100 &&
                value.match(/^\d+(?:\.\d{1,2})?$/)
              );
            }
            return true;
          }
        )
        .test(
          '2DigitAndMax16Num',
          'Min 1 digit, Max 16 digits, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on commissionType
            if (context.parent.commissionType === 'F') {
              return value.match(/^(?=.*\d)\d{1,16}(\.\d{1,2})?$/);
            }
            return true;
          }
        )
    })
    .required();

  // supplier commission create mutation
  const { mutate: supplierCreateMutate, isLoading: supplierCreateLoading } =
    useFlightCreate({
      endpoint: '/api/DefaultSupplierCommission/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    });
  // supplier commission update mutation
  const { mutate: supplierUpdateMutate, isLoading: supplierUpdateLoading } =
    useFlightUpdate({
      endpoint: '/api/DefaultSupplierCommission/Update',
      onSuccess: () => {
        refetch();
        reset();
        setSupplierCommissionId('');
      }
    });

  // supplier commission submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(supplierSchema)
  });

  const onSubmit = (data) => {
    if (supplierCommissionId) {
      data.id = supplierCommissionId;
      supplierUpdateMutate(data);
    } else {
      supplierCreateMutate(data);
    }
  };

  const { mutate: supplierCommissionDeleteMutate } = useFlightDelete({
    endpoint: '/api/DefaultSupplierCommission/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      reset();
      setSupplierCommissionId('');
    }
  });
  const supplierDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierCommissionId(id);
          supplierCommissionDeleteMutate(id);
        }
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('supplierId', data.supplierId);
    setValue('commissionType', `${data.commissionType}`);
    setValue('commissionValue', `${data.commissionValue}`);

    setFocus('supplierId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  const formInputs = [
    {
      name: 'supplierId',
      label: 'Supplier',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: suppliers
      }
    },
    {
      name: 'commissionType',
      required: true,
      controller: SelectInputController,
      inputProps: {
        options: comissionType
      }
    },
    {
      name: 'commissionValue',
      required: true,
      inputProps: {
        type: 'number'
      }
    }
  ];

  const handleFormReset = () => {
    reset();
    setSupplierCommissionId(null);
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'supplierName'
    },
    {
      field: 'commissionType',
      renderCell: ({ value }) => (value === 'F' ? 'Flat' : 'Percentage')
    },
    {
      field: 'commissionValue'
    },
    {
      field: 'action',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <button
            onClick={() => setSupplierCommissionId(row?.id)}
            disabled={supplierCommissionId === row?.id}
            className="btn btn-primary shadow btn-xs sharp me-1">
            <i className="fas fa-edit"></i>
          </button>
          <button
            className="btn btn-danger shadow btn-xs sharp"
            onClick={() => {
              supplierDeleteHandler(row?.id);
            }}>
            <i className="fa fa-trash"></i>
          </button>
        </div>
      )
    }
  ];

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Default Supplier Commission"
        motherMenu="Configuration"
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierCommissionId ? 'Update' : 'Create'} Default Supplier
                Commission
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => setFormValues(singleRefetch)}
                    isUpdating={!!supplierCommissionId}
                    isLoading={supplierCreateLoading || supplierUpdateLoading}
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between gap-2">
              <h4 className="card-title">Default Supplier Commission List</h4>
            </div>
            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={allSupplierCommissions?.data}
                tableLoading={allSupplierLoading}
              />

              <TablePagination
                totalPages={allSupplierCommissions?.totalPages}
                totalRecords={allSupplierCommissions?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default DefaultSupplierCommission;
