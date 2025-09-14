import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useReducer, useState } from 'react';
import { Dropdown, ListGroup, ListGroupItem } from 'react-bootstrap';
import { FaBell } from 'react-icons/fa';
import { useInView } from 'react-intersection-observer';
import { useNavigate } from 'react-router-dom';
import adminPanelAPI from '../../../adminPanel/helpers/adminPanelAPI';
import { getNotificationActionPath } from '../../../constants/notificationVariables';
import NotificationItem from './NotificationItem';
import PushNotificationListener from './PushNotificationListener';

//#region Push Notification Reducer Logic
const SET_API_PUSH_NOTIFICATION_LIST = 'SET_API_PUSH_NOTIFICATION_LIST';
const INSERT_LIVE_PUSH_NOTIFICATION = 'INSERT_LIVE_PUSH_NOTIFICATION';

function pushNotificationReducer(state, action) {
  switch (action?.type) {
    case SET_API_PUSH_NOTIFICATION_LIST:
      if (!Array.isArray(action?.payload)) return state;
      return (action.payload ?? []).reduce(
        (acc, page) => {
          if (page) {
            if (
              Array.isArray(acc?.unreadNotifications) &&
              Array.isArray(page?.data)
            ) {
              acc.unreadNotifications.push(...page.data);
            }
            if (page?.totalRecords && acc?.unreadCount !== page?.totalRecords) {
              acc.unreadCount = page.totalRecords;
            }
          }
          return acc;
        },
        { unreadNotifications: [], unreadCount: 0 }
      );

    case INSERT_LIVE_PUSH_NOTIFICATION: {
      const pnDto = action?.payload;
      const parsedId = parseInt(pnDto?.id, 10);

      const isInvalidToAdd =
        isNaN(parsedId) ||
        !parsedId ||
        state?.unreadNotifications?.some(({ id }) => id === parsedId);

      if (isInvalidToAdd) {
        return state;
      }

      return {
        unreadCount: (state?.unreadCount ?? 0) + 1,
        unreadNotifications: [
          { ...pnDto, id: parsedId },
          ...(state?.unreadNotifications ?? [])
        ]
      };
    }

    default:
      return state;
  }
}
//#endregion

const NotificationToggle = () => {
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  const [fetchMoreRef, fetchMoreRefInView] = useInView();
  const navigate = useNavigate();

  const [{ unreadNotifications, unreadCount }, notificationDispatcher] =
    useReducer(pushNotificationReducer, {
      unreadNotifications: [],
      unreadCount: 0
    });

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchNotifications
  } = useInfiniteQuery({
    queryKey: ['/api/PushNotification/GetAllByUser'],
    refetchOnReconnect: true,
    queryFn: ({ pageParam = 1, queryKey, signal }) =>
      adminPanelAPI(`${queryKey[0]}?PageNumber=${pageParam}&PageSize=15`, {
        signal
      }).then((res) => res?.data?.data),
    getNextPageParam: (lastPage = {}, allPages = []) =>
      lastPage?.hasNextPage ? allPages?.length + 1 : undefined,
    onSuccess: ({ pages = [] }) => {
      notificationDispatcher({
        type: SET_API_PUSH_NOTIFICATION_LIST,
        payload: pages
      });
    }
  });

  useEffect(() => {
    if (fetchMoreRefInView && hasNextPage) {
      fetchNextPage();
    }
  }, [fetchMoreRefInView]);

  const { mutateAsync: readNotificationMutationAsync } = useMutation(
    ({ id }) => adminPanelAPI.put(`/api/PushNotification/MarkAsRead/${id}`),
    {
      onSuccess: refetchNotifications
    }
  );

  const handleNavigation = (path) => {
    setShowNotificationPanel(false);
    if (path) navigate(path);
  };

  const handleNotificationReadAsync = async (id) => {
    if (id) await readNotificationMutationAsync({ id });
  };

  const handleNotificationOnClickAsync = async (data) => {
    if (!isNaN(data?.id) && data?.id > 0) {
      handleNavigation(getNotificationActionPath(data));

      if (!data?.readTime) await handleNotificationReadAsync(data?.id);
    }
  };

  const handleNewPushNotification = (pnDto) => {
    notificationDispatcher({
      type: INSERT_LIVE_PUSH_NOTIFICATION,
      payload: pnDto
    });
  };

  const notificationSupported =
    'Notification' in window &&
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost');

  return (
    <>
      {notificationSupported && (
        <PushNotificationListener
          handleNewPushNotification={handleNewPushNotification}
          handleNotificationOnClickAsync={handleNotificationOnClickAsync}
        />
      )}

      <Dropdown
        id="notification_dropdown"
        align="end"
        show={showNotificationPanel}
        onToggle={() => setShowNotificationPanel((prev) => !prev)}>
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
                You have
                {unreadNotifications.length <= 0 ? (
                  ' no '
                ) : (
                  <strong> {unreadCount} </strong>
                )}
                unread notifications
              </p>
            </ListGroupItem>

            {unreadNotifications.length <= 0 ? (
              <div className="notification_container_empty" />
            ) : (
              <div className="notification_container_list">
                {unreadNotifications?.map(
                  (notification, idx, notificationList) => (
                    <Fragment key={`${notification?.id}_${idx + 1}`}>
                      <NotificationItem
                        notificationData={notification}
                        handleNotificationReadAsync={
                          handleNotificationReadAsync
                        }
                        handleNotificationOnClickAsync={
                          handleNotificationOnClickAsync
                        }
                      />

                      {unreadCount > 15 &&
                        notificationList?.length >= 15 &&
                        idx === notificationList?.length - 5 && (
                          <div ref={fetchMoreRef} />
                        )}
                    </Fragment>
                  )
                )}

                {!!hasNextPage && (
                  <div className="load_more_container">
                    <button
                      type="button"
                      className="btn btn-primary load_more_btn"
                      disabled={isFetchingNextPage}
                      onClick={() => fetchNextPage()}>
                      {isFetchingNextPage
                        ? 'Loading more notifications...'
                        : 'Load more notifications'}
                    </button>
                  </div>
                )}
              </div>
            )}

            <ListGroupItem
              action
              onClick={() => handleNavigation('/user-profile?t=notifications')}
              className="notification_all_view">
              <p>View all notifications</p>
            </ListGroupItem>
          </ListGroup>
        </Dropdown.Menu>
      </Dropdown>
    </>
  );
};

export default NotificationToggle;
