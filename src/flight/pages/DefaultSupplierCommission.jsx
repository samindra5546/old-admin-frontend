import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import {
  min1Max16TwoDigitAfterDecimalPointRegExp,
  twoDigitAfterDecimalPointRegExp
} from '../helpers/utilities';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const DefaultSupplierCommission = () => {
  const [supplierCommissionId, setSupplierCommissionId] = useState('');
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //getting all supplier data
  const { refetch: singleRefetch } = useQuery(
    [`/api/DefaultSupplierCommission/Get/${supplierCommissionId}`],
    {
      enabled: !!supplierCommissionId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setSupplierCommissionId('');
        handleOnErrorValidationMessage(response);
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
      `/api/DefaultSupplierCommission/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`,
      page,
      size
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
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

  //.........getting Type data.........//data?.discountType
  const { data: { data: comissionType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCalculationTypes'
  ]);

  const filteredComissionType = comissionType.filter((obj) => obj?.id !== 'F');

  const supplierSchema = yup
    .object()
    .shape({
      supplierId: yup
        .number()
        .typeError('Please select supplier')
        .required('Please select supplier'),
      commissionType: yup.string().required('Please select commission type'),
      commissionValue: yup
        .string()
        .trim()
        .test('isValue', 'Please type commission value', (value, context) => {
          return !!context.parent.commissionType;
        })
        .test(
          'greaterThanZero',
          'Min 1 digit, Max input value 99, after Decimal point 2 digits.',
          (value, context) => {
            // Check the condition based on commissionType
            if (context.parent.commissionType === 'P') {
              return !!(
                parseFloat(value) > 0 &&
                parseFloat(value) < 100 &&
                twoDigitAfterDecimalPointRegExp?.exec(value)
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
              return !!min1Max16TwoDigitAfterDecimalPointRegExp?.exec(value);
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
  const {
    control,
    handleSubmit,
    setValue,
    setFocus,
    reset,
    watch,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(supplierSchema)
  });

  useEffect(() => {
    clearErrors('commissionValue');
  }, [watch('commissionType')]);

  const onSubmit = (data) => {
    const payload = { ...data };

    if (supplierCommissionId) {
      payload.id = supplierCommissionId;
      supplierUpdateMutate(payload);
    } else {
      supplierCreateMutate(payload);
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
      controller: ReactSelectInputController,
      inputProps: {
        options: suppliers
      }
    },
    {
      name: 'commissionType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: filteredComissionType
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
      field: 'actions',
      headerClasses: 'text-center',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.Update}>
            <button
              onClick={() => setSupplierCommissionId(row?.id)}
              disabled={supplierCommissionId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>

          <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                supplierDeleteHandler(row?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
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
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!supplierCommissionId}>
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
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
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
        </FormPermissionWrapper>

        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-block">
                <div className="d-flex justify-content-between gap-2">
                  <h4 className="card-title">
                    Default Supplier Commission List
                  </h4>
                  <div className="d-flex gap-2 align-items-center">
                    <TableSearchBar placeholderText="Name" />
                  </div>
                </div>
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
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default DefaultSupplierCommission;
