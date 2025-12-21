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

const ReissueReport = () => {
  const { page, size } = useUrlPagination();
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);
  const companyName = useUserContext()?.userData?.companyName ?? 'FirstTrip';

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();

  const reportDownloadHandler = (downloadType, apiUrl) => {
    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetReissueReportExport?Type=${downloadType}&${apiUrl}`,
      fallbackFileName: 'ReIssueReport',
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
        `/api/Report/GetReissueReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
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
    },
    {
      name: 'reissueAirlinePNR'
    },
    {
      name: 'reissueSupplierPNR'
    }
  ];

  return (
    <Fragment>
      <PageTitle activeMenu="Reissue Report" motherMenu="Reports" />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              <div className="card-header ">
                <h4 className="card-title">ReIssue Report Filter</h4>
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
                        <td colSpan={2}>Booking Date &amp; Time</td>
                        <td colSpan={2}>Issue Date &amp; Time</td>
                        <td></td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={14}></td>
                        <td colSpan={2}>Booking Date & Time</td>
                        <td colSpan={2}>Issue Date & Time</td>
                        <td>Re-Issue Route</td>
                        <td colSpan={2}>All Departures</td>
                        <td colSpan={2}>All Arrivals</td>
                        <td colSpan={20}></td>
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
                        <th>Trip Type</th>
                        <th>Carrier</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Public Gross Fare</th>
                        <th>Total Add-On Charge</th>
                        <th>Convenience Charge</th>
                        <th>Dynamic Discount</th>
                        <th>Coupon Discount</th>
                        <th>Special Coupon Discount</th>
                        <th>EMI Customer Charge Amount</th>
                        <th>Public Net Fare</th>
                        <th>Reissue Ticket Number</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Details</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Re-issue Type</th>
                        <th>Segment Count</th>
                        <th>Airline</th>
                        <th>Supplier</th>
                        <th>Airline PNR</th>
                        <th>Supplier PNR</th>
                        <th>Re-issued Public Gross Fare</th>
                        <th>Reissued Add-ons</th>
                        <th>Reissued Convenience Charge</th>
                        <th>Reissued Dynamic Discount</th>
                        <th>Reissued Coupon Discount</th>
                        <th>Reissued Special Coupon Discount</th>
                        <th>Reissued EMI Customer Charge Amount</th>
                        <th>Reissued Sub-Total</th>
                        <th>Public Price Difference</th>
                        <th>Total Re-Issue Penalty</th>
                        <th>{companyName} Service Charge for Re-Issue</th>
                        <th>Other Charges for Re-Issue</th>
                        <th>Re-Issue Invoice Amount</th>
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
                                <td>{data?.tripType}</td>
                                <td>{data?.carrier}</td>
                                <td>{data?.supplier}</td>
                                <td>{data?.airLinePNR}</td>
                                <td>{data?.supplierPNR}</td>
                                <td className="text-end">
                                  {formatNum(data?.publicGrossFare)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.totalAddOnCharge)}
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
                                <td>{data?.reissueTicketNumber}</td>
                                <td>
                                  {dateFormatter(data?.reissueBookingDate)}
                                </td>
                                <td>
                                  {timeFormatter(data?.reissueBookingDate)}
                                </td>
                                <td>{dateFormatter(data?.reissueIssueDate)}</td>
                                <td>{timeFormatter(data?.reissueIssueDate)}</td>
                                <td>{data?.reissueRouteDetails}</td>
                                <td>
                                  {dateFormatter(data?.reissueDepartureDate)}
                                </td>
                                <td>
                                  {timeFormatter(data?.reissueDepartureDate)}
                                </td>
                                <td>
                                  {dateFormatter(data?.reissueArrivalDate)}
                                </td>
                                <td>
                                  {timeFormatter(data?.reissueArrivalDate)}
                                </td>
                                <td>{data?.reissueTripType}</td>
                                <td>{data?.reissueSegmentCount}</td>
                                <td>{data?.reissueAirline}</td>
                                <td>{data?.reissueSupplier}</td>
                                <td>{data?.reissueAirLinePNR}</td>
                                <td>{data?.reissueSupplierPNR}</td>
                                <td className="text-end">
                                  {formatNum(data?.reissuedPublicGrossFare)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.reissuedAddOns)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.reissuedConvenienceCharge)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.reissuedDynamicDiscount)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.reissuedCouponDiscount)}
                                </td>
                                <td className="text-end">
                                  {formatNum(
                                    data?.reissuedSpecialCouponDiscount
                                  )}
                                </td>
                                <td className="text-end">
                                  {formatNum(
                                    data?.reissuedEMICustomerChargeAmount
                                  )}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.reissuedSubTotal)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.publicPriceDifference)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.totalReIssuePenalty)}
                                </td>
                                <td className="text-end">
                                  {formatNum(
                                    data?.firstTripServiceChargeforReIssue
                                  )}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.otherChargesforReIssue)}
                                </td>
                                <td className="text-end">
                                  {formatNum(data?.reIssueInvoiceAmount)}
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

export default ReissueReport;
