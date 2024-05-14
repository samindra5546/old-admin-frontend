import { useMutation, useQuery } from '@tanstack/react-query';
import React, { useReducer, useState } from 'react';
import { Dropdown, ListGroup, ListGroupItem } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import flightAPI from '../../../flight/helpers/flightAPI';
import NotificationItem from './NotificationItem';

//#region Push Notification Reducer Logic
const SET_INITIAL_NOTIFICATIONS = 'SET_INITIAL_NOTIFICATIONS';
const ADD_NEW_NOTIFICATION = 'ADD_NEW_NOTIFICATION';

function pushNotificationReducer(state, action) {
  let slicedNotifications;

  switch (action.type) {
    case SET_INITIAL_NOTIFICATIONS:
      return {
        unreadNotifications: action.payload?.data?.data,
        unreadCount: action.payload?.data?.totalRecords
      };

    case ADD_NEW_NOTIFICATION:
      slicedNotifications = state.unreadNotifications?.slice(0, 19);
      return {
        unreadNotifications: [action.payload, ...slicedNotifications],
        unreadCount: state.unreadCount + 1
      };

    default:
      return state;
  }
}

const initialState = {
  unreadNotifications: [],
  unreadCount: 0
};
//#endregion

const NotificationToggle = () => {
  const [showSidebar, setShowSidebar] = useState(false);
  // const notifyConn = useSignalRConnection();
  const navigate = useNavigate();

  const [{ unreadNotifications, unreadCount }, dispatch] = useReducer(
    pushNotificationReducer,
    initialState
  );

  const handleSidebarClose = () => {
    setShowSidebar(false);
  };

  const { refetch: refetchUnreadNotifications } = useQuery(
    ['push-notification-for-popover'],
    () =>
      flightAPI(
        '/api/PushNotification/GetAll?PushNotificationFilterTypes=3&PageNumber=1&PageSize=10'
      ),
    {
      onSuccess: ({ data }) => {
        dispatch({ type: SET_INITIAL_NOTIFICATIONS, payload: data });
      }
    }
  );

  // const handlePushNotification = (notification) => {
  //   if (ERROR_NOTIFICATION_TYPES.includes(notification?.pushNotificationType)) {
  //     notifyError(`${notification?.message}`);
  //   } else {
  //     notifySuccess(`${notification?.message}`);
  //   }

  //   dispatch({ type: ADD_NEW_NOTIFICATION, payload: notification });
  // };

  // useLayoutEffect(() => {
  //   notifyConn?.on('PushNotification', handlePushNotification);
  // }, [notifyConn]);

  const { mutateAsync: readNotificationMutationAsync } = useMutation(
    (payload) => flightAPI.put('/api/PushNotification/Update', payload),
    {
      onSuccess: () => {
        refetchUnreadNotifications();
      }
    }
  );

  const handleViewAllNavigation = () => {
    handleSidebarClose();
    navigate('/push-notification');
  };

  const handleNavigation = (path) => {
    if (!path) return;

    navigate(path);
    handleSidebarClose();
  };

  const handleNotificationRead = async (id) => {
    if (!id) return;

    await readNotificationMutationAsync({ id });
  };

  const handleNotificationOnClick = async (data) => {
    if (!data) return;

    const actionPath = getNotificationActionPath(
      data?.pushNotificationType,
      data?.bookingId
    );

    if (actionPath) handleNavigation(actionPath);

    if (!data?.readBy && !data?.readTime) {
      await handleNotificationRead(data?.id);
    }
  };

  return (
    <Dropdown
      id="notification_dropdown"
      align="end"
      show={showSidebar}
      onToggle={() => setShowSidebar((prev) => !prev)}>
      <Dropdown.Toggle
        className="nav-link i-false c-pointer header-nav-toggle notification_toggle"
        variant="">
        <FaBell />
        {!!unreadCount && (
          <span className="badge badge-pill badge-danger notification_badge">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </Dropdown.Toggle>

      <Dropdown.Menu className="p-0 notification_dropdown_popup">
        <ListGroup className="notification_container">
          <ListGroupItem className="notification_header">
            <h6>Notifications</h6>
            <p>
              You have <strong>{unreadCount}</strong> unread messages
            </p>
          </ListGroupItem>

          <div className="notification_container_list">
            {unreadNotifications.map((notification) => (
              <NotificationItem
                key={notification?.id}
                notification={notification}
                handleNotificationOnClick={handleNotificationOnClick}
                handleNotificationRead={handleNotificationRead}
              />
            ))}
          </div>

          <ListGroupItem
            action
            onClick={handleViewAllNavigation}
            className="notification_all_view">
            <p>View all notifications</p>
          </ListGroupItem>
        </ListGroup>
      </Dropdown.Menu>
    </Dropdown>
  );
};

export default NotificationToggle;
