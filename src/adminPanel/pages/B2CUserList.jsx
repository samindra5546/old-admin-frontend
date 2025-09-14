import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { notifyError } from '../../flight/components/SharedLayouts/Toaster';
import { dateFormatter } from '../../utilities/dateFormatter';
import { validateEmail } from '../../utilities/validationUtils';
import B2CUserUpdateModal from '../components/AdminPanel/B2CUser/B2CUserUpdateModal';
import adminPanelAPI from '../helpers/adminPanelAPI';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';
import useAdminPanelReportDownloader from '../hooks/useAdminPanelReportDownloader';

const schema = yup
  .object()
  .shape({
    email: validateEmail().notRequired()
  })
  .required();

export default function B2CUserList() {
  // #region defination
  const [userId, setUserId] = useState();
  const [queryFilters, setQueryFilters] = useState('');

  const navigate = useNavigate();
  const { page, size } = useUrlPagination();
  const isUser = !!userId;

  const { control, handleSubmit, reset } = useForm({
    resolver: yupResolver(schema)
  });
  // table column
  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'email'
    },
    {
      field: 'userCode',
      label: 'User ID'
    },
    {
      field: 'firstName'
    },
    {
      field: 'lastName'
    },
    {
      field: 'phone',
      headerName: 'Phone Number'
    },
    {
      field: 'isDeleted'
    },
    {
      field: 'dateOfBirth',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'gender'
    },
    {
      field: 'nationality'
    },
    {
      field: 'passportNumber'
    },
    {
      field: 'passportExpiryDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'passportImageUrl',
      headerName: <>Passport Image</>,
      renderCell: ({ value, row }) => {
        return !!value && !!row?.passportImageFileName ? (
          <a
            href={`${value}/${row?.passportImageFileName}`}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            View image<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        );
      }
    },

    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {/* edit action */}
            <PermissionWrapper componentCode={AdminComponentCode.Update}>
              <button
                className="btn btn-primary shadow btn-xs sharp me-1"
                title="Edit User Info"
                onClick={() => {
                  setUserId(row?.id);
                  handleOpenUserUpdateModal();
                }}
                disabled={!row?.isActive || row?.isDeleted === 'Yes'}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>

            {/* reset passsword action */}
            <PermissionWrapper
              componentCode={AdminComponentCode.B2CUserResetPassword}>
              <button
                className="btn btn-warning shadow btn-xs sharp me-1"
                title="Reset Password"
                onClick={() =>
                  passwordResetHandler({
                    email: row?.email || '',
                    userName: `${row?.firstName || ''} ${row?.lastName || ''}`
                  })
                }
                disabled={!row?.isActive || row?.isDeleted === 'Yes'}>
                <i className="fas fa-key"></i>
              </button>
            </PermissionWrapper>

            {/* change status action */}
            <PermissionWrapper
              componentCode={AdminComponentCode.B2CUserUpdateStatus}>
              <button
                style={{
                  backgroundColor: row?.isActive ? 'green' : '',
                  color: 'white'
                }}
                className={`btn ${
                  row?.isActive ? '' : 'btn-danger'
                } shadow btn-xs sharp me-1`}
                title={row?.isActive ? 'Active' : 'Inactive'}
                onClick={() =>
                  statusMutationHandler({
                    userId: row?.id,
                    userName: `${row?.firstName || ''} ${row?.lastName || ''}`,
                    currentStatus: row?.isActive
                  })
                }
                disabled={row?.isDeleted === 'Yes'}>
                {row?.isActive ? (
                  <i className="fas fa-toggle-on"></i>
                ) : (
                  <i className="fas fa-toggle-off"></i>
                )}
              </button>
            </PermissionWrapper>

            {/* user history action */}
            <PermissionWrapper
              componentCode={AdminComponentCode.B2CUserHistory}>
              <button
                className={`btn btn-secondary shadow btn-xs sharp`}
                title="History"
                onClick={() => navigate(`/b2c-user-list/${row?.id}`)}>
                <i className="fas fa-clock-rotate-left"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  // search column
  const searchFields = [
    {
      name: 'name'
    },
    {
      name: 'userCode'
    },
    {
      name: 'phone',
      label: 'Phone Number',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'email'
    },
    {
      name: 'passportNumber'
    }
  ];

  const handleOpenUserUpdateModal = () => userId && isUser;
  const handleCloseUserUpdateModal = () => setUserId(null);
  // #endregion

  // #region query
  const { data: { data: nationalityOptions = [] } = {} } = useQuery([
    `/api/Country/DropdownForNationality`
  ]);

  const { data: { data: genderType = [] } = {} } = useQuery([
    `/api/CommonDropdown/GetDropdownForGender`
  ]);

  const {
    data: { data: { data: b2cUsersList = {} } = {} } = {},
    mutate,
    isLoading: b2cUsersListLoading
  } = useMutation(
    () =>
      adminPanelAPI.get(
        `/api/B2CUser/B2CUserGetAll?PageNumber=${page}&PageSize=${size}&${queryFilters}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => mutate(), [page, size, queryFilters]);
  // #endregion

  //download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } =
    useAdminPanelReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = value;
    });

    reportDownloaderFn({
      payload: resultObject,
      apiEndpoint: '/api/Report/GetB2CUserListReportNExport',
      fallbackFileName: 'B2CUserReport',
      fileType: downloadType
    });
  };

  // modal form fields
  const submitActionButtons = [
    {
      id: 1,
      title: ' Filter',
      name: 'view',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-primary px-3',
      permissionCode: AdminComponentCode.View
    },
    {
      id: 2,
      title: ' Excel',
      name: 'excel',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: AdminComponentCode.DownloadReport
    },
    {
      id: 3,
      title: ' CSV',
      name: 'csv',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: AdminComponentCode.DownloadReport
    }
  ];

  // #region mutation
  // mutation
  const { mutate: resetPasswordMutation } = useAdminPanelCreate({
    endpoint: '/api/B2CUser/ResetPassword',
    onSuccess: () => {}
  });

  const { mutate: userStatusMutation } = useAdminPanelCreate({
    endpoint: `/api/B2CUser/UpdateB2CUserStatus`,
    useBodyAsParams: true,
    onSuccess: () => {
      mutate();
    }
  });

  async function passwordResetHandler({ email, userName }) {
    if (email) {
      const { isConfirmed } = await Swal.fire({
        title: `Reset Password ${userName.trim().length ? 'for ' + userName : 'for ' + email}?`,
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, reset it!'
      });

      if (isConfirmed) {
        resetPasswordMutation({ email });
      }
    }
  }

  async function statusMutationHandler({ userId, currentStatus }) {
    if (userId) {
      const { isConfirmed } = await Swal.fire({
        text: `Are you sure to change the status from ${
          currentStatus ? 'Active' : 'Inactive'
        } to ${currentStatus ? 'Inactive' : 'Active'} ?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, change it!'
      });

      if (isConfirmed) {
        userStatusMutation({ UserId: userId });
      }
    }
  }
  // #endregion

  // #region presentation
  return (
    <div>
      <PageTitle activeMenu="B2C User List" motherMenu="User Management" />

      <div className="card">
        <div className="card-header d-block">
          <div className="d-flex justify-content-between gap-2">
            <h4 className="card-title">B2C User List</h4>
          </div>

          <FilterFormBuilder
            control={control}
            handleSubmit={handleSubmit}
            reset={reset}
            show
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
            submitActionButtons={submitActionButtons}
            reportDownloadHandler={reportDownloadHandler}
            validationSchema={schema}
            mutate={mutate}
            disableButtons={isDownloadingReport}
          />
        </div>
        <PermissionWrapper componentCode={AdminComponentCode.View}>
          <div className="card-body table-container">
            <CustomTable
              columns={tableColumns}
              data={b2cUsersList?.data}
              tableLoading={b2cUsersListLoading}
            />

            <TablePagination
              totalPages={b2cUsersList?.totalPages}
              totalRecords={b2cUsersList?.totalRecords}
            />
          </div>
        </PermissionWrapper>
      </div>

      {isUser && (
        <B2CUserUpdateModal
          show={isUser}
          handleClose={handleCloseUserUpdateModal}
          genderType={genderType}
          nationalityOptions={nationalityOptions}
          userId={userId}
          setUserId={setUserId}
          b2cUsersListRefetch={mutate}
        />
      )}
    </div>
  );
  // #endregion
}
