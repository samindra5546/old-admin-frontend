import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import TableSearchBar from '../components/Common/TableComponents/TableSearchBar';
import AirlineRbdDetailsTable from '../components/Flight/AirlineRbdDetails/AirlineRbdDetailsTable';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const AirlineCabinClassWiseRbd = () => {
  const [rbdId, setRbdId] = useState(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  const schema = yup.object().shape({
    airlineId: validateNumber().required('Airline is Required'),
    cabinClassId: validateNumber().required('Cabin Class is Required'),
    details: yup.array().of(
      yup.object({
        rbd: yup
          .string()
          .trim()
          .required('RBD is required')
          .max(50, 'RBD can be more than 50 charecters'),
        displayOrder: validateNumber()
          .required('Display order is required')
          .min(1, 'Display Order must be a positive number')
      })
    )
  });

  const defaultValues = {
    airlineId: null,
    cabinClassId: null,
    isActive: true,
    details: [{}]
  };

  const {
    handleSubmit,
    setFocus,
    control,
    reset,
    setValue,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: defaultValues
  });

  const onSubmit = (data) => {
    if (!rbdId) {
      createMutate(data);
    } else {
      data['id'] = rbdId;
      updateMutation(data);
    }
  };

  // Add Mutation
  const { mutate: createMutate, isLoading: createIsLoading } = useFlightCreate({
    endpoint: '/api/AirlineCabinRbdMapping/Add',
    onSuccess: () => {
      allDataRefetch();
      reset();
    }
  });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateIsLoading } =
    useFlightUpdate({
      endpoint: '/api/AirlineCabinRbdMapping/Update',
      onSuccess: () => {
        allDataRefetch();
        reset();
        setRbdId(null);
      }
    });

  const { data: { data: airlines = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const { data: { data: cabinClasses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
  ]);

  const {
    refetch: allDataRefetch,
    isLoading: allDataLoading,
    data: { data: allData = {} } = {}
  } = useQuery(
    [
      `/api/AirlineCabinRbdMapping/GetAll?AirlineCode=${searchParam}&PageNumber=${page}&PageSize=${size}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/AirlineCabinRbdMapping/Get/${rbdId}`],
    {
      enabled: !!rbdId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setRbdId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: deleteMutation } = useFlightDelete({
    endpoint: '/api/AirlineCabinRbdMapping/Delete',
    onSuccess: () => {
      allDataRefetch();
    }
  });

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
    handleFormReset();
  };

  // form input components
  const formInputs = [
    {
      name: 'airlineId',
      label: 'Airline',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlines
      }
    },
    {
      name: 'cabinClassId',
      label: 'Cabin Class',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: cabinClasses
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
      field: 'airlineName'
    },
    {
      field: 'cabinClass'
    },
    {
      field: 'RBD',
      renderCell: ({ row }) => {
        return <div>{row?.details?.map((r) => r?.rbd)?.join(', ')}</div>;
      }
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'action',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                onClick={() => setRbdId(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={rbdId === row?.id}>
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

  // setting value for update
  const setFormValues = (data) => {
    reset();

    formInputs.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setValue(
      'details',
      data.details.length > 0 ? data.details : [{ rbd: '', displayOrder: '' }]
    );

    setFocus('airlineId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const handleFormReset = () => {
    reset({ ...defaultValues });
    setRbdId(null);
  };

  return (
    <Fragment>
      <PageTitle
        activeMenu="Airline & Cabin Class Wise RBD"
        motherMenu="General Setup"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!rbdId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {rbdId ? 'Update' : 'Create'} Airline & Cabin Class Wise RBD
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valid"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={formInputs}
                    />

                    <AirlineRbdDetailsTable
                      control={control}
                      watch={watch}
                      errors={errors}
                      setValue={setValue}
                    />
                    {!!errors?.details?.root && (
                      <p className="text-danger mb-4 mx-2">
                        {errors?.details?.root?.message}
                      </p>
                    )}

                    <SimpleFormActions
                      isNoColumn
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleData)}
                      isUpdating={!!rbdId}
                      isLoading={createIsLoading || updateIsLoading}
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
              <div className="card-header d-flex justify-content-between gap-2">
                <h4 className="card-title">
                  Airline & Cabin Class Wise RBD List
                </h4>
                <TableSearchBar placeholderText="Enter Airline Name" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={tableColumns}
                  data={allData?.data}
                  tableLoading={allDataLoading}
                />

                <TablePagination
                  totalPages={allData?.totalPages}
                  totalRecords={allData?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default AirlineCabinClassWiseRbd;
