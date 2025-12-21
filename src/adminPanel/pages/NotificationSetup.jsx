import { useQuery } from '@tanstack/react-query';
import { Fragment } from 'react';
import { Table } from 'react-bootstrap';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../../flight/components/SharedLayouts/TableEmptyMessage';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';

const NotificationSetup = () => {
  // getting notifications data
  const { refetch, data: { data: allnotifications = [] } = {} } = useQuery(
    [`/api/NotificationSetup/GetAll`],
    {
      onSuccess: () => {},
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  // notifications area save mutation
  const { mutate: notificationAddMutate, isLoading: notificationAddLoading } =
    useAdminPanelCreate({
      endpoint: '/api/NotificationSetup/Add',
      onSuccess: () => {
        refetch();
      }
    });

  const remainNotificationsList = allnotifications?.filter(
    (notification) => notification.isEmailSend || notification.isSmsSend
  );
  return (
    <Fragment>
      <PageTitle
        activeMenu="Notification Setup"
        motherMenu="Configuration"
        pageContent="Notification Setup"
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Notification Setup</h4>
            </div>
            <div className="card-body">
              <Table
                responsive
                className="primary-table-bordered table-bordered">
                <thead className="thead-primary">
                  <tr>
                    <th
                      scope="col"
                      className="text-center"
                      style={{ width: '5%' }}>
                      SL
                    </th>
                    <th scope="col" className="w-50">
                      Menu Area Name
                    </th>
                    <th scope="col" className="text-center">
                      Is Email Send
                    </th>
                    <th scope="col" className="text-center">
                      Is Sms Send
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {!allnotifications?.length ? (
                    <TableEmptyMessage />
                  ) : (
                    allnotifications?.map(
                      (
                        { notificationAreaName, isEmailSend, isSmsSend },
                        idx
                      ) => (
                        <tr key={idx + 1}>
                          <th className="text-center">{idx + 1}</th>
                          <td>{notificationAreaName}</td>
                          <td className="text-center">
                            <input
                              id="isEmailSend"
                              className="form-check-input"
                              type="checkbox"
                              checked={isEmailSend}
                              // onChange={(e) =>
                              //   notificationDispatch({
                              //     type: 'EMAIL',
                              //     payload: {
                              //       status: e.target.checked,
                              //       notificationAreaId
                              //     }
                              //   })
                              // }
                            />
                          </td>
                          <td className="text-center">
                            <input
                              id="isSmsSend"
                              className="form-check-input"
                              type="checkbox"
                              checked={isSmsSend}
                              // onChange={(e) =>
                              //   notificationDispatch({
                              //     type: 'SMS',
                              //     payload: {
                              //       status: e.target.checked,
                              //       notificationAreaId
                              //     }
                              //   })
                              // }
                            />
                          </td>
                        </tr>
                      )
                    )
                  )}
                </tbody>
              </Table>

              <button
                disabled={notificationAddLoading}
                className="btn btn-primary w-100 mt-3"
                onClick={() =>
                  notificationAddMutate({
                    notificationSetupList: remainNotificationsList ?? []
                  })
                }>
                {notificationAddLoading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
};

export default NotificationSetup;
