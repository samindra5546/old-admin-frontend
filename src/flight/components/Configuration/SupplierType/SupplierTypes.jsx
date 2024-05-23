import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React, { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import SimpleFormActions from '../../../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightCreate from '../../../hooks/useFlightCreate';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightUpdate from '../../../hooks/useFlightUpdate';
import CustomTable from '../../Common/TableComponents/CustomTable';
import TablePagination from '../../Common/TableComponents/TablePagination';
import TableSearchBar from '../../Common/TableComponents/TableSearchBar';
import PageTitle from '../../SharedLayouts/PageTitle';

// supplier type validation schema
const supplierTypeSchema = yup
  .object({
    name: yup
      .string()
      .trim()
      .required('Supplier Name is required')
      .max(200, 'Supplier Name should be less than 200 characters'),
    description: yup
      .string()
      .trim()
      .required('Description is required')
      .max(500, 'Description should be less than 500 characters')
  })
  .required();

const SupplierTypes = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [supplierTypeId, setSupplierTypeId] = useState('');

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(supplierTypeSchema)
  });

  //getting supplierType data
  const {
    refetch,
    isLoading: supplierTypeDataLoading,
    data: { data: supplierTypeData = {} } = {}
  } = useQuery(
    [
      `/api/SupplierType/GetAll?Name=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  //getting single supplierType data
  const { data: { data: singleSupplierType = {} } = {} } = useQuery(
    [`/api/SupplierType/Get/${supplierTypeId}`],
    {
      enabled: !!supplierTypeId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      }
    }
  );

  // Add Mutation
  const { mutate: addSupplierTypeMutation, isLoading: addSupplierTypeLoading } =
    useFlightCreate({
      endpoint: '/api/SupplierType/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const {
    mutate: updateSupplierTypeMutation,
    isLoading: updateSupplierTypeLoading
  } = useFlightUpdate({
    endpoint: '/api/SupplierType/Update',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  const onSubmit = (data) => {
    if (!supplierTypeId) {
      addSupplierTypeMutation({ ...data });
    } else {
      updateSupplierTypeMutation({
        id: supplierTypeId,
        ...data
      });
      setSupplierTypeId('');
    }
  };

  // service Delete mutation
  const { mutate: deleteMutate } = useFlightDelete({
    endpoint: '/api/SupplierType/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      reset();
      setSupplierTypeId('');
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          setSupplierTypeId(id);
          deleteMutate(id);
        }
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('name', data?.name);
    setValue('description', data?.description);
    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 100
    });
  };

  const formInputs = [
    {
      name: 'name',
      required: true
    },
    {
      name: 'description',
      required: true
    }
  ];

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'name'
    },
    {
      field: 'description'
    },
    {
      field: 'action',
      headerClasses: 'w-10 text-center',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => setSupplierTypeId(row?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={supplierTypeId === row?.id}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                deleteHandler(row?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </div>
        );
      }
    }
  ];

  const handleFormReset = () => {
    reset();
    setSupplierTypeId(null);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Supplier Type" motherMenu="Configuration" />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">
                {supplierTypeId ? 'Update' : 'Create'} Supplier Type
              </h4>
            </div>
            <div className="card-body">
              <div className="form-validation">
                {/* input form section */}
                <form className="form-valide" onSubmit={handleSubmit(onSubmit)}>
                  <SimpleFormBuilder
                    control={control}
                    formInputs={formInputs}
                  />
                  <SimpleFormActions
                    onFormReset={handleFormReset}
                    onUpdateReset={() => setFormValues(singleSupplierType)}
                    isUpdating={!!supplierTypeId}
                    isLoading={
                      addSupplierTypeLoading || updateSupplierTypeLoading
                    }
                  />
                </form>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between flex-wrap gap-2">
              <h4 className="card-title">Supplier Type List</h4>
              <TableSearchBar />
            </div>
            <div className="card-body">
              <CustomTable
                columns={tableColumns}
                data={supplierTypeData?.data}
                tableLoading={supplierTypeDataLoading}
              />

              <TablePagination
                totalPages={supplierTypeData?.totalPages}
                totalRecords={supplierTypeData?.totalRecords}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default SupplierTypes;
