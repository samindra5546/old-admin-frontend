import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { useForm } from 'react-hook-form';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { getNotificationActionPath } from '../../constants/notificationVariables';
import CustomTable from '../../flight/components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { prettyDateTime } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';

const Notifications = () => {
  const [show, setShow] = useState(false);
  const [queryFilters, setQueryFilters] = useState('');
  const { page, size, searchParam, rollbackPageByRecords } = useUrlPagination();

  const { control, handleSubmit, reset } = useForm();

  const {
    isLoading: allPushNotificationsLoading,
    data: { data: allPushNotifications = {} } = {}
  } = useQuery(
    [
      `/api/PushNotification/GetAll?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
    ],
    {
      onSuccess: ({ data = {} }) => {
        rollbackPageByRecords(data?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const {
    data: { data: pushNotificationTypes = [] } = {},
    isLoading: pushNotificationTypesLoading
  } = useQuery(['/api/CommonDropdown/DropdownForPushNotificationTypes']);

  const {
    data: { data: serviceTypes = [] } = {},
    isLoading: serviceTypesLoading
  } = useQuery(['/api/CommonDropdown/DropdownForB2CServiceCode']);

  const { data: { data: adminUsers = [] } = {}, isLoading: adminUsersLoading } =
    useQuery(['/api/CommonDropdown/GetDropdownForAllUsers']);

  const searchFields = [
    {
      name: 'ServiceId',
      label: 'Service Type',
      controller: ReactSelectInputController,
      inputProps: {
        options: serviceTypes,
        isClearable: true,
        isLoading: serviceTypesLoading
      }
    },
    {
      name: 'PushNotificationType',
      controller: ReactSelectInputController,
      inputProps: {
        options: pushNotificationTypes,
        isClearable: true,
        isLoading: pushNotificationTypesLoading
      }
    },
    {
      name: 'NotificationUserId',
      label: 'Notification User',
      controller: ReactSelectInputController,
      inputProps: {
        options: adminUsers,
        isClearable: true,
        isLoading: adminUsersLoading
      }
    },
    {
      name: 'PushNotificationFilterTypes',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 2,
            name: 'Read'
          },
          {
            id: 3,
            name: 'Unread'
          }
        ],
        isClearable: true
      }
    }
  ];

  const toggleFilterMenu = () => {
    setShow((prev) => {
      if (!prev) {
        return true;
      }

      setQueryFilters('');
      return false;
    });
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center fw-bold',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'serviceName',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'bookingCode'
    },
    {
      field: 'pushNotificationTypeName',
      headerName: 'Notification Type'
    },
    {
      field: 'message',
      headerName: 'Notification Message'
    },
    {
      field: 'userName',
      headerName: 'Notification User'
    },
    {
      field: 'userEmail',
      headerName: 'Notification User Email'
    },
    {
      field: 'sendTime',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'readTime',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'actions',
      headerName: 'Action',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        const redirectPath = getNotificationActionPath(row);

        if (redirectPath) {
          return (
            <div className="d-flex justify-content-center">
              <button
                className="btn btn-primary shadow btn-xs sharp"
                title="Notification Action"
                onClick={() => window?.open(redirectPath, '_blank')}>
                <i className="fas fa-link"></i>
              </button>
            </div>
          );
        }
      }
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu="Push Notification"
        motherMenu="Notification"
        pageContent="Notification"
      />

      <div className="col-lg-12">
        <div className="card">
          <div className="card-header d-block">
            <div className="d-flex justify-content-between gap-2">
              <h4 className="card-title">Push Notifications List</h4>
              <div className="d-flex gap-2 align-items-center">
                <TableSearchBar placeholderText="Enter Request ID" />
                <button
                  className={`action-btn-rounded ${
                    show ? 'bg-danger' : 'bg-primary'
                  }`}
                  onClick={toggleFilterMenu}>
                  <i
                    className={`fa ${
                      show ? 'fa-times' : 'fa-filter'
                    } text-white fs-5 d-block`}
                  />
                </button>
              </div>
            </div>

            <FilterFormBuilder
              control={control}
              handleSubmit={handleSubmit}
              reset={reset}
              show={show}
              searchFields={searchFields}
              setQueryFilters={setQueryFilters}
            />
          </div>

          <div className="card-body table-container">
            <CustomTable
              columns={tableColumns}
              data={allPushNotifications?.data}
              tableLoading={allPushNotificationsLoading}
            />

            <TablePagination
              totalPages={allPushNotifications?.totalPages}
              totalRecords={allPushNotifications?.totalRecords}
            />
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default Notifications;
