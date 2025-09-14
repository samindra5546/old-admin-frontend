import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import {
    reportDateFormatter,
    timeFormatter
} from '../../utilities/dateFormatter';
import { formatNum } from '../../utilities/helperUtils';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { commaDate, commaText, commaTime } from '../helpers/utilities';
import useDownloadExcelCSVFileForFlight from '../hooks/useDownloadExcelCSVFileForFlight';
import ReportFilter from './ReportFilter';

const TicketIssueReport = () => {
  const { page, size } = useUrlPagination();

  const title = 'Ticket Issue Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download excel/CSV file handler
  const { isFileDownloading, downloadExcelCSVFile } = useDownloadExcelCSVFileForFlight();
  const reportDownloadHandler = (downloadType, searchQuery) => {
    downloadExcelCSVFile({
      apiEndpoint: `/api/Report/GetTicketIssueReportExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'TicketIssueReport',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  //getting report data
  const {
    mutate,
    isLoading: allDataLoading,
    data: { data: allData } = {}
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Report/GetTicketIssueReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  useEffect(() => {
    !!apiUrl && mutate();
  }, [page, size, mutate]);

  useEffect(() => {
    setClickedRowIndex(null);
  }, [allData?.data?.data]);

  const paxLength = allData?.data?.data?.map((data) => data.paxInfoList.length);

  const searchFields = [
    {
      name: 'fromDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'toDate',
      controller: DatePickerController,
      required: true,
      inputProps: {
        preserveTime: true,
        max: new Date().setHours(23, 59, 59, 999)
      }
    },
    {
      name: 'bookingId'
    },
    {
      name: 'userId'
    },
    {
      name: 'ticketNumber'
    },
    {
      name: 'airlinePNR'
    },
    {
      name: 'supplierPNR'
    }
  ];

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">Ticket Issue Report Filter</h4>
              </div>
              <div className="card-body">
                <ReportFilter
                  searchFields={searchFields}
                  reportDownloadHandler={reportDownloadHandler}
                  setApiUrl={setApiUrl}
                  mutate={mutate}
                  isLoading={allDataLoading}
                  isFileDownloading={isFileDownloading}
                />
              </div>
              {/* new filter end  */}
              {allDataLoading && apiUrl && <CustomLoading fullscreen={false} />}
              {allData?.data?.data && apiUrl && (
                <div className="card-body">
                  <Table
                    responsive
                    className="primary-table-bordered table-bordered">
                    <thead className="thead-primary text-center">
                      <tr
                        className="text-white bg-primary"
                        style={{
                          whiteSpace: 'nowrap',
                          fontWeight: 'bold'
                        }}>
                        <td></td>
                        <td colSpan={2}>Sales Details</td>
                        <td colSpan={4}>User Info</td>
                        <td colSpan={14}>Ticket Info</td>
                        <td colSpan={6}>Passenger Info</td>
                        <td colSpan={15}>Flight Info</td>
                      </tr>
                      <tr>
                        <th rowSpan={2}>SL</th>
                        <th rowSpan={2}>Document ID</th>
                        <th rowSpan={2}>Invoice Type</th>
                        <th rowSpan={2}>User ID</th>
                        <th rowSpan={2}>User Name</th>
                        <th rowSpan={2}>User Mobile</th>
                        <th rowSpan={2}>User Email</th>
                        <th rowSpan={2}>Booking ID</th>
                        <th colSpan={3}>Posting Info</th>
                        <th colSpan={2}>Booking Date &amp; Time</th>
                        <th colSpan={2}>Issue Date &amp; Time</th>
                        <th rowSpan={2}>Trip Type</th>
                        <th colSpan={2}>Supplier Info</th>
                        <th rowSpan={2}>Supplier PNR</th>
                        <th rowSpan={2}>Airline PNR</th>
                        <th rowSpan={2}>Ticket Count</th>
                        <th rowSpan={2}>E-Ticket Number</th>
                        <th rowSpan={2}>Name</th>
                        <th rowSpan={2}>Mobile</th>
                        <th rowSpan={2}>Email</th>
                        <th rowSpan={2}>Type</th>
                        <th rowSpan={2}>Passport/Docs</th>
                        <th rowSpan={2}>Route</th>
                        <th rowSpan={2}>Category</th>
                        <th rowSpan={2}>Stops Over</th>
                        <th rowSpan={2}>Segment Count</th>
                        <th rowSpan={2}>Total Segment</th>
                        <th colSpan={2}>All Departures</th>
                        <th colSpan={2}>All Arrivals</th>
                        <th rowSpan={2}>Carrier</th>
                        <th rowSpan={2}>Cabin Class</th>
                        <th rowSpan={2}>RBD</th>
                        <th rowSpan={2}>Ticket Status</th>
                        <th rowSpan={2}>Sub Total Per Ticket</th>
                        <th rowSpan={2}>Sub Total PNR</th>
                      </tr>
                      <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>User</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Supplier Name</th>
                        <th>Supplier Type</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {allData?.data?.data?.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        <tbody>
                          {allData?.data?.data?.map((data, i) => (
                            <Fragment key={i + 1}>
                              <tr
                                onClick={() => handleClick(i)}
                                className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                <td rowSpan={paxLength[i] + 1}>
                                  {(page - 1) * size + (i + 1)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.documentId}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.documentType}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.userCode}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.userName}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.userMobile}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.userEmail}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.bookingId}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {reportDateFormatter(data?.postingDate)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {timeFormatter(data?.postingDate)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>{data?.user}</td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {reportDateFormatter(data?.bookingDate)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {timeFormatter(data?.bookingDate)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {reportDateFormatter(data?.issueDate)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {timeFormatter(data?.issueDate)}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data?.tripType}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data.supplierName}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data.supplierType}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data.supplierPNR}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data.airlinePNR}
                                </td>
                                <td rowSpan={paxLength[i] + 1}>
                                  {data.ticketCount}
                                </td>
                              </tr>
                              {data.paxInfoList.map((pax, index) => (
                                <tr
                                  key={index + 1}
                                  onClick={() => handleClick(i)}
                                  className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                  {index === 0 ? (
                                    <>
                                      <td>{pax.ticketNumber}</td>
                                      <td>{pax.paxName}</td>
                                      <td>{pax.paxMobile}</td>
                                      <td>{pax.paxEmail}</td>
                                      <td>{pax.paxType}</td>
                                      <td>{pax.paxPassport}</td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {commaText(data?.routeDetails)}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.category}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.stopsOver}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.segmentCount}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.totalSegment}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {commaDate(data?.departureDate)}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {commaTime(data?.departureDate)}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {commaDate(data?.arrivalDate)}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {commaTime(data?.arrivalDate)}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.carrier}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.cabinClass}
                                      </td>
                                      <td rowSpan={paxLength[i] + 1}>
                                        {data?.rbd}
                                      </td>
                                      <td>{pax.ticketStatus}</td>
                                      <td className="text-end">
                                        {formatNum(pax.subTotalPerTicket)}
                                      </td>
                                      <td
                                        rowSpan={paxLength[i] + 1}
                                        className="text-end">
                                        {formatNum(data.subTotalPNR)}
                                      </td>
                                    </>
                                  ) : (
                                    <>
                                      <td>{pax.ticketNumber}</td>
                                      <td>{pax.paxName}</td>
                                      <td>{pax.paxMobile}</td>
                                      <td>{pax.paxEmail}</td>
                                      <td>{pax.paxType}</td>
                                      <td>{pax.paxPassport}</td>
                                      <td>{pax.ticketStatus}</td>
                                      <td className="text-end">
                                        {formatNum(pax.subTotalPerTicket)}
                                      </td>
                                    </>
                                  )}
                                </tr>
                              ))}
                            </Fragment>
                          ))}
                        </tbody>
                      </>
                    )}
                  </Table>

                  <TablePagination
                    totalPages={allData?.data?.totalPages}
                    totalRecords={allData?.data?.totalRecords}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </PermissionWrapper>
    </Fragment>
  );
};

export default TicketIssueReport;
