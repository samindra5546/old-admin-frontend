import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { dateFormatter, timeFormatter } from '../../utilities/dateFormatter';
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

const AirTicketingReport = () => {
  const { page, size } = useUrlPagination();

  const title = 'Air Ticketing Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download excel/CSV file handler
  const { downloadExcelCSVFile, isFileDownloading } = useDownloadExcelCSVFileForFlight();
  const reportDownloadHandler = (downloadType, searchQuery) => {
    downloadExcelCSVFile({
      apiEndpoint: `/api/Report/GetAirTicketingReportExport?Type=${downloadType}&${searchQuery}`,
      fileName: 'AirTicketingReport',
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
        `/api/Report/GetAirTicketingReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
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
              <div className="card-header ">
                <h4 className="card-title">Air Ticketing Report Filter</h4>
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
                        <td colSpan={5}></td>
                        <td colSpan={2}>Booking Date &amp; Time</td>
                        <td colSpan={2}>Issue Date &amp; Time</td>
                        <td colSpan={2}>Cancel Date &amp; Time</td>
                        <td colSpan={2}>Reissue Date &amp; Time</td>
                        <td colSpan={2}>Refund Date &amp; Time</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={4}></td>
                        <td colSpan={2}>Supplier Commission</td>
                        <td colSpan={2}>Markup</td>
                        <td colSpan={5}></td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th>Pax Name</th>
                        <th>Booking ID</th>
                        <th>Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Route</th>
                        <th>Category</th>
                        <th>Supplier PNR</th>
                        <th>Airline PNR</th>
                        <th>Percentage</th>
                        <th>Amount</th>
                        <th>Percentage</th>
                        <th>Amount</th>
                        <th>Carrier</th>
                        <th>Public Base Fare</th>
                        <th>Tax</th>
                        <th>Public Gross Fare</th>
                        <th>Ticket Status</th>
                      </tr>
                    </thead>
                    {allDataLoading ? (
                      <TableLoaderSkeleton />
                    ) : (
                      <>
                        {allData?.data?.data.length === 0 && (
                          <TableEmptyMessage />
                        )}
                        <tbody>
                          {allData?.data?.data.map((data, i) => (
                            <Fragment key={i + 1}>
                              <tr
                                onClick={() => handleClick(i)}
                                className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                <td>{(page - 1) * size + (i + 1)}</td>
                                <td>{data?.userCode}</td>
                                <td>{data?.paxName}</td>
                                <td>{data?.bookingId}</td>
                                <td>{data?.ticketNumber}</td>
                                <td>{dateFormatter(data?.bookingDate)}</td>
                                <td>{timeFormatter(data?.bookingDate)}</td>
                                <td>{dateFormatter(data?.issueDate)}</td>
                                <td>{timeFormatter(data?.issueDate)}</td>
                                <td>{dateFormatter(data?.cancelationDate)}</td>
                                <td>{timeFormatter(data?.cancelationDate)}</td>
                                <td>{dateFormatter(data?.reissueDate)}</td>
                                <td>{timeFormatter(data?.reissueDate)}</td>
                                <td>{dateFormatter(data?.refundDate)}</td>
                                <td>{timeFormatter(data?.refundDate)}</td>
                                <td className="text-pre">
                                  {commaDate(data?.departureDate)}
                                </td>
                                <td className="text-pre">
                                  {commaTime(data?.departureDate)}
                                </td>
                                <td className="text-pre">
                                  {commaDate(data?.arrivalDate)}
                                </td>
                                <td className="text-pre">
                                  {commaTime(data?.arrivalDate)}
                                </td>
                                <td className="text-pre">
                                  {commaText(data?.route)}
                                </td>
                                <td>{data?.category}</td>
                                <td>{data?.supplierPNR}</td>
                                <td>{data?.airLinePNR}</td>

                                <td className="text-end">
                                  {formatNum(data?.supplierCommissionValue)}
                                </td>
                                <td className="text-end">
                                  {formatNum(
                                    data?.totalSupplierCommissionAmount
                                  )}
                                </td>
                                <td>{data?.markupValue}</td>
                                <td className="text-end">
                                  {formatNum(data?.totalMarkupAmount)}
                                </td>

                                <td>{data?.carrier}</td>
                                <td className="text-end">
                                  {formatNum(data?.baseFare)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.tax)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.grossFare)}
                                </td>
                                <td>{data?.ticketStatus}</td>
                              </tr>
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

export default AirTicketingReport;
