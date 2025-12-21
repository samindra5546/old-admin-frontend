import { useMutation } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useUserContext } from '../../context/UserProvider';
import { dateFormatter, timeFormatter } from '../../utilities/dateFormatter';
import { convertToTitleCase, formatNum } from '../../utilities/helperUtils';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import TableEmptyMessage from '../components/SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../components/SharedLayouts/TableLoaderSkeleton';
import { notifyError } from '../components/SharedLayouts/Toaster';
import flightAPI from '../helpers/flightAPI';
import { commaDate, commaText, commaTime } from '../helpers/utilities';
import useFlightReportDownloader from '../hooks/useFlightReportDownloader';
import ReportFilter from './ReportFilter';

const VoidReport = () => {
  const { page, size } = useUrlPagination();
  const companyName = useUserContext()?.userData?.companyName ?? 'FirstTrip';

  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();
  const reportDownloadHandler = (downloadType, apiUrl) => {
    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetVoidReportExport?Type=${downloadType}&${apiUrl}`,
      fallbackFileName: 'VoidReport',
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
        `/api/Report/GetVoidReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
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
      <PageTitle motherMenu="Reports" activeMenu={'Void Report'} />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header ">
                <h4 className="card-title">Void Report Filter</h4>
              </div>
              <div className="card-body">
                <ReportFilter
                  searchFields={searchFields}
                  reportDownloadHandler={reportDownloadHandler}
                  setApiUrl={setApiUrl}
                  mutate={mutate}
                  isLoading={allDataLoading}
                  isFileDownloading={isDownloadingReport}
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
                        <td colSpan={7}></td>
                        <td colSpan={2}>Booking Date &amp; Date</td>
                        <td colSpan={2}>Issue Date &amp; Date</td>
                        <td></td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={3}>Refund Posting Date &amp; Time</td>
                        <td colSpan={25}></td>
                      </tr>
                      <tr>
                        <th>SL</th>
                        <th>User ID</th>
                        <th>User Name</th>
                        <th>Booking ID</th>
                        <th>Pax Name</th>
                        <th>Pax Type</th>
                        <th>Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Route Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Admin User</th>
                        <th>Segment</th>
                        <th>Trip Type</th>
                        <th>Category</th>
                        <th>Refund Route</th>
                        <th>Refund Segment</th>
                        <th>Airline</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Public Base Fare</th>
                        <th>Tax</th>
                        <th>Public Gross Fare</th>
                        <th>Add-Ons</th>
                        <th>Convenience Charge</th>
                        <th>Dynamic Discount</th>
                        <th>Coupon Discount</th>
                        <th>Special Coupon Discount</th>
                        <th>EMI Customer Charge Amount</th>
                        <th>Public Net Fare</th>
                        <th>Refunded Price</th>
                        <th>Public Refund Penalty</th>
                        <th>{companyName} Service Charge for Refund</th>
                        <th>Other Charges for Refund</th>
                        <th>Total Refund Value</th>
                        <th>Ticket Status</th>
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
                                <td>{(page - 1) * size + (i + 1)}</td>
                                <td>{data?.userCode}</td>
                                <td>{data?.userName}</td>
                                <td>{data?.bookingId}</td>
                                <td>{data?.leadPax}</td>
                                <td>{data?.paxType}</td>
                                <td>{data?.ticketNumber}</td>
                                <td>{dateFormatter(data?.bookingDate)}</td>
                                <td>{timeFormatter(data?.bookingDate)}</td>
                                <td>{dateFormatter(data?.issueDate)}</td>
                                <td>{timeFormatter(data?.issueDate)}</td>
                                <td className="text-pre">
                                  {commaText(data?.route)}
                                </td>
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
                                <td>
                                  {dateFormatter(data?.refundPostingDate)}
                                </td>
                                <td>
                                  {timeFormatter(data?.refundPostingDate)}
                                </td>
                                <td>{data?.adminUser}</td>
                                <td>{data?.segment}</td>
                                <td>{data?.tripType}</td>
                                <td>{data?.category}</td>
                                <td>{data?.refundRoute}</td>
                                <td>{data?.refundSegment}</td>
                                <td>{data?.airline}</td>
                                <td>{data?.supplier}</td>
                                <td>{data?.airLinePNR}</td>
                                <td>{data?.supplierPNR}</td>
                                <td className="text-end">
                                  {formatNum(data?.publicBaseFare)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.tax)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.publicGrossFare)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.addOns)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.convenienceCharge)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.dynamicDiscount)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.couponDiscount)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.specialCouponDiscount)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.emiCustomerChargeAmount)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.publicNetFare)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.refundPrice)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.publicRefundPenalty)}
                                </td>
                                <td className="text-end">
                                  {formatNum(
                                    data?.firstTripServiceChargeforRefund
                                  )}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.otherChargesforRefund)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.totalRefundValue)}
                                </td>
                                <td>
                                  {convertToTitleCase(data?.ticketStatus)}
                                </td>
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

export default VoidReport;
