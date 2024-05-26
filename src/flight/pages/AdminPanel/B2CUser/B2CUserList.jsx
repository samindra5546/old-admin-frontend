import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { FaEye } from 'react-icons/fa';
import { MdFileDownload } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import FilterFormBuilder from '../../../../common/components/FormComponents/FilterFormBuilder';
import useUrlPagination from '../../../../common/hooks/useUrlPagination';
import { dateFormatter } from '../../../../utilities/dateFormatter';
import B2CUserUpdateModal from '../../../components/B2CUser/B2CUserUpdateModal';
import CustomTable from '../../../components/Common/TableComponents/CustomTable';
import TablePagination from '../../../components/Common/TableComponents/TablePagination';
import PageTitle from '../../../components/SharedLayouts/PageTitle';
import { downloadExcelCsvFile } from '../../../helpers/downloadExelCsvFile';
import useFlightCreate from './../../../hooks/useFlightCreate';

export default function B2CUserList() {
  // #region defination
  const [userId, setUserId] = useState();
  const [queryFilters, setQueryFilters] = useState('');

  const navigate = useNavigate();
  const { page, size } = useUrlPagination();
  const isUser = !!userId;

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
            View image
            <i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        );
      }
    },

    {
      field: 'action',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            {/* edit action */}
            <button
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit User Info"
              onClick={() => {
                setUserId(row?.id);
                handleOpenUserUpdateModal();
              }}
              disabled={!row?.isActive}>
              <i className="fas fa-edit"></i>
            </button>

            {/* reset passsword action */}
            <button
              className="btn btn-warning shadow btn-xs sharp me-1"
              title="Reset Password"
              onClick={() =>
                passwordResetHandler({
                  email: row?.email || '',
                  userName: `${row?.firstName || ''} ${row?.lastName || ''}`
                })
              }
              disabled={!row?.isActive}>
              <i className="fas fa-key"></i>
            </button>

            {/* change status action */}
            <button
              className={`btn ${
                row?.isActive ? 'btn-info' : 'btn-danger'
              } shadow btn-xs sharp me-1`}
              title="Status"
              onClick={() =>
                statusMutationHandler({
                  userId: row?.id,
                  userName: `${row?.firstName || ''} ${row?.lastName || ''}`,
                  currentStatus: row?.isActive
                })
              }>
              {row?.isActive ? (
                <i className="fas fa-toggle-on"></i>
              ) : (
                <i className="fas fa-toggle-off"></i>
              )}
            </button>

            {/* user history action */}
            <button
              className={`btn btn-secondary shadow btn-xs sharp`}
              title="History"
              onClick={() => navigate(`/b2c-user-list/${row?.id}`)}>
              <i className="fas fa-clock-rotate-left"></i>
            </button>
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
    data: { data: b2cUsersList = {} } = {},
    isLoading: b2cUsersListLoading,
    refetch: b2cUsersListRefetch
  } = useQuery([
    `/api/B2CUser/B2CUserGetAll?PageNumber=${page}&PageSize=${size}&${queryFilters}`
  ]);
  // #endregion

  //download exel/CSV file handler
  const reportDonwloadhandler = (downloadType, searchQuery) => {
    const keyValuePairs = searchQuery.split('&');
    const resultObject = {};
    keyValuePairs.forEach((pair) => {
      const [key, value] = pair.split('=');
      resultObject[key] = isNaN(value) ? value : parseFloat(value) || value;
    });

    downloadExcelCsvFile({
      payload: { ...resultObject, type: downloadType },
      apiEndoint: '/api/Report/GetB2CUserListReportNExport',
      fileName: 'B2CUserReport',
      type: downloadType
    });
  };

  // modal form fields
  const submitActionButtons = [
    {
      id: 1,
      title: ' Filter',
      name: 'view',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-primary px-3'
    },
    {
      id: 2,
      title: ' Excel',
      name: 'excel',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3'
    },
    {
      id: 3,
      title: ' CSV',
      name: 'csv',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3'
    }
  ];

  // #region mutation
  // mutation
  const { mutate: resetPasswordMutation } = useFlightCreate({
    endpoint: '/api/B2CUser/ResetPassword',
    onSuccess: () => {}
  });

  const { mutate: userStatusMutation } = useFlightCreate({
    endpoint: `/api/B2CUser/UpdateB2CUserStatus`,
    useBodyAsParams: true,
    onSuccess: () => {
      b2cUsersListRefetch();
    }
  });

  async function passwordResetHandler({ email, userName }) {
    if (email) {
      const { isConfirmed } = await Swal.fire({
        title: `Reset Password ${isUser && 'for ' + userName}?`,
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, reset it!'
      });

      if (isConfirmed) {
        resetPasswordMutation({ email });
      }
    }
  }

  async function statusMutationHandler({ userId, userName, currentStatus }) {
    if (userId) {
      const { isConfirmed } = await Swal.fire({
        title: `Set Status ${currentStatus ? 'In-Active' : 'Active'} ${
          isUser && 'for ' + userName
        }?`,
        text: `Are you sure to change the status from ${
          currentStatus ? 'Active' : 'Inactive'
        } to ${currentStatus ? 'Inactive' : 'Active'} ?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#9568FF',
        cancelButtonColor: '#d33',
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
            show
            searchFields={searchFields}
            setQueryFilters={setQueryFilters}
            submitActionButtons={submitActionButtons}
            reportDonwloadhandler={reportDonwloadhandler}
          />
        </div>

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
      </div>

      {isUser && (
        <B2CUserUpdateModal
          show={isUser}
          handleClose={handleCloseUserUpdateModal}
          genderType={genderType}
          nationalityOptions={nationalityOptions}
          userId={userId}
          setUserId={setUserId}
          b2cUsersListRefetch={b2cUsersListRefetch}
        />
      )}
    </div>
  );
  // #endregion
}
