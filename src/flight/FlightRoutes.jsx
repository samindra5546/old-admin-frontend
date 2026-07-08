import { lazy } from '@loadable/component';

/**
 Always convert imports to lazy imports
 **/
//#region Flight Components Lazy Imports
const GlobalSearchPNR = lazy(() => import('./pages/GlobalSearchPNR.jsx'));
const DynamicAddOnsPolicy = lazy(
  () => import('./pages/DynamicAddOnsPolicy.jsx')
);
const RefundApproval = lazy(
  () => import('./pages/RefundApproval.jsx')
);
const AirlineCabinClassWiseRbd = lazy(
  () => import('./pages/AirlineCabinClassWiseRbd.jsx')
);
const FlightExchangeRules = lazy(
  () => import('./pages/FlightExchangeRules.jsx')
);
const DynamicChargeManagement = lazy(
  () => import('./pages/DynamicChargeManagement.jsx')
);
const PointsLedger = lazy(() => import('./pages/PointsLedger.jsx'));
const SendMailSms = lazy(() => import('./pages/SendMailSms.jsx'));
const LoyaltyUsageReport = lazy(() => import('./pages/LoyaltyUsageReport.jsx'));
const CouponPhone = lazy(() => import('./pages/CouponPhone.jsx'));
const CouponEmail = lazy(() => import('./pages/CouponEmail.jsx'));
const Partner = lazy(() => import('./pages/Partner.jsx'));
const SpenderRuleConfiguration = lazy(
  () => import('./pages/SpenderRuleConfiguration.jsx')
);
const InactiveUserConfiguration = lazy(
  () => import('./pages/InactiveUserConfiguration.jsx')
);
const LoyaltyPointConfiguration = lazy(
  () => import('./pages/LoyaltyPointConfiguration.jsx')
);
const LoyaltyCategories = lazy(() => import('./pages/LoyaltyCategories.jsx'));
const LoyaltyPointConversion = lazy(
  () => import('./pages/LoyaltyPointConversion.jsx')
);
const AirlineWiseSalesReport = lazy(
  () => import('./pages/AirlineWiseSalesReport.jsx')
);
const RouteWiseSalesReport = lazy(
  () => import('./pages/RouteWiseSalesReport.jsx')
);
const SupplierWiseSalesReport = lazy(
  () => import('./pages/SupplierWiseSalesReport.jsx')
);
const PaymentMethodBankInformation = lazy(
  () => import('./pages/PaymentMethodBankInformation.jsx')
);
const FailedAutoTickets = lazy(() => import('./pages/FailedAutoTickets.jsx'));
const RefundRequests = lazy(() => import('./pages/RefundRequests.jsx'));
const ReissueRequests = lazy(() => import('./pages/ReissueRequests.jsx'));
const AllTickets = lazy(() => import('./pages/AllTickets.jsx'));
const InvoiceRegistry = lazy(() => import('./pages/InvoiceRegistry.jsx'));
const SplitTicket = lazy(() => import('./pages/SplitTicket.jsx'));
const CancelledBookings = lazy(() => import('./pages/CancelledBookings.jsx'));
const ChargeManagement = lazy(() => import('./pages/ChargeManagement.jsx'));
const CodeShareBlock = lazy(() => import('./pages/CodeShareBlock.jsx'));
const ComboFareConfiguration = lazy(
  () => import('./pages/ComboFareConfiguration.jsx')
);
const EscalatedTickets = lazy(() => import('./pages/EscalatedTickets.jsx'));
const FailedPayments = lazy(() => import('./pages/FailedPayments.jsx'));
const ManuallyIssuedTickets = lazy(
  () => import('./pages/ManuallyIssuedTickets.jsx')
);
const DynamicSupplierCommision = lazy(
  () => import('./pages/DynamicSupplierCommision.jsx')
);
const FlownTicketReport = lazy(() => import('./pages/FlownTicketReport.jsx'));
const RefundReport = lazy(() => import('./pages/RefundReport.jsx'));

const PendingManualRefund = lazy(
  () => import('./pages/PendingManualRefund.jsx')
);
const RefundApprovalQueue = lazy(
  () => import('./pages/RefundApprovalQueue.jsx')
);
const IssueReissueReport = lazy(
  () => import('./pages/IssueReissueFlatReport.jsx')
);
const TicketRefundReport = lazy(() => import('./pages/TicketRefundReport.jsx'));
const PaymentReversalReport = lazy(
  () => import('./pages/PaymentReversalReport.jsx')
);
const ReissueReport = lazy(() => import('./pages/ReissueReport.jsx'));
const TicketModeration = lazy(() => import('./pages/TicketModeration.jsx'));
const PendingManualTicket = lazy(
  () => import('./pages/PendingManualTicket.jsx')
);
const VoidTickets = lazy(() => import('./pages/VoidTickets.jsx'));
const PaymentReversal = lazy(() => import('./pages/PaymentReversal.jsx'));
const RefundedTickets = lazy(() => import('./pages/RefundedTickets.jsx'));
const CancelledTickets = lazy(() => import('./pages/CancelledTickets.jsx'));
const InvalidTickets = lazy(() => import('./pages/InvalidTickets.jsx'));
const BusinessClassTickets = lazy(
  () => import('./pages/InvalidBusinessTickets.jsx')
);
const ReIssuedTickets = lazy(() => import('./pages/ReIssuedTickets.jsx'));
const AutoIssuedTickets = lazy(() => import('./pages/AutoIssuedTickets.jsx'));
const DynamicMarkup = lazy(() => import('./pages/DynamicMarkup.jsx'));
const PaymentMethodCardInformation = lazy(
  () => import('./pages/PaymentMethodCardInformation.jsx')
);
const SpecialCoupon = lazy(() => import('./pages/SpecialCoupon.jsx'));
const Coupon = lazy(() => import('./pages/Coupon.jsx'));
const CouponDynamicConfiguration = lazy(
  () => import('./pages/CouponDynamicConfiguration.jsx')
);
const CurrencyConversion = lazy(() => import('./pages/CurrencyConversion.jsx'));
const BookingRestrictions = lazy(
  () => import('./pages/BookingRestrictions.jsx')
);
const DefaultMarkup = lazy(() => import('./pages/DefaultMarkup.jsx'));
const TopAirlines = lazy(() => import('./pages/TopAirlines.jsx'));
const TravelInsurance = lazy(() => import('./pages/TravelInsurance.jsx'));
const AncillaryService = lazy(() => import('./pages/AncillaryService.jsx'));
const Supplier = lazy(() => import('./pages/Supplier.jsx'));
const DefaultSupplierCommission = lazy(
  () => import('./pages/DefaultSupplierCommission.jsx')
);

const Campaign = lazy(() => import('./pages/Campaign.jsx'));

const Currency = lazy(() => import('./pages/Currency.jsx'));

const CheapestFlight = lazy(() => import('./pages/CheapestFlight.jsx'));

const VoidReport = lazy(() => import('./pages/VoidReport.jsx'));
const AirTicketingReport = lazy(() => import('./pages/AirTicketingReport.jsx'));
const TicketImportByPNR = lazy(() => import('./pages/TicketImportByPNR.jsx'));
const GenerateNewInvoice = lazy(() => import('./pages/GenerateNewInvoice.jsx'));

const RBDWiseSalesReport = lazy(() => import('./pages/RBDWiseSalesReport.jsx'));

const TicketIssueReport = lazy(() => import('./pages/TicketIssueReport.jsx'));
const DynamicDiscount = lazy(() => import('./pages/DynamicDiscount.jsx'));
const AirlineTourCode = lazy(() => import('./pages/AirlineTourCode.jsx'));

const InsuranceRequest = lazy(() => import('./pages/InsuranceRequest.jsx'));
const AncillaryRequest = lazy(() => import('./pages/AncillaryRequest.jsx'));
const InsuranceReport = lazy(() => import('./pages/InsuranceReport.jsx'));
const AncillaryReport = lazy(() => import('./pages/AncillaryReport.jsx'));
const SupplierAddOn = lazy(() => import('./pages/SupplierAddOn.jsx'));
const EmiReport = lazy(() => import('./pages/EmiReport.jsx'));
const CouponReport = lazy(() => import('./pages/CouponReport.jsx'));
const FarePolicy = lazy(() => import('./pages/FarePolicy.jsx'));
const AllianceConfiguration = lazy(
  () => import('./pages/AllianceConfiguration.jsx')
);
//#endregion

const FlightRoutes = [
  {
    path: 'global-search-pnr',
    element: <GlobalSearchPNR />
  },
  {
    path: 'supplier',
    element: <Supplier />
  },
  {
    path: 'default-supplier-commission',
    element: <DefaultSupplierCommission />
  },
  {
    path: 'dynamic-supplier-commission',
    element: <DynamicSupplierCommision />
  },
  {
    path: 'default-markup',
    element: <DefaultMarkup />
  },
  {
    path: 'dynamic-markup',
    element: <DynamicMarkup />
  },
  {
    path: 'payment-method-bank-information',
    element: <PaymentMethodBankInformation />
  },
  {
    path: 'payment-method-card-information',
    element: <PaymentMethodCardInformation />
  },
  {
    path: 'campaign',
    element: <Campaign />
  },
  {
    path: 'coupon',
    element: <Coupon />
  },
  {
    path: 'spender-rule-configuration',
    element: <SpenderRuleConfiguration />
  },
  {
    path: 'inactive-user-configuration',
    element: <InactiveUserConfiguration />
  },
  {
    path: 'loyalty-point-configuration',
    element: <LoyaltyPointConfiguration />
  },
  {
    path: 'loyalty-category',
    element: <LoyaltyCategories />
  },
  {
    path: 'loyalty-point-conversion',
    element: <LoyaltyPointConversion />
  },
  {
    path: 'partner',
    element: <Partner />
  },
  {
    path: 'coupon/:id/phone-number',
    element: <CouponPhone />
  },
  {
    path: 'coupon/:id/email',
    element: <CouponEmail />
  },
  {
    path: 'coupon/:id/dynamic-configuration',
    element: <CouponDynamicConfiguration />
  },
  {
    path: 'top-airlines',
    element: <TopAirlines />
  },
  {
    path: 'travel-insurance',
    element: <TravelInsurance />
  },
  {
    path: 'ancillary-service',
    element: <AncillaryService />
  },
  {
    path: 'currency',
    element: <Currency />
  },
  {
    path: 'currency-conversion',
    element: <CurrencyConversion />
  },
  {
    path: 'special-coupon',
    element: <SpecialCoupon />
  },
  {
    path: 'booking-restrictions',
    element: <BookingRestrictions />
  },
  {
    path: 'charge-management',
    element: <ChargeManagement />
  },
  {
    path: 'code-share-block',
    element: <CodeShareBlock />
  },
  {
    path: 'combo-fare-configuration',
    element: <ComboFareConfiguration />
  },
  {
    path: 'all-tickets',
    element: <AllTickets />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId',
    element: <InvoiceRegistry />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/split-ticket',
    element: <SplitTicket />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/mark-as-issued',
    element: <TicketImportByPNR />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/mark-as-reissued',
    element: <TicketImportByPNR />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/generate-new-invoice',
    element: <GenerateNewInvoice />
  },
  {
    path: ':parentMenu/invoice-registry/:bookingId/update-invoice/:invoiceId',
    element: <GenerateNewInvoice />
  },
  {
    path: 'auto-issued-tickets',
    element: <AutoIssuedTickets />
  },
  {
    path: 'cancelled-tickets',
    element: <CancelledTickets />
  },
  {
    path: 'reissued-tickets',
    element: <ReIssuedTickets />
  },
  {
    path: 'invalid-tickets',
    element: <InvalidTickets />
  },
  {
    path: 'invalid-business-tickets',
    element: <BusinessClassTickets />
  },
  {
    path: 'refunded-tickets',
    element: <RefundedTickets />
  },
  {
    path: 'void-tickets',
    element: <VoidTickets />
  },
  {
    path: 'payment-reversal',
    element: <PaymentReversal />
  },
  {
    path: 'cancelled-bookings',
    element: <CancelledBookings />
  },
  {
    path: 'failed-auto-tickets',
    element: <FailedAutoTickets />
  },
  {
    path: 'refund-requests',
    element: <RefundRequests />
  },
  {
    path: 'reissue-requests',
    element: <ReissueRequests />
  },
  {
    path: 'failed-payments',
    element: <FailedPayments />
  },
  {
    path: 'escalated-tickets',
    element: <EscalatedTickets />
  },
  {
    path: 'manually-issued-tickets',
    element: <ManuallyIssuedTickets />
  },
  {
    path: 'cheapest-flight',
    element: <CheapestFlight />
  },
  {
    path: 'void-report',
    element: <VoidReport />
  },
  {
    path: 'ticket-refund-report',
    element: <TicketRefundReport />
  },
  {
    path: 'payment-reversal-report',
    element: <PaymentReversalReport />
  },
  {
    path: 'issue-reissue-report',
    element: <IssueReissueReport />
  },
  {
    path: 'flown-ticket-report',
    element: <FlownTicketReport />
  },
  {
    path: 'reissue-report',
    element: <ReissueReport />
  },
  {
    path: 'refund-report',
    element: <RefundReport />
  },
  {
    path: 'air-ticketing',
    element: <AirTicketingReport />
  },
  {
    path: 'ticket-issue-report',
    element: <TicketIssueReport />
  },
  {
    path: 'ticket-moderation',
    element: <TicketModeration />
  },
  {
    path: 'pending-manual-ticket',
    element: <PendingManualTicket />
  },
  {
    path: 'pending-manual-refund',
    element: <PendingManualRefund />
  },
  {
    path: 'refund-approval-queue',
    element: <RefundApprovalQueue />
  },
  {
    path: 'airline-wise-sales',
    element: <AirlineWiseSalesReport />
  },
  {
    path: 'route-wise-sales',
    element: <RouteWiseSalesReport />
  },
  {
    path: 'supplier-wise-sales',
    element: <SupplierWiseSalesReport />
  },
  {
    path: 'rbd-wise-sales',
    element: <RBDWiseSalesReport />
  },
  {
    path: 'dynamic-discount',
    element: <DynamicDiscount />
  },
  {
    path: 'airline-tour-code',
    element: <AirlineTourCode />
  },
  {
    path: 'insurance-request',
    element: <InsuranceRequest />
  },
  {
    path: 'ancillary-request',
    element: <AncillaryRequest />
  },
  {
    path: 'insurance-report',
    element: <InsuranceReport />
  },
  {
    path: 'ancillary-report',
    element: <AncillaryReport />
  },
  {
    path: 'loyalty-usage-report',
    element: <LoyaltyUsageReport />
  },
  {
    path: 'loyalty-usage-report/points-ledger/:id',
    element: <PointsLedger />
  },
  {
    path: 'loyalty-usage-report/send-mail-sms/:id',
    element: <SendMailSms />
  },
  {
    path: 'loyalty-usage-report/send-mail-sms',
    element: <SendMailSms />
  },
  {
    path: 'supplier-add-on',
    element: <SupplierAddOn />
  },
  {
    path: 'emi-report',
    element: <EmiReport />
  },
  {
    path: 'coupon-report',
    element: <CouponReport />
  },
  {
    path: 'fare-policy',
    element: <FarePolicy />
  },
  {
    path: 'alliance-configuration',
    element: <AllianceConfiguration />
  },
  {
    path: 'flight-exchange-rules',
    element: <FlightExchangeRules />
  },
  {
    path: 'dynamic-charge-management',
    element: <DynamicChargeManagement />
  },
  {
    path: 'airline-cabin-class-rbd',
    element: <AirlineCabinClassWiseRbd />
  },
  {
    path: 'dynamic-add-ons-policy',
    element: <DynamicAddOnsPolicy />
  },
  {
    path: 'refund-approval',
    element: <RefundApproval />
  }
];

export default FlightRoutes;
