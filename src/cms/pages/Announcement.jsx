import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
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
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import SimpleTableBuilder from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import Loader from '../../flight/components/SharedLayouts/Loader';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { deleteConfirmation } from '../../flight/helpers/swalConfirmations';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateNumber } from '../../utilities/validationUtils';
import useCmsCreate from '../hooks/useCmsCreate';
import useCmsDelete from '../hooks/useCmsDelete';
import useCmsUpdate from '../hooks/useCmsUpdate';

const announcementTypes = [
  { id: 1, name: 'Announcement' },
  { id: 2, name: 'Important' }
];

const Announcement = () => {
  const [announcementId, setAnnouncementId] = useState(null);
  const inputFormRef = useRef(null);
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const {
    isLoading: allAnnouncementLoading,
    refetch,
    data: { data: allAnnouncement = {} } = {}
  } = useQuery(
    [
      `/api/Announcement/GetAll?Title=${searchParam}&PageSize=${size}&PageNumber=${page}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const announcement_schema = yup.object().shape({
    title: yup
      .string()
      .trim()
      .required('Title is required')
      .max(200, 'Title should be less than 200 characters'),
    link: yup
      .string()
      .url('Please input a valid URL')
      .max(2000, 'Link should be less than 2000 characters'),
    type: validateNumber().required('Type is required'),
    priority: validateNumber().required('Priority is required'),
    isActive: yup.boolean().notRequired()
  });

  // Getting Single Data
  const { refetch: announcementRefetch } = useQuery(
    [`/api/Announcement/Get/${announcementId}`],
    {
      enabled: !!announcementId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setFormValue(data);
      },
      onError: (response) => {
        setAnnouncementId('');
        handleOnErrorValidationMessage(response);
      }
    }
  );

  // Announcement create mutation
  const { mutate: announcementAddMutate, isLoading: announcementLoading } =
    useCmsCreate({
      endpoint: '/api/Announcement/Add',
      onSuccess: () => {
        reset();
        refetch();
      }
    });

  // Announcement update mutation
  const {
    mutate: announcementUpdateMutate,
    isLoading: announcementUpdateLoading
  } = useCmsUpdate({
    endpoint: '/api/Announcement/Update',
    onSuccess: () => {
      refetch();
      reset();
      setAnnouncementId('');
    }
  });

  // Announcement delete mutation
  const { mutate: deleteMutate, isLoading: deleteLoading } = useCmsDelete({
    endpoint: '/api/Announcement/Delete',
    onSuccess: (response) => {
      Swal.fire('Deleted!', `${response.data.message}`, 'success');
      refetch();
      setAnnouncementId('');
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  // Form setup
  const { handleSubmit, setValue, reset, setFocus, clearErrors, control } =
    useForm({
      mode: 'onChange',
      resolver: yupResolver(announcement_schema),
      defaultValues: { isActive: true }
    });

  const onSubmit = (data) => {
    const payload = { ...data, link: data?.link || 'N/A' };

    if (announcementId) {
      payload.id = announcementId;
      announcementUpdateMutate(payload);
    } else {
      announcementAddMutate(payload);
    }
  };

  const setFormValue = (data) => {
    setAnnouncementId(data?.id);
    clearErrors();
    setValue('title', data.title);
    setValue('link', data.link === 'N/A' ? '' : data.link);
    setValue('type', data.type);
    setValue('priority', data.priority);
    setValue('isActive', data.isActive);

    setFocus('title');
  };

  const formInputs = [
    {
      name: 'title',
      label: 'Title',
      required: true
    },
    {
      name: 'link',
      label: 'Link'
    },
    {
      name: 'type',
      required: true,
      label: 'Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: announcementTypes,
        getOptionLabel: (option) => option.name,
        getOptionValue: (option) => option.id
      }
    },
    {
      name: 'priority',
      label: 'Priority',
      required: true,
      inputProps: {
        type: 'number'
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

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'title',
      headerName: 'Title'
    },
    {
      field: 'link',
      headerName: 'Link',
      renderCell: ({ value }) =>
        value && value !== 'N/A' ? (
          <Link to={value} target="_blank">
            Go to link{' '}
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </Link>
        ) : (
          'N/A'
        )
    },
    {
      field: 'type',
      headerName: 'Type',
      renderCell: ({ value }) => {
        const typeObj = announcementTypes.find((t) => t.id === value);
        return typeObj ? typeObj.name : value;
      }
    },
    {
      field: 'priority',
      headerName: 'Priority'
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => setAnnouncementId(row?.id)}
              disabled={announcementId === row?.id}
              className="btn btn-primary shadow btn-xs sharp me-1">
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            {deleteLoading && announcementId === row?.id ? (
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

  const filteredFormInputs = formInputs.filter((input) => !input.hidden);

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Announcement"
        motherMenu="CMS"
        pageContent="Announcement"
      />

      <div className="row">
        <FormPermissionWrapper
          addComponentCode={AdminComponentCode.Add}
          updateComponentCode={AdminComponentCode.Update}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">
                  {announcementId ? 'Update' : 'Create'} Announcement
                </h4>
              </div>
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(onSubmit)}>
                    <SimpleFormBuilder
                      control={control}
                      formInputs={filteredFormInputs}
                    />

                    <SimpleFormActions
                      onFormReset={() => {
                        reset();
                        setAnnouncementId('');
                      }}
                      onUpdateReset={() => announcementRefetch()}
                      isUpdating={announcementId}
                      isLoading={
                        announcementLoading || announcementUpdateLoading
                      }
                    />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </FormPermissionWrapper>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header d-flex justify-content-between flex-wrap gap-2 align-items-center">
                <h4 className="card-title">Announcement List</h4>
                <TableSearchBar placeholderText="Search by Title" />
              </div>
              <div className="card-body">
                <SimpleTableBuilder
                  data={allAnnouncement?.data}
                  columns={columns}
                  isLoading={allAnnouncementLoading}
                />
                <TablePagination
                  totalPages={allAnnouncement?.totalPages}
                  totalRecords={allAnnouncement?.totalRecords}
                />
              </div>
            </div>
          </div>
        </PermissionWrapper>
      </div>
    </Fragment>
  );
};

export default Announcement;
