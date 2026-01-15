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
import { validateNumber } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelDelete from '../hooks/useAdminPanelDelete';
import useAdminPanelUpdate from '../hooks/useAdminPanelUpdate';

const RouteWiseWeatherSetup = () => {
  const inputFormRef = useRef(null);

  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();
  const [weatherSetupId, setWeatherSetupId] = useState(null);
  const { routePageId } = useParams();

  // getting all weather setup data
  const {
    refetch,
    isLoading: dataLoading,
    data: { data: data = {} } = {}
  } = useQuery(
    [
      `/api/Weathers/GetAll?SearchText=${searchParam}&PageNumber=${page}&PageSize=${size}&SlugId=${routePageId}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      }
    }
  );

  // slug dropdown data
  const { data: { data: slugDropdownList = [] } = {} } = useQuery([
    '/api/Slugs/GetDropdownForSlugs'
  ]);

  // getting single weather setup data
  const { refetch: singleRefetch } = useQuery(
    [`/api/Weathers/Get/${weatherSetupId}`],
    {
      enabled: !!weatherSetupId,
      onSuccess: ({ data = {} }) => {
        setFormValues(data);
      },
      onError: (response) => {
        setWeatherSetupId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Add Mutation
  const { mutate: addMutation, isLoading: addMutationLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Weathers/Add',
      onSuccess: () => {
        refetch();
        reset();
      }
    });

  // Update Mutation
  const { mutate: updateMutation, isLoading: updateMutationLoading } =
    useAdminPanelUpdate({
      endpoint: '/api/Weathers/Update',
      onSuccess: () => {
        setWeatherSetupId(null);
        refetch();
        reset();
      }
    });

  const { mutate: deleteMutate, isLoading: deleteLoading } =
    useAdminPanelDelete({
      endpoint: '/api/Weathers/Delete',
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
      field: 'title'
    },
    {
      field: 'location'
    },
    {
      field: 'unit'
    },
    {
      field: 'notes'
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
            componentCode={AdminComponentCode.RouteWiseWeatherSetupUpdate}>
            <button
              onClick={() => setWeatherSetupId(row?.id)}
              disabled={weatherSetupId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseWeatherSetupDelete}>
            {deleteLoading && weatherSetupId === row?.id ? (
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

  // weather setup validation schema
  const weatherSetupValidation = yup
    .object()
    .shape({
      slugId: validateNumber().required('Slug is Required'),
      title: yup
        .string()
        .required('Title is Required')
        .max(150, 'Title should not more than 150 characters'),
      location: yup.string().required('Location is Required'),
      unit: yup.string().nullable(),
      notes: yup.string().nullable(),
      isActive: yup.boolean().required('Status is required')
    })
    .required();

  // Module submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(weatherSetupValidation),
    defaultValues: {
      slugId: null,
      title: '',
      location: '',
      unit: '',
      notes: '',
      isActive: true
    }
  });

  const formSubmitHandler = (data) => {
    const playLoad = {
      ...data
    };

    if (!weatherSetupId) {
      addMutation(playLoad);
    } else {
      updateMutation({
        id: weatherSetupId,
        ...playLoad
      });
    }
  };

  const setFormValues = (data) => {
    reset();
    setValue('slugId', data?.slugId);
    setValue('title', data?.title);
    setValue('location', data?.location);
    setValue('unit', data?.unit);
    setValue('notes', data?.notes);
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
        isClearable: true,
        options: slugDropdownList,
        showLabelForSlug: true
      }
    },
    {
      name: 'title',
      required: true
    },
    {
      name: 'location',
      required: true
    },
    {
      name: 'unit',
      controller: ReactSelectInputController,
      inputProps: {
        placeholder: 'e.g. C, F',
        isClearable: true,
        options: [
          { name: 'C', id: 'C' },
          { name: 'F', id: 'F' }
        ]
      }
    },
    {
      name: 'notes'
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
        activeMenu="Route Wise Weather Setup"
        motherMenu="Route Wise Page"
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div ref={inputFormRef} />
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.RouteWiseWeatherSetupAdd}
            updateComponentCode={AdminComponentCode.RouteWiseWeatherSetupUpdate}
            isUpdating={weatherSetupId}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {weatherSetupId ? 'Update' : 'Create'} Route Wise Weather
                  Setup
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
                      isLoading={addMutationLoading || updateMutationLoading}
                      onFormReset={() => {
                        reset();
                        setWeatherSetupId('');
                      }}
                      onUpdateReset={() => singleRefetch()}
                      isUpdating={!!weatherSetupId}
                    />
                  </form>
                </div>
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
        <div className="col-lg-12">
          <PermissionWrapper
            componentCode={AdminComponentCode.RouteWiseWeatherSetupView}>
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2">
                <h4 className="card-title">Route Wise Weather Setup List</h4>
                <TableSearchBar placeholderText="Enter Text" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  columns={columns}
                  data={data?.data}
                  tableLoading={dataLoading}
                />

                <TablePagination
                  totalPages={data?.totalPages}
                  totalRecords={data?.totalRecords}
                />
              </div>
            </div>
          </PermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default RouteWiseWeatherSetup;
