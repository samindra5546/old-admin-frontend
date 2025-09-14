import { useMutation, useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useState } from 'react';
import { Table } from 'react-bootstrap';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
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
import useDownloadExcelCSVFileForFlight from '../hooks/useDownloadExcelCSVFileForFlight';
import ReportFilter from './ReportFilter';

function IssueReissueReport() {
  const { page, size } = useUrlPagination();

  const title = 'Issue Reissue Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  const { downloadExcelCSVFile, isFileDownloading } = useDownloadExcelCSVFileForFlight();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    downloadExcelCSVFile({
      apiEndpoint: `/api/Report/GetTicketIssueReissueReportExport?Type=${downloadType}&${searchQuery}`,
      requestType: 'GET',
      fileType: downloadType,
      fileName: 'IssueReissueReport'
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
        `/api/Report/GetTicketIssueReissueReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
      ),
    {
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  // getting invoice type
  const { data: { data: invoiceType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForInvoiceTypesFilter'
  ]);

  // getting flight type
  const { data: { data: flightType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForFlightTypes'
  ]);

  // getting platform type
  const { data: { data: platformType = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForPlatformTypes'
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
      label: 'From Date (Ticket Issue)',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'toDate',
      label: "To Date (Ticket Issue)",
      controller: DatePickerController,
      required: true,
      inputProps: {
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
      name: 'invoiceType',
      controller: ReactSelectInputController,
      inputProps: {
        isClearable: true,
        options:
          invoiceType?.map((type) => ({
            id: `${type?.id}`,
            name: type?.name
          })) || []
      }
    }
  ];

  const humanReadableBoolean = (value) => (value ? 'Yes' : 'No');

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
                <h4 className="card-title">Issue Reissue Report Filter</h4>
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
                        <td colSpan={3}>Invoice Info</td>
                        <td colSpan={4}>User Info</td>
                        <td colSpan={32}>Booking Info</td>
                        <td colSpan={12}>Flight Info</td>
                        <td colSpan={7}>Passenger Info</td>
                        <td colSpan={20}>Purchase Info</td>
                        <td colSpan={23}>Selling Info</td>
                        {/* no-names */}
                        <th rowSpan={3}>Transaction ID</th>
                        <th rowSpan={3}>Transaction Date</th>
                        <th rowSpan={3}>Gateway</th>
                        <th rowSpan={3}>Card No/Mobile No</th>
                        <th rowSpan={3}>Transaction Amount</th>
                      </tr>

                      <tr>
                        <th rowSpan={2}>SL</th>
                        {/* sales details */}
                        <th rowSpan={2}>Invoice ID</th>
                        <th rowSpan={2}>Invoice Type</th>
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
                        <th rowSpan={2}>Platform Type</th>
                        <th colSpan={2}>Supplier Info</th>
                        <th rowSpan={2}>Supplier PNR</th>
                        <th rowSpan={2}>Airline PNR</th>
                        <th colSpan={7}>Charge Rates</th>
                        <th colSpan={9}>Discount</th>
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
                        {/* Purchase Info */}
                        <th rowSpan={2}>Base Fare</th>
                        <th rowSpan={2}>Tax</th>
                        <th rowSpan={2}>Exempt AIT Tax</th>
                        <th rowSpan={2}>AIT</th>
                        <th rowSpan={3}>Penalty (Re-issue)</th>
                        <th rowSpan={2}>Supplier Commission</th>
                        <th rowSpan={2}>Supplier Price</th>
                        <th colSpan={10}>Ancillary Services</th>
                        <th rowSpan={2}>Gateway charge</th>
                        <th rowSpan={2}>EMI Charge</th>
                        <th rowSpan={2}>Purchase Price</th>
                        {/* Selling Info */}
                        <th rowSpan={2}>Penalty (Re-issue)</th>
                        <th rowSpan={2}>AIT</th>
                        <th rowSpan={2}>Markup Amount</th>
                        <th colSpan={10}>Ancillary Services</th>
                        <th rowSpan={2}>Dynamic Discount Amount</th>
                        <th rowSpan={2}>Coupon Discount Amount</th>
                        <th rowSpan={2}>Special Coupon Amount</th>
                        <th rowSpan={2}>Perk Coupon Amount</th>
                        <th rowSpan={2}>Loyalty Redemption Amount</th>
                        <th rowSpan={2}>Service Charge Amount (re-issue)</th>
                        <th rowSpan={2}>Other Charges</th>
                        <th rowSpan={2}>Convenience Fee</th>
                        <th rowSpan={2}>EMI Charge</th>
                        <th rowSpan={2}>Sales Amount</th>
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
                        {/* charge rates */}
                        <th>Purchase AIT</th>
                        <th>Supplier Commission</th>
                        <th>Gateway Charge</th>
                        <th>Convenience Fees</th>
                        <th>EMI Bank Charge</th>
                        <th>EMI Customer Charge</th>
                        <th>Markup</th>
                        {/* discount */}
                        <th>Promo Applied</th>
                        <th>Discount Code</th>
                        <th>Discount Rate</th>
                        <th>Coupon Code</th>
                        <th>Coupon Rate</th>
                        <th>Special Coupon Code</th>
                        <th>Special Coupon Rate</th>
                        <th>Perk Coupon Code</th>
                        <th>Perk Coupon Rate</th>
                        {/* All Departures Without segment */}
                        <th>Date</th>
                        <th>Time</th>
                        {/* All Arrivals Without segment */}
                        <th>Date</th>
                        <th>Time</th>
                        {/* Ancillary Services Purchase */}
                        <th>Baggage</th>
                        <th>Meals/Food</th>
                        <th>Seat</th>
                        <th>Wheel Chair</th>
                        <th>Insurance Fee</th>
                        <th>Baggage protection</th>
                        <th>Smart Delay</th>
                        <th>Flight Alerts</th>
                        <th>Weather Updates</th>
                        <th>ESIM Services</th>
                        {/* Ancillary Services Sells */}
                        <th>Baggage</th>
                        <th>Meals/Food</th>
                        <th>Seat</th>
                        <th>Wheel Chair</th>
                        <th>Insurance Fee</th>
                        <th>Baggage protection</th>
                        <th>Smart Delay</th>
                        <th>Flight Alerts</th>
                        <th>Weather Updates</th>
                        <th>ESIM Services</th>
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
                                  {customRemarksCol(data?.remarks || '')}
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
                                  {data?.platformType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.supplierName}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.supplierType}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.supplierPnr}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.airlinePnr}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {formatNum(data?.purchaseAITRate)}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {formatNum(data?.supplierCommissionRate)}
                                </td>

                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {formatNum(data?.gatewayChargeRate)}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {formatNum(data?.convenienceFeesRate)}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {formatNum(data?.emiBankChargeRate)}
                                </td>
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {formatNum(data?.emiCustomerChargeRate)}
                                </td>

                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.markupRate}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {humanReadableBoolean(
                                    data?.isPromoCodeApplied
                                  )}
                                </td>

                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.discountCode}
                                </td>

                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.discountRate}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.couponCode}
                                </td>

                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.couponDiscountRate}
                                </td>
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.specialCouponCode}
                                </td>

                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.specialCouponDiscountRate}
                                </td>
                                {/* perk coupon code */}
                                <td rowSpan={passengerLength[i] + 1}>
                                  {data?.perkCouponCode}
                                </td>
                                {/* perk coupon rate */}
                                <td
                                  rowSpan={passengerLength[i] + 1}
                                  className="text-end">
                                  {data?.perkCouponDiscountRate}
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
                                    {/* mobile */}
                                    <td>{passenger?.passengerMobile}</td>
                                    {/* email */}
                                    <td>{passenger?.passengerEmail}</td>
                                    {/* passport number */}
                                    <td>{passenger?.passengerPassport}</td>
                                    {/* base fare */}
                                    <td className="text-end">
                                      {formatNum(passenger?.basePurchasePrice)}
                                    </td>
                                    {/* tax */}
                                    <td className="text-end">
                                      {formatNum(passenger?.taxPurchasePrice)}
                                    </td>
                                    {/* exempt tax */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.aitPurchaseExemptTax
                                      )}
                                    </td>
                                    {/* ait */}
                                    <td className="text-end">
                                      {formatNum(passenger?.aitPurchasePrice)}
                                    </td>
                                    {/* penalty (re-issue) */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.reissuePurchasePenalty
                                      )}
                                    </td>
                                    {/* supplier commission */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.supplierPurchaseCommission
                                      )}
                                    </td>
                                    {/* supplier price */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.supplierPurchasePrice
                                      )}
                                    </td>
                                    {/* baggage */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.baggagePurchasePrice
                                      )}
                                    </td>
                                    {/* meals/food */}
                                    <td className="text-end">
                                      {formatNum(passenger?.mealsPurchasePrice)}
                                    </td>
                                    {/* seat */}
                                    <td className="text-end">
                                      {formatNum(passenger?.seatPurchasePrice)}
                                    </td>
                                    {/* wheelchair */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.wheelchairPurchasePrice
                                      )}
                                    </td>
                                    {/* insurance info */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.insurancePurchasePrice
                                      )}
                                    </td>
                                    {/* baggage protection */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.baggageProtectionPurchasePrice
                                      )}
                                    </td>
                                    {/* purchase smart delay */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.flightDelayPurchasePrice
                                      )}
                                    </td>
                                    {/* purchase flight alerts */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.flightNotifyPurchasePrice
                                      )}
                                    </td>
                                    {/* purchase weather updates */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.weatherUpdatePurchasePrice
                                      )}
                                    </td>
                                    {/* purchase esim services */}
                                    <td className="text-end">
                                      {formatNum(passenger?.esimPurchasePrice)}
                                    </td>
                                    {/* gateway charge */}
                                    <td className="text-end">
                                      {formatNum(passenger?.gatewayCharge)}
                                    </td>
                                    {/* emi charge */}
                                    <td className="text-end">
                                      {formatNum(passenger?.emiCharge)}
                                    </td>
                                    {/* purchase price */}
                                    <td className="text-end">
                                      {formatNum(passenger?.totalPurchasePrice)}
                                    </td>
                                    {/* penalty (re-issue) */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.reissueSellingPenalty
                                      )}
                                    </td>
                                    {/* ait */}
                                    <td className="text-end">
                                      {formatNum(passenger?.aitSellingPrice)}
                                    </td>
                                    {/* markup amount */}
                                    <td className="text-end">
                                      {formatNum(passenger?.markupAmount)}
                                    </td>
                                    {/* baggage */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.baggageSellingPrice
                                      )}
                                    </td>
                                    {/* meals/food */}
                                    <td className="text-end">
                                      {formatNum(passenger?.mealsSellingPrice)}
                                    </td>
                                    {/* seat */}
                                    <td className="text-end">
                                      {formatNum(passenger?.seatSellingPrice)}
                                    </td>
                                    {/* wheelchair */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.wheelchairSellingPrice
                                      )}
                                    </td>
                                    {/* insurance fee */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.insuranceSellingPrice
                                      )}
                                    </td>
                                    {/* baggage protection */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.baggageProtectionSellingPrice
                                      )}
                                    </td>
                                    {/* Selling smart delay */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.flightDelaySellingPrice
                                      )}
                                    </td>
                                    {/* Selling flight alerts */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.flightNotifySellingPrice
                                      )}
                                    </td>
                                    {/* Selling weather updates */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.weatherUpdateSellingPrice
                                      )}
                                    </td>
                                    {/* selling esim services */}
                                    <td className="text-end">
                                      {formatNum(passenger?.esimSellingPrice)}
                                    </td>
                                    {/* dynamic discount amount */}
                                    <td className="text-end">
                                      {formatNum(passenger?.discountAmount)}
                                    </td>
                                    {/* coupon discount amount */}
                                    <td className="text-end">
                                      {formatNum(passenger?.couponAmount)}
                                    </td>
                                    {/* special coupon amount */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.specialCouponAmount
                                      )}
                                    </td>
                                    {/* perk coupon amount */}
                                    <td className="text-end">
                                      {formatNum(passenger?.perkCouponAmount)}
                                    </td>
                                    {/* loyalty Redemption Amount */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.loyaltyRedemptionAmount
                                      )}
                                    </td>
                                    {/* service charge */}
                                    <td className="text-end">
                                      {formatNum(passenger?.serviceCharge)}
                                    </td>
                                    {/* other charge */}
                                    <td className="text-end">
                                      {formatNum(passenger?.otherCharge)}
                                    </td>
                                    {/* convenience fee */}
                                    <td className="text-end">
                                      {formatNum(
                                        passenger?.convenienceFeesAmount
                                      )}
                                    </td>
                                    {/* emi charge */}
                                    <td className="text-end">
                                      {formatNum(passenger?.emiCustomerChargeAmount)}
                                    </td>
                                    {/* sales amount */}
                                    <td className="text-end">
                                      {formatNum(passenger?.totalSellingPrice)}
                                    </td>
                                    {/* transaction id */}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.transactionId}
                                      </td>
                                    )}
                                    {/* transaction date */}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {prettyDateTime(
                                          data?.paymentDate,
                                          true
                                        )}
                                      </td>
                                    )}
                                    {/* gateway */}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.paymentGateway}
                                      </td>
                                    )}
                                    {/* card no / mobile no */}
                                    {index === 0 && (
                                      <td rowSpan={passengerLength?.[i] + 1}>
                                        {data?.paymentCardNumber}
                                      </td>
                                    )}
                                    {/* transaction amount */}
                                    {index === 0 && (
                                      <td
                                        className="text-end"
                                        rowSpan={passengerLength?.[i] + 1}>
                                        {formatNum(data?.transactionAmount)}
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
export default IssueReissueReport;
