import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import SwitchInputController from '../../common/components/FormComponents/SwitchInputController';
import ActiveStatusTableCell from '../../common/components/TableComponents/ActiveStatusTableCell';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import {
  validateAmount,
  validateNumber
} from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const RouteWiseFlightInformation = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [flightInformationId, setFlightInformationId] = useState(null);
  const { routePageId } = useParams();

  // getting all flight information data
  const {
    refetch,
    isLoading: allDataLoading,
    data: { data: allData = {} } = {}
  } = useQuery(
    [
      `/api/FlightInformations/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}&SlugId=${routePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // slug dropdown data
  const { data: { data: slugDropdownList = [] } = {} } = useQuery([
    '/api/Slugs/GetDropdownForSlugs'
  ]);

  // getting single flight information data
  const { refetch: singleRefetch } = useQuery(
    [`/api/FlightInformations/Get/${flightInformationId}`],
    {
      enabled: !!flightInformationId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setFlightInformationId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addMutation, isLoading: addLoading } = useAdminPanelCreate({
    endpoint: '/api/FlightInformations/Add',
    onSuccess: () => {
      refetch();
      reset();
    }
  });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/FlightInformations/Update',
      onSuccess: () => {
        setFlightInformationId(null);
        refetch();
        reset();
      }
    });

  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/FlightInformations/Delete',
      onSuccess: () => {
        refetch();
      }
    });

  const deleteHandler = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutate(id);
    reset();
  };

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'slugName'
    },
    {
      field: 'cheapestOneWayFlightPrice'
    },
    {
      field: 'cheapestRoundTripFlightPrice'
    },
    {
      field: 'offSeasonForTravel'
    },
    {
      field: 'peakSeasonForTravel'
    },
    {
      field: 'flightDistance'
    },
    {
      field: 'averageFlightTime'
    },
    {
      field: 'popularAirline'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          activeText="Yes"
          inactiveText="No"
          showIcon={false}
          isActive={value}
        />
      )
    },
    {
      field: 'actions',
      headerClasses: 'w-10 text-center sticky-col-right',
      bodyClasses: 'w-10 text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseFlightInformationUpdate}>
            <button
              onClick={() => setFlightInformationId(row?.id)}
              disabled={flightInformationId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseFlightInformationDelete}>
            {deleteLoading && flightInformationId === row?.id ? (
              <Loader />
            ) : (
              <button
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            )}
          </PermissionWrapper>
        </div>
      )
    }
  ];

  // flight information validation schema
  const flightInformationSchemaValidation = yup
    .object()
    .shape({
      slugId: validateNumber().required('Slug is Required'),
      cheapestOneWayFlightPrice: validateAmount({
        allowDecimal: false
      }).required('Cheapest One Way Flight Price is Required'),
      cheapestRoundTripFlightPrice: validateAmount({
        allowDecimal: false
      }).required('Cheapest Round Trip Flight Price is Required'),
      offSeasonForTravel: yup
        .string()
        .required('Off Season For Travel is Required'),
      peakSeasonForTravel: yup
        .string()
        .required('Peak Season For Travel is Required'),
      flightDistance: yup.string().required('Flight Distance is Required'),
      averageFlightTime: yup
        .string()
        .required('Average Flight Time is Required'),
      popularAirline: yup.string().required('Popular Airline is Required'),
      isActive: yup.boolean().required('Status is required')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(flightInformationSchemaValidation),
    defaultValues: {
      slugId: null,
      cheapestOneWayFlightPrice: '',
      cheapestRoundTripFlightPrice: '',
      offSeasonForTravel: '',
      peakSeasonForTravel: '',
      flightDistance: '',
      averageFlightTime: '',
      popularAirline: '',
      isActive: true
    }
  });

  const formSubmitHandler = (data) => {
    const playLoad = {
      ...data
    };

    if (!flightInformationId) {
      addMutation(playLoad);
    } else {
      updateMutation({
        id: flightInformationId,
        ...playLoad
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('slugId', data?.slugId);
    setValue('cheapestOneWayFlightPrice', data?.cheapestOneWayFlightPrice);
    setValue(
      'cheapestRoundTripFlightPrice',
      data?.cheapestRoundTripFlightPrice
    );
    setValue('offSeasonForTravel', data?.offSeasonForTravel);
    setValue('peakSeasonForTravel', data?.peakSeasonForTravel);
    setValue('flightDistance', data?.flightDistance);
    setValue('averageFlightTime', data?.averageFlightTime);
    setValue('popularAirline', data?.popularAirline);
    setValue('isActive', data?.isActive);

    setFocus('slugId');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop - 200
    });
  };

  const inputFields = [
    {
      name: 'slugId',
      label: 'Slug Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: slugDropdownList,
        showLabelForSlug: true
      }
    },
    {
      name: 'flightDistance',
      required: true
    },
    {
      name: 'cheapestOneWayFlightPrice',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'cheapestRoundTripFlightPrice',
      required: true,
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'offSeasonForTravel',
      required: true
    },
    {
      name: 'peakSeasonForTravel',
      required: true
    },
    {
      name: 'averageFlightTime',
      required: true
    },
    {
      name: 'popularAirline',
      required: true
    },
    {
      name: 'isActive',
      label: 'Status',
      switchLabel: 'Is Active',
      controller: SwitchInputController,
      inputProps: {
        activeText: 'Yes',
        inactiveText: 'No'
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Route Wise Flight Information"
        motherMenu="Route Wise Page"
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.RouteWiseFlightInformationAdd}
            updateComponentCode={
              AdminComponentCode.RouteWiseFlightInformationUpdate
            }
            isUpdating={flightInformationId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {flightInformationId ? 'Update' : 'Create'} Route Wise Flight
                  Information
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  {/* input form section */}
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(formSubmitHandler)}>
                    <SimpleFormBuilder
                      formInputs={inputFields}
                      control={control}
                    />

                    <SimpleFormActions
                      saveText={'Save'}
                      isLoading={addLoading || updateLoading}
                      onFormReset={() => {
                        reset();
                        setFlightInformationId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!flightInformationId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseFlightInformationView}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">
                  Route Wise Flight Information List
                </h4>
                <TableSearchBar placeholderText="Enter Text" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={allData?.data}
                  tableLoading={allDataLoading}
                />

                <TablePagination
                  totalPages={allData?.totalPages}
                  totalRecords={allData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseFlightInformation;
