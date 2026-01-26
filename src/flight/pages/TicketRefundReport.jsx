import { useMutation, useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { useUserContext } from '../../context/UserProvider';
import {
  prettyDateTime,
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
import copyToClipboard from '../helpers/copyToClipboard';
import flightAPI from '../helpers/flightAPI';
import { commaDate, commaTime } from '../helpers/utilities';
import useFlightReportDownloader from '../hooks/useFlightReportDownloader';
import ReportFilter from './ReportFilter';

function TicketRefundReport() {
  const { page, size } = useUrlPagination();
  const companyPrefix = useUserContext()?.userData?.companyPrefix ?? 'FT';

  const title = 'Ticket Refund Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  //download excel/CSV file handler
  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();
  const reportDownloadHandler = (downloadType, searchQuery) => {
    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetTicketRefundReportExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'TicketRefundReport',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  // getting report data
  const {
    mutate,
    isLoading: allDataLoading,
    data: { data: allData } = {}
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Report/GetTicketRefundReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // getting flight type
  const { data: { data: flightType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  // getting platform type
  const { data: { data: platformType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPlatformTypes'
  ]);

  const { data: { data: otherPlatformType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForOtherPlatformTypes'
  ]);

  // getting supplier
  const { data: { data: suppliers = [] } = {} } = useQuery([
    '/api/Supplier/DropdownForSuppliers'
  ]);

  useEffect(() => {
    !!apiUrl && mutate();
  }, [page, size, mutate]);

  useEffect(() => {
    setClickedRowIndex(null);
  }, [allData?.data?.data]);

  const passengerLength = allData?.data?.data?.map(
    (data) => data?.passengerDetails?.length
  );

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
      name: 'supplierPNR'
    },
    {
      name: 'airlinePNR'
    },
    {
      name: 'bookingId'
    },
    {
      name: 'ticketNumber'
    },
    {
      name: 'userId'
    },
    {
      name: 'supplier',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: suppliers
      }
    },
    {
      name: 'flightType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: flightType
      }
    },
    {
      name: 'platformType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: platformType
      }
    },
    {
      name: 'otherPlatformType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options: otherPlatformType
      }
    }
  ];

  const customRemarksCol = (value, maxLength = 25) => {
    if (!value) return;

    const isMaxLength = value?.length > maxLength;
    const displayText = isMaxLength
      ? `${value?.slice(0, maxLength)}...`
      : value;

    return (
      <div
        className="d-flex align-items-center justify-content-between gap-2"
        title={value}>
        <span>{displayText}</span>
        <button
          title="Click to copy"
          onClick={() => copyToClipboard(value)}
          className="btn btn-primary shadow btn-xs sharp me-1">
          <i className="fa-solid fa-copy"></i>
        </button>
      </div>
    );
  };

  return (
    <Fragment>
      <PageTitle motherMenu="Reports" activeMenu={title} />

      <PermissionWrapper componentCode={FlightComponentCode?.View}>
        <div className="row">
          <div className="col-lg-12">
            <div className="card">
              {/* new filter start  */}
              <div className="card-header">
                <h4 className="card-title">Ticket Refund Report Filter</h4>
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
                        <td></td>
                        <td colSpan={4}>Invoice Info</td>
                        <td colSpan={4}>User Info</td>
                        <td colSpan={19}>Booking Info</td>
                        <td colSpan={12}>Flight Info</td>
                        <td colSpan={7}>Passenger Info</td>
                        <td colSpan={24}>Refund Info</td>
                        {/* no-names */}
                        <th rowSpan={3}>Transaction ID</th>
                        <th rowSpan={3}>Transaction Date</th>
                        <th rowSpan={3}>Refund Channel</th>
                        <th rowSpan={3}>Transaction Amount (BDT)</th>
                        <th rowSpan={3}>Transaction Amount (USD)</th>
                        <th rowSpan={3}>Attachment</th>
                      </tr>

                      <tr>
                        <th rowSpan={2}>SL</th>
                        {/* sales details */}
                        <th rowSpan={2}>Invoice ID</th>
                        <th rowSpan={2}>Invoice Type</th>
                        <th rowSpan={2}>
                          Refund <br /> Request Method
                        </th>
                        <th rowSpan={2}>Remarks</th>
                        {/* user info */}
                        <th rowSpan={2}>User ID</th>
                        <th rowSpan={2}>User Name</th>
                        <th rowSpan={2}>User Mobile</th>
                        <th rowSpan={2}>User Email</th>
                        {/* booking info */}
                        <th rowSpan={2}>Booking ID</th>
                        <th colSpan={3}>Manual Issue</th>
                        <th colSpan={2}>Booking</th>
                        <th colSpan={2}>Ticket Issue</th>
                        <th rowSpan={2}>Trip Type</th>
                        <th rowSpan={2}>Special Fare Type</th>
                        <th rowSpan={2}>Branded Fare</th>
                        <th rowSpan={2}>Combo Fare</th>
                        <th rowSpan={2}>Platform Type</th>
                        <th rowSpan={2}>Other Platform Type</th>
                        <th colSpan={3}>Supplier Info</th>
                        <th rowSpan={2}>Supplier PNR</th>
                        <th rowSpan={2}>Airline PNR</th>
                        {/* flight info */}
                        <th rowSpan={2}>Route With Segments</th>
                        <th rowSpan={2}>Flight Type</th>
                        <th rowSpan={2}>Total Stops</th>
                        <th rowSpan={2}>Total Segments</th>
                        <th colSpan={2}>All Departures</th>
                        <th colSpan={2}>All Arrivals</th>
                        <th rowSpan={2}>Carrier</th>
                        <th rowSpan={2}>Cabin Class</th>
                        <th rowSpan={2}>Booking Class</th>
                        <th rowSpan={2}>Ticket Count</th>
                        {/* passenger info */}
                        <th rowSpan={2}>Ticket Status</th>
                        <th rowSpan={2}>E-Ticket Number</th>
                        <th rowSpan={2}>Name</th>
                        <th rowSpan={2}>Type</th>
                        <th rowSpan={2}>Mobile</th>
                        <th rowSpan={2}>Email</th>
                        <th rowSpan={2}>Passport Number</th>
                        {/* Refund Info */}
                        <th rowSpan={2}>Base Fare</th>
                        <th rowSpan={2}>Tax</th>
                        <th rowSpan={2}>Markup</th>
                        <th rowSpan={2}>Air Fare</th>
                        <th rowSpan={2}>Dynamic Discount Code</th>
                        <th rowSpan={2}>Dynamic Discount Amount</th>
                        <th rowSpan={2}>Coupon Discount Code</th>
                        <th rowSpan={2}>Coupon Discount Amount</th>
                        <th rowSpan={2}>Special Coupon Code</th>
                        <th rowSpan={2}>Special Coupon Amount</th>
                        <th rowSpan={2}>Perk Coupon Code</th>
                        <th rowSpan={2}>Perk Coupon Amount</th>
                        <th rowSpan={2}>{companyPrefix} Points</th>
                        <th rowSpan={2}>{companyPrefix}P Redeem Amount</th>
                        <th rowSpan={2}>Total Discount</th>
                        <th rowSpan={2}>Service Charges</th>
                        <th rowSpan={2}>Convenience Fees</th>
                        <th rowSpan={2}>Refund Penalty</th>
                        <th rowSpan={2}>Refund Amount (BDT)</th>
                        <th rowSpan={2}>Refund Amount (USD)</th>
                        <th rowSpan={2}>Refund Type</th>
                        <th rowSpan={2}>Reservation User</th>
                        <th rowSpan={2}>Reconcile User</th>
                        <th rowSpan={2}>Revenue User</th>
                      </tr>

                      <tr>
                        {/* manual issue */}
                        <th>Date</th>
                        <th>Time</th>
                        <th>User</th>
                        {/* booking date & time */}
                        <th>Date</th>
                        <th>Time</th>
                        {/* issue date & time */}
                        <th>Date</th>
                        <th>Time</th>
                        {/* supplier info */}
                        <th>Supplier Name</th>
                        <th>Supplier Type</th>
                        <th>Alliance</th>
                        {/* All Departures */}
                        <th>Date</th>
                        <th>Time</th>
                        {/* All Arrivals */}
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
                                <td rowSpan={passengerLength[i] + 1}>
                                  {(page - 1) * size + (i + 1)}
                                </td>
                                {/* document info */}
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.documentId}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.invoiceType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.refundRequestMethod}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {customRemarksCol(data?.remarks)}
                                </td>
                                {/* user-info */}
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userId}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userMobile}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.userEmail}
                                </td>
                                {/* booking info */}
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.bookingId}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {reportDateFormatter(data?.postingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {timeFormatter(data?.postingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.postingUserName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {reportDateFormatter(data?.bookingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {timeFormatter(data?.bookingDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {reportDateFormatter(data?.issueDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {timeFormatter(data?.issueDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.tripType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.fareType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.isBrandedFare ? 'Yes' : 'No'}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.isComboFare ? 'Yes' : 'No'}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.platformType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.otherPlatformType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.supplierName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.supplierType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.allianceName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.supplierPnr}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.airlinePnr}
                                </td>
                                {/* flight info */}
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.routeDetails}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.category}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.stopsover}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.segmentCount}
                                </td>

                                <td rowSpan={passengerLength[i] + 1}>
                                  {commaDate(data?.departureDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {commaTime(data?.departureDate)}
                                </td>

                                <td rowSpan={passengerLength[i] + 1}>
                                  {commaDate(data?.arrivalDate)}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {commaTime(data?.arrivalDate)}
                                </td>

                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.carrierCode}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.cabinClass}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.bookingClass}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.ticketCount}
                                </td>
                              </tr>
                              {data?.passengerDetails?.map(
                                (passenger, index) => (
                                  <tr
                                    key={index + 1}
                                    onClick={() => handleClick(i)}
                                    className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                    <td>{passenger?.ticketStatus}</td>
                                    <td>{passenger?.eTicketNumber}</td>
                                    <td>{passenger?.passengerName}</td>
                                    <td>{passenger?.passengerType}</td>
                                    <td>{passenger?.passengerMobile}</td>
                                    <td>{passenger?.passengerEmail}</td>
                                    <td>{passenger?.passengerPassport}</td>
                                    <td className="text-end">
                                      {formatNum(passenger?.basePurchasePrice)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.taxPurchasePrice)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.markupAmount)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.airFare)}
                                    </td>
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.discountCode}
                                      </td>
                                    )}
                                    <td className="text-end">
                                      {formatNum(passenger?.discountAmount)}
                                    </td>
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.couponCode}
                                      </td>
                                    )}
                                    <td className="text-end">
                                      {formatNum(passenger?.couponAmount)}
                                    </td>
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.specialCouponCode}
                                      </td>
                                    )}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.specialCouponAmount
                                      )}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(data?.perkCouponCode)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.perkCouponAmount)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(data?.redeemedLoyaltyPoints)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.loyaltyRedemptionAmount
                                      )}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.totalDiscount)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.serviceCharge)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.convenienceFees)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.refundPenalty)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.refundAmount)}
                                    </td>
                                    <td className="text-end">
                                      {formatNum(passenger?.refundAmountUsd)}
                                    </td>
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.isVoid ? 'Void' : 'Refund'}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.reservationUserName}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.reconcileUserName}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.revenueUserName}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.transactionId}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {prettyDateTime(
                                          data?.paymentDate,
                                          true
                                        )}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.paymentGateway}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td
                                        rowSpan={passengerLength?.[i] + 1}
                                        className="text-end">
                                        {formatNum(data?.transactionAmount)}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td
                                        rowSpan={passengerLength?.[i] + 1}
                                        className="text-end">
                                        {formatNum(data?.transactionAmountUsd)}
                                      </td>
                                    )}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.attachmentUrl &&
                                        data?.attachmentPath ? (
                                          <a
                                            href={`${data?.attachmentUrl}/${data?.attachmentPath}`}
                                            target="_blank"
                                            className="d-flex gap-2 align-items-center"
                                            rel="noreferrer">
                                            View Attachment{' '}
                                            <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                          </a>
                                        ) : (
                                          <span>N/A</span>
                                        )}
                                      </td>
                                    )}
                                  </tr>
                                )
                              )}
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
}

export default TicketRefundReport;
