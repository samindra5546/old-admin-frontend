import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import Swal from 'sweetalert2';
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
import { convertToTitleCase } from '../../utilities/helperUtils';
import { validateNumber } from '../../utilities/validationUtils';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import Loader from '../components/SharedLayouts/Loader';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightCreate from '../hooks/useFlightCreate';
import useFlightDelete from '../hooks/useFlightDelete';
import useFlightUpdate from '../hooks/useFlightUpdate';

const FarePolicy = () => {
  const [farePolicyId, setFarePolicyId] = useState(null);
  const [airlineId, setAirlineId] = useState('');
  const [policyType, setPolicyType] = useState('');

  const { page, size, rollbackPageByRecords } = useUrlPagination();

  const inputFormRef = useRef(null);

  const { handleSubmit, setFocus, control, reset, setValue } = useForm({
    mode: 'onChange',
    resolver: yupResolver(
      yup.object().shape({
        airlineId: validateNumber().required('Airline is Required'),
        policyType: validateNumber().required('Policy Type is Required'),
        penalty: yup
          .string()
          .trim()
          .required('Penalty is Required')
          .matches(
            /^(?=.*\d)\d{1,16}(\.\d{1,2})?$/,
            'Min 1 digit, Max 16 digits, after Decimal point 2 digits.'
          ),
        requestTime: yup
          .string()
          .trim()
          .required('Request Time is Required')
          .max(80, 'Request Time must be at most 80 characters')
      })
    )
  });

  // form submit handler
  const onSubmit = (data) => {
    if (!farePolicyId) {
      createMutatation(data);
    } else {
      data['id'] = farePolicyId;
      updateMutation(data);
    }
  };

  // Add Mutation
  const { mutate: createMutatation, isLoading: createMutationLoading } =
    useFlightCreate({
      endpoint: '/api/FarePolicy/Add',
      onSuccess: () => {
        allDataRefetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateMutationLoading } =
    useFlightUpdate({
      endpoint: '/api/FarePolicy/Update',
      onSuccess: () => {
        allDataRefetch();
        reset();
        setFarePolicyId(null);
      }
    });

  const { data: { data: airports = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForAirlines'
  ]);

  const domesticAirlines = airports.filter((a) =>
    ['BG', 'BS', '2A', 'VQ'].includes(a.name.match(/\((.*?)\)/)?.[1])
  );

  const { data: { data: policyTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPolicyTypes'
  ]);

  const url = new URLSearchParams({
    ...(airlineId && { AirlineId: airlineId }),
    ...(policyType && { PolicyType: policyType }),
    PageNumber: page,
    PageSize: size
  }).toString();

  const {
    refetch: allDataRefetch,
    isLoading: allDataLoading,
    data: { data: allData = {} } = {}
  } = useQuery([`/api/FarePolicy/GetAll?${url}`], {
    onSuccess: ({ data = {} }) => {
      rollbackPageByRecords(data?.totalRecords);
    }
  });

  const { data: { data: singleData = {} } = {} } = useQuery(
    [`/api/FarePolicy/Get/${farePolicyId}`],
    {
      enabled: !!farePolicyId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setFarePolicyId(null);
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const { mutate: deleteMutate, isLoading: deleteLoading } = useFlightDelete({
    endpoint: '/api/FarePolicy/Delete',
    onSuccess: () => {
      Swal.fire('Deleted!', 'Entry has been deleted.', 'success');

      setFarePolicyId('');
      allDataRefetch();
      reset();
    }
  });

  const airlineDeleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  // form input components
  const formInputs = [
    {
      name: 'airlineId',
      label: 'Airline',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: domesticAirlines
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
    },
    {
      name: 'policyType',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: policyTypes
      }
    },
    {
      name: 'penalty',
      label: 'Penalty for Adult',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'requestTime',
      required: true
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
      field: 'airlineName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'policyName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'penalty',
      headerName: 'Penalty for Adult'
    },
    {
      field: 'requestTime'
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
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                onClick={() => setFarePolicyId(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={farePolicyId === row?.id}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode.Delete}>
              {deleteLoading && farePolicyId === row?.id ? (
                <Loader />
              ) : (
                <button
                  className="btn btn-danger shadow btn-xs sharp"
                  onClick={() => {
                    airlineDeleteHandler(row?.id);
                  }}>
                  <i className="fa fa-trash"></i>
                </button>
              )}
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  // setting value for update
  const setFormValues = (data) => {
    formInputs?.forEach((el) => {
      setValue(el.name, data[el.name]);
    });

    setFocus('airlineCode');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop || 0
    });
  };

  const handleFormReset = () => {
    reset();
    setFarePolicyId(null);
  };

  return (
    <Fragment>
      <PageTitle activeMenu="Fare Policy" motherMenu="General Setup" />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={FlightComponentCode?.Add}
          updateComponentCode={FlightComponentCode?.Update}
          isUpdating={!!farePolicyId}>
          <div className="col-lg-12">
            <div ref={inputFormRef} />
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {farePolicyId ? 'Update' : 'Create'} Fare Policy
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

                    <SimpleFormActions
                      onFormReset={handleFormReset}
                      onUpdateReset={() => setFormValues(singleData)}
                      isUpdating={!!farePolicyId}
                      isLoading={createMutationLoading || updateMutationLoading}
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
                <h4 className="card-title">Fare Policy List</h4>
                <div className="d-flex gap-2 align-items-center flex-wrap">
                  <div>
                    <select
                      className="form-select"
                      value={airlineId}
                      onChange={(e) => setAirlineId(e.target.value)}>
                      <option value="">All Airlines</option>
                      {domesticAirlines?.length ? (
                        domesticAirlines.map(
                          ({ name = '', id = 0, hidden = false }) => (
                            <option value={id} key={id} hidden={hidden}>
                              {convertToTitleCase(name)}
                            </option>
                          )
                        )
                      ) : (
                        <option value="" disabled className="text-center">
                          No options available
                        </option>
                      )}
                    </select>
                  </div>
                  <div>
                    <select
                      className="form-select"
                      value={policyType}
                      onChange={(e) => setPolicyType(e.target.value)}>
                      <option value="">All Policy Type</option>
                      {policyTypes?.length ? (
                        policyTypes.map(
                          ({ name = '', id = 0, hidden = false }) => (
                            <option value={id} key={id} hidden={hidden}>
                              {convertToTitleCase(name)}
                            </option>
                          )
                        )
                      ) : (
                        <option value="" disabled className="text-center">
                          No options available
                        </option>
                      )}
                    </select>
                  </div>
                  <div>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={!(airlineId || policyType)}
                      onClick={() => {
                        setAirlineId('');
                        setPolicyType('');
                      }}>
                      Reset
                    </button>
                  </div>
                </div>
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

export default FarePolicy;
