import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import * as yup from 'yup';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import useValidatedForm from '../../common/hooks/useValidatedForm';
import CustomTable from '../../flight/components/Common/TableComponents/CustomTable';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { scrollToForm } from '../../utilities/helperUtils';
import useGreetingsCreate from '../hooks/useGreetingsCreate';
import useGreetingsDelete from '../hooks/useGreetingsDelete';
import useGreetingsUpdate from '../hooks/useGreetingsUpdate';

const GreetingsAirportMapping = () => {
  const [mappedAirportIdForUpdate, setAirportMappingIdForUpdate] =
    useState(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  //#region AirportMapping Forms
  const mappedAirportSchema = yup
    .object({
      airportCode: yup.string().required('Airport is required'),
      supplierCost: yup
        .number()
        .typeError('Supplier Cost is required')
        .required('Supplier Cost is required')
        .transform((p, o) => (o === '' ? null : p)),
      sellingPrice: yup
        .number()
        .typeError('Selling Price is required')
        .required('Selling Price is required')
        .transform((p, o) => (o === '' ? null : p))
        .min(
          yup.ref('supplierCost'),
          'Supplier price can not be greater than selling price'
        )
    })
    .required();

  const { control, handleSubmit, setValue, setFocus, reset } =
    useValidatedForm(mappedAirportSchema);

  const {
    data: { data: airportOptions = [] } = {},
    isLoading: airportOptionsLoading
  } = useQuery(['/api/Common/DropdownForAirports']);

  const formInputs = [
    {
      name: 'airportCode',
      label: 'Airport',
      controller: ReactSelectInputController,
      required: true,
      inputProps: {
        options: airportOptions,
        isLoading: airportOptionsLoading,
        valueKey: 'code'
      }
    },
    {
      name: 'supplierCost',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'sellingPrice',
      required: true,
      inputProps: {
        type: 'number'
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

  //#region AirportMapping Queries
  const {
    data: { data: allMappedAirport = {} } = {},
    isLoading: allMappedAirportLoading,
    refetch: allMappedAirportRefetch
  } = useQuery(
    [
      `/api/AirportMapping/GetAll?PageNumber=${page}&PageSize=${size}&Name=${searchParam}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  const { data: { data: mappedAirportForUpdate = {} } = {} } = useQuery(
    [`/api/AirportMapping/Get/${mappedAirportIdForUpdate}`],
    {
      enabled: !!mappedAirportIdForUpdate,
      onSuccess: ({ data }) => {
        setFormValues(data);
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
      field: 'airportName'
    },
    {
      field: 'code',
      headerName: 'Airport Code'
    },
    {
      field: 'countryName'
    },
    {
      field: 'cityName'
    },
    {
      field: 'supplierCost',
      renderCell: ({ value }) => value?.toLocaleString('en-IN')
    },
    {
      field: 'sellingPrice',
      renderCell: ({ value }) => value?.toLocaleString('en-IN')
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
              disabled={mappedAirportIdForUpdate === row?.id}
              onClick={() => setAirportMappingIdForUpdate(row?.id)}>
              <i className="fas fa-edit"></i>
            </button>
            <button
              onClick={() => handleAirportMappingDelete(row?.id)}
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

  //#region AirportMapping Mutations
  const {
    mutate: mappedAirportCreateMutation,
    isLoading: mappedAirportCreateLoading
  } = useGreetingsCreate({
    endpoint: '/api/AirportMapping/Add',
    onSuccess: () => {
      allMappedAirportRefetch();
      reset();
    }
  });

  const {
    mutate: mappedAirportUpdateMutation,
    isLoading: mappedAirportUpdateLoading
  } = useGreetingsUpdate({
    endpoint: '/api/AirportMapping/Update',
    onSuccess: () => {
      reset();
      setAirportMappingIdForUpdate(null);
      allMappedAirportRefetch();
    }
  });

  const { mutate: mappedAirportDeleteMutation } = useGreetingsDelete({
    endpoint: '/api/AirportMapping/Delete',
    onSuccess: () => {
      allMappedAirportRefetch();
    }
  });

  const handleFormSubmit = (data) => {
    if (mappedAirportIdForUpdate) {
      data['id'] = mappedAirportIdForUpdate;
      mappedAirportUpdateMutation(data);
    } else {
      mappedAirportCreateMutation(data);
    }
  };

  const handleFormReset = () => {
    setAirportMappingIdForUpdate(null);
    reset();
  };

  const handleAirportMappingDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    mappedAirportDeleteMutation(id);
  };

  //#endregion

  return (
    <div>
      <PageTitle activeMenu="Airport Mapping" motherMenu="Configuration" />

      <div className="card">
        <div className="card-header">
          <h4 className="card-title">
            {!mappedAirportForUpdate?.id ? 'Create' : 'Update'} Airport Mapping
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
              onUpdateReset={() => setFormValues(mappedAirportForUpdate)}
              isUpdating={!!mappedAirportForUpdate?.id}
              isLoading={
                mappedAirportCreateLoading || mappedAirportUpdateLoading
              }
            />
          </form>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">Airport Mapping List</h4>
            <div className="d-flex gap-2 align-items-center">
              <TableSearchBar placeholderText="Airport Name" />
            </div>
          </div>
        </div>

        <div className="card-body">
          <CustomTable
            columns={tableColumns}
            data={allMappedAirport?.data}
            tableLoading={allMappedAirportLoading}
          />

          <TablePagination
            totalPages={allMappedAirport?.totalPages}
            totalRecords={allMappedAirport?.totalRecords}
          />
        </div>
      </div>
    </div>
  );
};

export default GreetingsAirportMapping;

