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

function IssueReissueFlatReport() {
  const { page, size } = useUrlPagination();
  const companyPrefix = useUserContext()?.userData?.companyPrefix ?? 'FT';

  const title = 'Issue Reissue Report';
  const [apiUrl, setApiUrl] = useState('');
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const handleClick = (idx) => {
    setClickedRowIndex(idx);
  };

  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetTicketIssueReissueFlatReportExport?Type=${downloadType}&${searchQuery}`,
      requestType: 'GET',
      fileType: downloadType,
      fallbackFileName: 'IssueReissueReport'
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
        `/api/Report/GetTicketIssueReissueFlatReport?PageNumber=${page}&PageSize=${size}&${apiUrl}`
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

  const { data: { data: otherPlatformTypes = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForOtherPlatformTypes'
  ]);

  // getting cabin classes
  const { data: { data: cabinClasses = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForCabinClasses'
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
    (data) => data?.ticketDetails?.length
  );

  const searchFields = [
    {
      name: 'fromDate',
      label: 'From Date (Ticket Issue/Reissue)',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date()
      }
    },
    {
      name: 'toDate',
      label: 'To Date (Ticket Issue/Reissue)',
      controller: DatePickerController,
      required: true,
      inputProps: {
        max: new Date().setHours(23, 59, 59, 999),
        preserveTime: true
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
      name: 'couponCode'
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
        options: otherPlatformTypes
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
    },
    {
      name: 'CabinClasses',
      controller: ReactSelectInputController,
      inputProps: {
        isMulti: true,
        isClearable: true,
        options: cabinClasses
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
                        <td colSpan={36}>Booking Info</td>
                        <td colSpan={10}>Flight Info</td>
                        <td colSpan={9}>Passenger Info</td>
                        <td colSpan={22}>Purchase Info</td>
                        <td colSpan={25}>Selling Info</td>
                        {/* no-names */}
                        <th rowSpan={3}>Transaction ID</th>
                        <th rowSpan={3}>Transaction Date</th>
                        <th rowSpan={3}>Gateway</th>
                        <th rowSpan={3}>Card No/Mobile No</th>
                        <th rowSpan={3}>Transaction Amount (BDT)</th>
                        <th rowSpan={3}>Transaction Amount (USD)</th>
                      </tr>

                      <tr>
                        <th rowSpan={2}>SL</th>
                        {/* sales details */}
                        <th rowSpan={2}>Invoice ID</th>
                        <th rowSpan={2}>Invoice Type</th>
                        <th rowSpan={2}>Reissue Method</th>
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
                        <th colSpan={7}>Charge Rates</th>
                        <th colSpan={10}>Discount</th>
                        {/* flight info */}
                        <th rowSpan={2}>Route With Segments</th>
                        <th rowSpan={2}>Flight Type</th>
                        <th rowSpan={2}>Total Stops</th>
                        <th colSpan={2}>All Departures</th>
                        <th colSpan={2}>All Arrivals</th>
                        <th rowSpan={2}>Carrier</th>
                        <th rowSpan={2}>Cabin Class</th>
                        <th rowSpan={2}>Booking Class</th>
                        {/* passenger info */}
                        <th rowSpan={2}>Ticket Status</th>
                        <th rowSpan={2}>Ticket Count</th>
                        <th rowSpan={2}>Segment Count</th>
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
                        <th colSpan={12}>Ancillary Services</th>
                        <th rowSpan={2}>Gateway charge</th>
                        <th rowSpan={2}>EMI Charge</th>
                        <th rowSpan={2}>Purchase Price</th>
                        {/* Selling Info */}
                        <th rowSpan={2}>Penalty (Re-issue)</th>
                        <th rowSpan={2}>AIT</th>
                        <th rowSpan={2}>Markup Amount</th>
                        <th colSpan={12}>Ancillary Services</th>
                        <th rowSpan={2}>Dynamic Discount Amount</th>
                        <th rowSpan={2}>Coupon Discount Amount</th>
                        <th rowSpan={2}>Special Coupon Amount</th>
                        <th rowSpan={2}>Perk Coupon Amount</th>
                        <th rowSpan={2}>{companyPrefix}P Redeem Amount</th>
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
                        <th>Alliance</th>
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
                        <th>{companyPrefix} Points</th>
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
                        <th>Baggage Protection</th>
                        <th>Refund Protection</th>
                        <th>Smart Delay</th>
                        <th>Flight Alerts</th>
                        <th>Weather Updates</th>
                        <th>ESIM Services</th>
                        <th>Lounge Services</th>
                        {/* Ancillary Services Sells */}
                        <th>Baggage</th>
                        <th>Meals/Food</th>
                        <th>Seat</th>
                        <th>Wheel Chair</th>
                        <th>Insurance Fee</th>
                        <th>Baggage Protection</th>
                        <th>Refund Protection</th>
                        <th>Smart Delay</th>
                        <th>Flight Alerts</th>
                        <th>Weather Updates</th>
                        <th>ESIM Services</th>
                        <th>Lounge Services</th>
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
                              </tr>

                              {data?.ticketDetails?.map((ticket, index) => (
                                <tr
                                  key={index + 1}
                                  onClick={() => handleClick(i)}
                                  className={`${clickedRowIndex === i ? 'selected-row' : ''} `}>
                                  <td>{ticket?.documentId}</td>
                                  <td>{ticket?.invoiceType}</td>
                                  <td>{ticket?.reissueRequestMethod}</td>
                                  <td>
                                    {customRemarksCol(ticket?.remarks || '')}
                                  </td>
                                  {/* user-info */}
                                  <td>{ticket?.userId}</td>
                                  <td>{ticket?.userName}</td>
                                  <td>{ticket?.userMobile}</td>
                                  <td>{ticket?.userEmail}</td>
                                  {/* booking info */}
                                  <td>{ticket?.bookingCode}</td>
                                  <td>
                                    {reportDateFormatter(ticket?.postingDate)}
                                  </td>
                                  <td>{timeFormatter(ticket?.postingDate)}</td>
                                  <td>{ticket?.postingUserName}</td>
                                  <td>
                                    {reportDateFormatter(ticket?.bookingDate)}
                                  </td>
                                  <td>{timeFormatter(ticket?.bookingDate)}</td>
                                  <td>
                                    {reportDateFormatter(ticket?.issueDate)}
                                  </td>
                                  <td>{timeFormatter(ticket?.issueDate)}</td>
                                  <td>{ticket?.tripType}</td>
                                  <td>{ticket?.fareType}</td>
                                  <td>
                                    {ticket?.isBrandedFare ? 'Yes' : 'No'}
                                  </td>
                                  <td>{ticket?.isComboFare ? 'Yes' : 'No'}</td>
                                  <td>{ticket?.platformType}</td>
                                  <td>{ticket?.otherPlatformType}</td>
                                  <td>{ticket?.supplierName}</td>
                                  <td>{ticket?.supplierType}</td>
                                  <td>{ticket?.allianceName}</td>
                                  <td>{ticket?.supplierPnr}</td>
                                  <td>{ticket?.airlinePnr}</td>
                                  <td className="text-end">
                                    {formatNum(ticket?.purchaseAITRate)}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(ticket?.supplierCommissionRate)}
                                  </td>

                                  <td className="text-end">
                                    {formatNum(ticket?.gatewayChargeRate)}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(ticket?.convenienceFeesRate)}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(ticket?.emiBankChargeRate)}
                                  </td>
                                  <td className="text-end">
                                    {formatNum(ticket?.emiCustomerChargeRate)}
                                  </td>

                                  <td className="text-end">
                                    {ticket?.markupRate}
                                  </td>
                                  <td>
                                    {humanReadableBoolean(
                                      ticket?.isPromoCodeApplied
                                    )}
                                  </td>

                                  <td>{ticket?.discountCode}</td>

                                  <td className="text-end">
                                    {ticket?.discountRate}
                                  </td>
                                  <td>{ticket?.couponCode}</td>

                                  <td className="text-end">
                                    {ticket?.couponDiscountRate}
                                  </td>
                                  <td>{ticket?.specialCouponCode}</td>

                                  <td className="text-end">
                                    {ticket?.specialCouponDiscountRate}
                                  </td>
                                  {/* perk coupon code */}
                                  <td>{ticket?.perkCouponCode}</td>
                                  {/* perk coupon rate */}
                                  <td className="text-end">
                                    {ticket?.perkCouponDiscountRate}
                                  </td>
                                  <td className="text-end">
                                    {ticket?.redeemedLoyaltyPoints}
                                  </td>

                                  {/* flight info */}
                                  <td>{ticket?.routeDetails}</td>
                                  <td>{ticket?.category}</td>
                                  <td className="text-end">
                                    {ticket?.stopsover}
                                  </td>
                                  <td>{commaDate(ticket?.departureDate)}</td>
                                  <td>{commaTime(ticket?.departureDate)}</td>

                                  <td>{commaDate(ticket?.arrivalDate)}</td>
                                  <td>{commaTime(ticket?.arrivalDate)}</td>

                                  <td>{ticket?.carrierCode}</td>
                                  <td>{ticket?.cabinClass}</td>
                                  <td>{ticket?.bookingClass}</td>
                                  <td>{ticket?.ticketStatus}</td>
                                  <td className="text-end">
                                    {ticket?.ticketCount}
                                  </td>
                                  <td className="text-end">
                                    {ticket?.segmentCount}
                                  </td>
                                  <td>{ticket?.eTicketNumber}</td>
                                  <td>{ticket?.passengerName}</td>
                                  <td>{ticket?.passengerType}</td>
                                  {/* mobile */}
                                  <td>{ticket?.passengerMobile}</td>
                                  {/* email */}
                                  <td>{ticket?.passengerEmail}</td>
                                  {/* passport number */}
                                  <td>{ticket?.passengerPassport}</td>
                                  {/* base fare */}
                                  <td className="text-end">
                                    {formatNum(ticket?.basePurchasePrice)}
                                  </td>
                                  {/* tax */}
                                  <td className="text-end">
                                    {formatNum(ticket?.taxPurchasePrice)}
                                  </td>
                                  {/* exempt tax */}
                                  <td className="text-end">
                                    {formatNum(ticket?.aitPurchaseExemptTax)}
                                  </td>
                                  {/* ait */}
                                  <td className="text-end">
                                    {formatNum(ticket?.aitPurchasePrice)}
                                  </td>
                                  {/* penalty (re-issue) */}
                                  <td className="text-end">
                                    {formatNum(ticket?.reissuePurchasePenalty)}
                                  </td>
                                  {/* supplier commission */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.supplierPurchaseCommission
                                    )}
                                  </td>
                                  {/* supplier price */}
                                  <td className="text-end">
                                    {formatNum(ticket?.supplierPurchasePrice)}
                                  </td>
                                  {/* baggage */}
                                  <td className="text-end">
                                    {formatNum(ticket?.baggagePurchasePrice)}
                                  </td>
                                  {/* meals/food */}
                                  <td className="text-end">
                                    {formatNum(ticket?.mealsPurchasePrice)}
                                  </td>
                                  {/* seat */}
                                  <td className="text-end">
                                    {formatNum(ticket?.seatPurchasePrice)}
                                  </td>
                                  {/* wheelchair */}
                                  <td className="text-end">
                                    {formatNum(ticket?.wheelchairPurchasePrice)}
                                  </td>
                                  {/* insurance info */}
                                  <td className="text-end">
                                    {formatNum(ticket?.insurancePurchasePrice)}
                                  </td>
                                  {/* baggage protection */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.baggageProtectionPurchasePrice
                                    )}
                                  </td>
                                  {/* refund protection */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.refundProtectionPurchasePrice
                                    )}
                                  </td>
                                  {/* purchase smart delay */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.flightDelayPurchasePrice
                                    )}
                                  </td>
                                  {/* purchase flight alerts */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.flightNotifyPurchasePrice
                                    )}
                                  </td>
                                  {/* purchase weather updates */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.weatherUpdatePurchasePrice
                                    )}
                                  </td>
                                  {/* purchase esim services */}
                                  <td className="text-end">
                                    {formatNum(ticket?.esimPurchasePrice)}
                                  </td>
                                  {/* purchase lounge services */}
                                  <td className="text-end">
                                    {formatNum(ticket?.loungePurchasePrice)}
                                  </td>
                                  {/* gateway charge */}
                                  <td className="text-end">
                                    {formatNum(ticket?.gatewayCharge)}
                                  </td>
                                  {/* emi charge */}
                                  <td className="text-end">
                                    {formatNum(ticket?.emiCharge)}
                                  </td>
                                  {/* purchase price */}
                                  <td className="text-end">
                                    {formatNum(ticket?.totalPurchasePrice)}
                                  </td>
                                  {/* penalty (re-issue) */}
                                  <td className="text-end">
                                    {formatNum(ticket?.reissueSellingPenalty)}
                                  </td>
                                  {/* ait */}
                                  <td className="text-end">
                                    {formatNum(ticket?.aitSellingPrice)}
                                  </td>
                                  {/* markup amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.markupAmount)}
                                  </td>
                                  {/* baggage */}
                                  <td className="text-end">
                                    {formatNum(ticket?.baggageSellingPrice)}
                                  </td>
                                  {/* meals/food */}
                                  <td className="text-end">
                                    {formatNum(ticket?.mealsSellingPrice)}
                                  </td>
                                  {/* seat */}
                                  <td className="text-end">
                                    {formatNum(ticket?.seatSellingPrice)}
                                  </td>
                                  {/* wheelchair */}
                                  <td className="text-end">
                                    {formatNum(ticket?.wheelchairSellingPrice)}
                                  </td>
                                  {/* insurance fee */}
                                  <td className="text-end">
                                    {formatNum(ticket?.insuranceSellingPrice)}
                                  </td>
                                  {/* baggage protection */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.baggageProtectionSellingPrice
                                    )}
                                  </td>
                                  {/* refund protection */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.refundProtectionSellingPrice
                                    )}
                                  </td>
                                  {/* Selling smart delay */}
                                  <td className="text-end">
                                    {formatNum(ticket?.flightDelaySellingPrice)}
                                  </td>
                                  {/* Selling flight alerts */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.flightNotifySellingPrice
                                    )}
                                  </td>
                                  {/* Selling weather updates */}
                                  <td className="text-end">
                                    {formatNum(
                                      ticket?.weatherUpdateSellingPrice
                                    )}
                                  </td>
                                  {/* selling esim services */}
                                  <td className="text-end">
                                    {formatNum(ticket?.esimSellingPrice)}
                                  </td>
                                  {/* selling lounge services */}
                                  <td className="text-end">
                                    {formatNum(ticket?.loungeSellingPrice)}
                                  </td>
                                  {/* dynamic discount amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.discountAmount)}
                                  </td>
                                  {/* coupon discount amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.couponAmount)}
                                  </td>
                                  {/* special coupon amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.specialCouponAmount)}
                                  </td>
                                  {/* perk coupon amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.perkCouponAmount)}
                                  </td>
                                  {/* loyalty redemption amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.loyaltyRedemptionAmount)}
                                  </td>
                                  {/* service charge */}
                                  <td className="text-end">
                                    {formatNum(ticket?.serviceCharge)}
                                  </td>
                                  {/* other charge */}
                                  <td className="text-end">
                                    {formatNum(ticket?.otherCharge)}
                                  </td>
                                  {/* convenience fee */}
                                  <td className="text-end">
                                    {formatNum(ticket?.convenienceFeesAmount)}
                                  </td>
                                  {/* emi charge */}
                                  <td className="text-end">
                                    {formatNum(ticket?.emiCustomerChargeAmount)}
                                  </td>
                                  {/* sales amount */}
                                  <td className="text-end">
                                    {formatNum(ticket?.totalSellingPrice)}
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
                                      {data?.paymentDate}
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
                                  {index === 0 && (
                                    <td
                                      className="text-end"
                                      rowSpan={passengerLength?.[i] + 1}>
                                      {formatNum(data?.transactionAmountUsd)}
                                    </td>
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
}
export default IssueReissueFlatReport;
