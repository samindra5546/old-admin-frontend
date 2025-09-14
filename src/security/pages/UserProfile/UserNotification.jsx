import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import adminPanelAPI from '../../../adminPanel/helpers/adminPanelAPI';
import FilterFormBuilder from '../../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../../common/hooks/useUrlPagination';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import TablePagination from '../../../flight/components/Common/TableComponents/TablePagination';
import TableSearchBar from '../../../flight/components/Common/TableComponents/TableSearchBar';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import noContentAvailableSVG from '../../../images/background/empty.svg';
import { prettyDateTime } from '../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const defaultValues = {
  PushNotificationFilterTypes: 1
};

const UserNotification = () => {
  const { page, size, searchParam } = useUrlPagination();
  const [queryFilters, setQueryFilters] = useState('');
  const [show, setShow] = useState(false);

  const { control, handleSubmit, reset } = useForm();

  const {
    data: { data: notificationsData = {} } = {},
    isLoading: isNotificationsLoading
  } = useQuery({
    queryKey: [
      '/api/PushNotification/GetAllByUser',
      searchParam,
      page,
      size,
      queryFilters
    ],
    queryFn: ({ queryKey }) =>
      adminPanelAPI(
        `${queryKey[0]}?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&${queryFilters}`
      ).then((res) => res.data),
    onError: (error) => {
      notifyError(error?.message);
    }
  });

  const {
    data: { data: pushNotificationTypes = [] } = {},
    isLoading: pushNotificationTypesLoading
  } = useQuery({
    queryKey: ['push-notification-types'],
    queryFn: () =>
      adminPanelAPI
        .get('/api/CommonDropdown/DropdownForPushNotificationTypes')
        .then((res) => res.data)
  });

  const {
    data: { data: serviceTypes = [] } = {},
    isLoading: serviceTypesLoading
  } = useQuery({
    queryKey: ['service-types'],
    queryFn: () =>
      adminPanelAPI
        .get('/api/CommonDropdown/DropdownForB2CServiceCode')
        .then((res) => res.data)
  });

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
      name: 'PushNotificationFilterTypes',
      controller: ReactSelectInputController,
      inputProps: {
        options: [
          {
            id: 1,
            name: 'All'
          },
          {
            id: 2,
            name: 'Read'
          },
          {
            id: 3,
            name: 'Unread'
          }
        ]
      }
    }
  ];

  return (
    <div className="card">
      <div className="card-body pb-3 mx-2">
        {/* notification items */}
        <div className="d-flex justify-content-between gap-2">
          <h4 className="card-title">User Push Notifications List</h4>
          <div className="d-flex gap-2 align-items-center">
            <TableSearchBar placeholderText="Enter Request ID" />
            <button
              onClick={() => setShow((prev) => !prev)}
              className={`action-btn-rounded ${
                show ? 'bg-danger' : 'bg-primary'
              }`}>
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
          defaultValues={defaultValues}
        />

        {isNotificationsLoading ? (
          <CustomLoading fullscreen={false} />
        ) : !notificationsData?.data?.length ? (
          <div style={{ height: '250px' }}>
            <img
              className="img-fluid w-100 h-100"
              src={noContentAvailableSVG}
              height={100}
              width={100}
            />
          </div>
        ) : (
          <div className="d-flex flex-column gap-1 mt-3">
            {notificationsData?.data?.map((notification, index) => (
              <div
                className="border p-2 rounded justify-content-between align-items-center row"
                key={notification?.id || index}>
                <div className="col-8 d-flex align-items-center gap-2">
                  <div>
                    <span
                      className="p-1 border d-inline-flex justify-content-center align-items-center  rounded-circle text-primary fw-bold"
                      style={{
                        minWidth: 40,
                        width: 'max-content',
                        height: 'max-content',
                        minHeight: 40
                      }}>
                      {(page - 1) * size + index + 1}
                    </span>
                  </div>

                  <div className="d-flex w-100 flex-column">
                    <div className="d-flex  justify-content-between flex-wrap gap-3">
                      <p className="mb-0 text-primary">
                        {notification?.pushNotificationTypeName}
                      </p>

                      <div className="d-flex gap-3">
                        {notification?.readTime && (
                          <div title="Read time">
                            <span className="text-dark d-flex align-items-center gap-1">
                              <i className="material-icons book_icon fs-4">
                                menu_book
                              </i>
                              {prettyDateTime(notification?.readTime)}
                            </span>
                          </div>
                        )}
                        <div title="Notification time">
                          <span className="text-dark d-flex align-items-center gap-1">
                            <i className="material-icons  time_icon fs-4">
                              schedule
                            </i>
                            {prettyDateTime(notification?.sendTime)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <h5 className="mb-0">{notification?.message}</h5>
                  </div>
                </div>

                <div className="col-3 d-flex flex-column">
                  {
                    <h5 className="mb-0 text-primary">
                      {convertToTitleCase(notification?.serviceName || '')}
                    </h5>
                  }
                  <h5 className="mb-0">{notification?.bookingCode || ''}</h5>
                </div>

                <div className="col-1 d-flex gap-1 align-items-center">
                  <NotificationActions notification={notification} />
                </div>
              </div>
            ))}

            <TablePagination
              totalPages={notificationsData?.totalPages || 0}
              totalRecords={notificationsData?.totalRecords || 0}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const NotificationActions = ({ notification }) => {
  const redirectPath = getNotificationActionPath(notification);
  const queryClient = useQueryClient();

  const {
    mutate: readNotificationMutation,
    isLoading: readNotificationMutationLoading
  } = useMutation(
    ({ id }) => adminPanelAPI.put(`/api/PushNotification/MarkAsRead/${id}`),
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: ['/api/PushNotification/GetAllByUser']
        });
      }
    }
  );
  return (
    <div className="d-flex justify-content-center gap-2">
      <button
        type="button"
        className="btn btn-primary d-flex shadow rounded px-2 align-items-center"
        title="Notification Action"
        disabled={!redirectPath}
        onClick={() => window?.open(redirectPath, '_blank')}>
        <i className="fas fa-link"></i>
      </button>
      <button
        type="button"
        className="btn btn-primary d-flex shadow rounded px-2 align-items-center"
        title="Mark as Read"
        disabled={notification?.readTime || readNotificationMutationLoading}
        onClick={() => readNotificationMutation({ id: notification?.id })}>
        <i className="fas fa-check"></i>
      </button>
    </div>
  );
};

export default UserNotification;
