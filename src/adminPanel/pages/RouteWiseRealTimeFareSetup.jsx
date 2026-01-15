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
import { convertToTitleCase } from '../../utilities/helperUtils';
import {
  validateAmount,
  validateNumber
} from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const RouteWiseRealTimeFareSetup = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [realTimeFareSetupId, setRealTimeFareSetupId] = useState(null);
  const { routePageId } = useParams();

  // getting all real-time setup data
  const {
    refetch,
    isLoading: titleSummaryAllDataLoading,
    data: { data: titleSummaryAllData = {} } = {}
  } = useQuery(
    [
      `/api/RealTimeFares/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}&SlugId=${routePageId}`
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

  // flight connection dropdown data
  const { data: { data: flightConnectionTypeList = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightConnectionTypes'
  ]);

  // airline dropdown data
  const { data: { data: airlinesList = [] } = {} } = useQuery([
    '/api/Airline/DropdownForAirlines'
  ]);

  // getting single real-time setup data
  const { refetch: singleRefetch } = useQuery(
    [`/api/RealTimeFares/Get/${realTimeFareSetupId}`],
    {
      enabled: !!realTimeFareSetupId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setRealTimeFareSetupId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addTitleSummaryMutation, isLoading: addTitleSummaryLoading } =
    useAdminPanelCreate({
      endpoint: '/api/RealTimeFares/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const {
    mutate: updateTitleSummaryMutation,
    isLoading: updateTitleSummaryLoading
  } = useAdminPanelUpdate({
    endpoint: '/api/RealTimeFares/Update',
    onSuccess: () => {
      setRealTimeFareSetupId(null);
      refetch();
      reset();
    }
  });

  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/RealTimeFares/Delete',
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
      field: 'airlineName'
    },
    {
      field: 'flightConnectionTypeName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'price',
      headerName: 'Price Starting (BDT)',
      inputProps: {
        type: 'number'
      }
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
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseRealTimeFareSetupUpdate}>
            <button
              onClick={() => setRealTimeFareSetupId(row?.id)}
              disabled={realTimeFareSetupId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseRealTimeFareSetupDelete}>
            {deleteLoading && realTimeFareSetupId === row?.id ? (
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

  // real-time setup validation schema
  const realTimeSetupValidation = yup
    .object()
    .shape({
      slugId: validateNumber().required('Slug is Required'),
      airlineId: validateNumber().required('Airline is Required'),
      flightConnectionType: validateNumber().required(
        'Flight Connection is Required'
      ),
      price: validateAmount({ allowDecimal: false })
        .required('Price is Required')
        .min(1, 'Price must be at least 1'),
      isActive: yup.boolean().required('Status is required')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(realTimeSetupValidation),
    defaultValues: {
      slugId: null,
      airlineId: null,
      flightConnectionType: null,
      price: '',
      isActive: true
    }
  });

  const formSubmitHandler = (data) => {
    const playLoad = {
      ...data
    };

    if (!realTimeFareSetupId) {
      addTitleSummaryMutation(playLoad);
    } else {
      updateTitleSummaryMutation({
        id: realTimeFareSetupId,
        ...playLoad
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('slugId', data?.slugId);
    setValue('airlineId', data?.airlineId);
    setValue('flightConnectionType', data?.flightConnectionType);
    setValue('price', data?.price);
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
      name: 'flightConnectionType',
      label: 'Flight Connection',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: flightConnectionTypeList
      }
    },
    {
      name: 'airlineId',
      label: 'Airline Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: airlinesList
      }
    },
    {
      name: 'price',
      inputProps: { type: 'number' }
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
        activeMenu="Route Wise Real Time Fare Setup"
        motherMenu="Route Wise Page"
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.RouteWiseRealTimeFareSetupAdd}
            updateComponentCode={
              AdminComponentCode.RouteWiseRealTimeFareSetupUpdate
            }
            isUpdating={realTimeFareSetupId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {realTimeFareSetupId ? 'Update' : 'Create'} Route Wise Real
                  Time Fare Setup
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
                      isLoading={
                        addTitleSummaryLoading || updateTitleSummaryLoading
                      }
                      onFormReset={() => {
                        reset();
                        setRealTimeFareSetupId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!realTimeFareSetupId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseRealTimeFareSetupView}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">
                  Route Wise Real Time Fare Setup List
                </h4>
                <TableSearchBar placeholderText="Enter Text" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={titleSummaryAllData?.data}
                  tableLoading={titleSummaryAllDataLoading}
                />

                <TablePagination
                  totalPages={titleSummaryAllData?.totalPages}
                  totalRecords={titleSummaryAllData?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseRealTimeFareSetup;
