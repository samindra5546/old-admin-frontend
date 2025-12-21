import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Tab, Table, Tabs } from 'react-bootstrap';
import { useParams } from 'react-router-dom';
import B2CUserHistoryFlightBookingListTable from '../../adminPanel/components/AdminPanel/B2CUser/History/Flight/B2CUserHistoryFlightBookingListTable';
import { useUserContext } from '../../context/UserProvider';
import image from '../../images/contacts/5.jpg';
import { dateFormatter, timeFormatter } from '../../utilities/dateFormatter';
import { convertToTitleCase } from '../../utilities/helperUtils';
import PointsLedgerTable from '../components/PointsLedger/PointsLedgerTable';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightQueryClient from '../helpers/flightQueryClient';

const PointsLedger = () => {
  const { id } = useParams();
  const companyPrefix = useUserContext()?.userData?.companyPrefix ?? 'FT';

  const [currentTabId, setCurretTabId] = useState(1);

  const serviceList = {
    1: {
      component: B2CUserHistoryFlightBookingListTable,
      queryClient: flightQueryClient,
      title: 'Flight'
    },
    2: {
      component: PointsLedgerTable,
      queryClient: flightQueryClient,
      title: `${companyPrefix} Club`
    }
  };

  const serviceListForMap = Object.entries(serviceList);

  const {
    data: { data: customersDetailsData = {} } = {},
    isLoading: customersDetailsLoading
  } = useQuery([`/api/Loyalty/GetCustomerDetails?UserId=${id}`, id], {
    enabled: !!id,
    onError: ({ response }) => {
      if (response.data.message) {
        notifyError(response.data.message);
      }
    }
  });

  function conditionalIconClassNameRendering(item) {
    switch (item?.status) {
      case 'Unassigned':
        return 'text-warning';
      case 'InProgress':
        return 'text-info';
      case 'OnHold':
        return 'text-primary';
      case 'Resolved':
        return 'text-success';
      case 'Archived':
        return 'text-danger';
      default:
        return '';
    }
  }

  return (
    <div>
      <PageTitle
        activeMenu="Points Ledger"
        motherMenu="Loyalty Usage Report"
        isBack={true}
      />
      <div className=" m-0 mx-auto ">
        <div className="card p-4">
          {customersDetailsLoading ? (
            <CustomLoading />
          ) : (
            <div className="row">
              <div className="col-xl-12">
                <div className="row ">
                  <div className="col-lg-3 d-flex align-items-center justify-content-center">
                    <img
                      src={customersDetailsData?.userImageUrl || image}
                      alt=""
                      height={'120'}
                      width={'120'}
                      className="rounded-circle"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                  <div className="col-lg-9">
                    <div>
                      <div className="d-flex aligns-items-center justify-content-between mb-4">
                        <h3 className="m-0">
                          {customersDetailsData?.customerName ?? 'N/A'}
                        </h3>
                        <div>
                          <p className="m-0 bg-primary text-white px-2 rounded-3 text-center ">
                            Corporate
                          </p>
                        </div>
                      </div>
                      <Table
                        responsive
                        className="primary-table-bordered  table-container">
                        <thead className="table-light">
                          <tr>
                            <th
                              scope="col"
                              className="fs-6 text-uppercase py-1">
                              Email
                            </th>
                            <th
                              scope="col"
                              className="fs-6 text-uppercase py-1">
                              Primary Phone
                            </th>
                            <th
                              scope="col"
                              className="fs-6 text-uppercase py-1">
                              Secondary Phone
                            </th>
                            <th
                              scope="col"
                              className="fs-6 text-uppercase py-1">
                              Customer ID
                            </th>
                            <th
                              scope="col"
                              className="fs-6 text-uppercase py-1">
                              Account created on
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="">
                              {customersDetailsData?.email ?? 'N/A'}
                            </td>
                            <td className="d-flex gap-1 ">
                              {customersDetailsData.phoneNumberPrimary ?? 'N/A'}
                              {customersDetailsData.phoneNumberPrimary && (
                                <span className="m-0 bg-primary text-white px-1 rounded-3 text-center ">
                                  Primary
                                </span>
                              )}
                            </td>
                            <td className="">
                              {customersDetailsData.phoneNumberPrimary ?? 'N/A'}
                            </td>
                            <td className="">
                              {customersDetailsData?.customerId ?? 'N/A'}
                            </td>
                            <td className="">
                              {customersDetailsData?.accountCreatedOn ? (
                                <>
                                  {dateFormatter(
                                    customersDetailsData?.accountCreatedOn
                                  )}{' '}
                                  <span>:</span>
                                  {timeFormatter(
                                    customersDetailsData?.accountCreatedOn
                                  )}
                                </>
                              ) : (
                                'N/A'
                              )}
                            </td>
                          </tr>
                        </tbody>
                      </Table>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-xl-12 mt-5">
                <>
                  <h4 className="fs-4 mb-2">Personal Information:</h4>
                  <Table
                    responsive
                    className="primary-table-bordered table-container">
                    <thead className="table-light">
                      <tr>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          First Name
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Last Name
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Date of Birth
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Gender
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Nationality
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Passport Number
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Passport Expiry
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Passport Image
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="">
                          {customersDetailsData?.firstName ?? 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.lastName ?? 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.dateOfBirth
                            ? dateFormatter(customersDetailsData?.dateOfBirth)
                            : 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.gender ?? 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.nationality ?? 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.passportNumber ?? 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.passportExpiryDate
                            ? dateFormatter(
                                customersDetailsData?.passportExpiryDate
                              )
                            : 'N/A'}
                        </td>
                        <td className="">
                          {customersDetailsData?.passportImageUrl ? (
                            <a
                              href={customersDetailsData?.passportImageUrl}
                              target="_blank"
                              className="d-flex gap-2 align-items-center"
                              rel="noreferrer">
                              View Image
                              <i className="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                          ) : (
                            <span>N/A</span>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </Table>
                </>
              </div>
              <div className="col-xl-12 mt-3">
                <div>
                  <h4 className="fs-4 mb-2">Travelers Information:</h4>
                  <Table
                    responsive
                    className="primary-table-bordered  table-container">
                    <thead className="table-light">
                      <tr>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          First Name
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Last Name
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Date of Birth
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Gender
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Email
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Phone
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Nationality
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Passport Number
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Passport Expiry
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Passport Image
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Saved?
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Customer?
                        </th>
                      </tr>
                    </thead>
                    {customersDetailsData?.travelerInfoList?.length > 0 ? (
                      <tbody>
                        {customersDetailsData?.travelerInfoList?.map(
                          (item, index) => {
                            return (
                              <tr key={index + 1}>
                                <td>{item?.firstName ?? 'N/A'}</td>
                                <td>{item?.lastName ?? 'N/A'}</td>
                                <td>{dateFormatter(item?.dateOfBirth)}</td>
                                <td>{item?.gender ?? 'N/A'}</td>
                                <td>{item?.email ?? 'N/A'}</td>
                                <td>{item?.phone ?? 'N/A'}</td>
                                <td>{item?.nationality ?? 'N/A'}</td>
                                <td>{item?.passportNumber ?? 'N/A'}</td>
                                <td className="">
                                  {item?.passportExpiryDate
                                    ? dateFormatter(item?.passportExpiryDate)
                                    : 'N/A'}
                                </td>
                                <td className="">
                                  {item?.passportFileUrl ? (
                                    <a
                                      href={item?.passportFileUrl}
                                      target="_blank"
                                      className="d-flex gap-2 align-items-center"
                                      rel="noreferrer">
                                      View Image
                                      <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                    </a>
                                  ) : (
                                    'N/A'
                                  )}
                                </td>

                                <td>
                                  {item?.isCustomer ? (
                                    <div className="d-flex ">
                                      {item?.isSaved === true ? (
                                        <div className="d-flex align-items-center">
                                          <i className="fa fa-circle text-success me-1"></i>{' '}
                                          Yes
                                        </div>
                                      ) : (
                                        <div className="d-flex align-items-center">
                                          <i className="fa fa-circle text-danger me-1"></i>{' '}
                                          No
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    'N/A'
                                  )}
                                </td>
                                <td>
                                  {item?.isCustomer ? (
                                    <div className="d-flex ">
                                      {item?.isCustomer === true ? (
                                        <div className="d-flex align-items-center">
                                          <i className="fa fa-circle text-success me-1"></i>{' '}
                                          Yes
                                        </div>
                                      ) : (
                                        <div className="d-flex align-items-center">
                                          <i className="fa fa-circle text-danger me-1"></i>{' '}
                                          No
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    'N/A'
                                  )}
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    ) : (
                      <tbody>
                        <tr>
                          <td colSpan={99} className="text-center py-2">
                            <div className="text-primary fs-6">
                              No data available.
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    )}
                  </Table>
                </div>
              </div>
              <div className="col-xl-12 mt-3">
                <div>
                  <h4 className="fs-4 mb-2">Suppport Information:</h4>
                  <Table
                    responsive
                    className="primary-table-bordered  table-container">
                    <thead className="table-light">
                      <tr>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Support ID
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Created on
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Support Type
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Support Description
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Attachment
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Assisted by
                        </th>
                        <th scope="col" className="fs-6 text-uppercase py-1">
                          Status
                        </th>
                      </tr>
                    </thead>
                    {customersDetailsData?.supportRequests?.length > 0 ? (
                      <tbody>
                        {customersDetailsData?.supportRequests?.map(
                          (item, index) => {
                            return (
                              <tr key={index + 1}>
                                <td>{item?.supportCode ?? 'N/A'}</td>
                                <td>
                                  {item?.createdDate ? (
                                    <>
                                      {' '}
                                      {dateFormatter(item?.createdDate)}{' '}
                                      <span>:</span>
                                      {timeFormatter(item?.createdDate)}
                                    </>
                                  ) : (
                                    'N/A'
                                  )}
                                </td>
                                <td>{item?.supportTypeName ?? 'N/A'}</td>
                                <td>{item?.supportDetails ?? 'N/A'}</td>
                                <td>
                                  {item?.attachmentUrl ? (
                                    <a
                                      href={item?.attachmentUrl}
                                      target="_blank"
                                      className="d-flex gap-2 align-items-center"
                                      rel="noreferrer">
                                      View Attachment
                                      <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                    </a>
                                  ) : (
                                    'N/A'
                                  )}
                                </td>

                                <td>{item?.assignedBy ?? 'N/A'}</td>
                                <td>
                                  {item?.status ? (
                                    <div className="d-flex align-items-center">
                                      <i
                                        className={`fa fa-circle ${conditionalIconClassNameRendering(item)} me-1`}
                                      />
                                      {convertToTitleCase(item?.status)}
                                    </div>
                                  ) : (
                                    'N/A'
                                  )}
                                </td>
                              </tr>
                            );
                          }
                        )}
                      </tbody>
                    ) : (
                      <tbody>
                        <tr>
                          <td colSpan={99} className="text-center py-2">
                            <div className="text-primary fs-6">
                              No data available.
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    )}
                  </Table>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card">
          {/* service details card */}
          <div className="card-header pb-0">
            <Tabs
              id="service-tabs"
              className="custom-tab border-0"
              activeKey={currentTabId}
              onSelect={(key) => {
                setCurretTabId(key);
              }}>
              {serviceListForMap.map(([serviceId, service]) => {
                return (
                  <Tab
                    key={serviceId}
                    eventKey={serviceId}
                    title={service.title}
                  />
                );
              })}
            </Tabs>
          </div>

          <div className="card-body pt-3">
            {serviceListForMap.map(([serviceId, service]) => {
              const ServiceComponent = service.component;
              return (
                !!ServiceComponent &&
                currentTabId.toString() === serviceId.toString() && (
                  <div key={serviceId}>
                    <QueryClientProvider client={service.queryClient}>
                      <ServiceComponent currentTabId={currentTabId} />
                    </QueryClientProvider>
                  </div>
                )
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PointsLedger;
