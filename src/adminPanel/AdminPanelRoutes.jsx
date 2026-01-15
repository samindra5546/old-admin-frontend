import { lazy } from '@loadable/component';

/**
 Always convert imports to lazy imports
 **/
//#region Admin Panel Components Lazy Imports

const AirlineWisePageSetup = lazy(
  () => import('./pages/AirlineWisePageSetup.jsx')
);
const AirlineWiseSeatClass = lazy(
  () => import('./pages/AirlineWiseSeatClass.jsx')
);
const AirlineWiseFlight = lazy(() => import('./pages/AirlineWiseFlight.jsx'));
const AirlineWiseFlightSchedule = lazy(
  () => import('./pages/AirlineWiseFlightSchedule.jsx')
);
const AirlineWiseFlightFacility = lazy(
  () => import('./pages/AirlineWiseFlightFacility.jsx')
);
const AirlineWiseBaggageAllowance = lazy(
  () => import('./pages/AirlineWiseBaggageAllowance.jsx')
);
const AirlineWiseFleet = lazy(() => import('./pages/AirlineWiseFleet.jsx'));
const AirlineWisePopularDestination = lazy(
  () => import('./pages/AirlineWisePopularDestination.jsx')
);
const Overview = lazy(() => import('./pages/Overview2.jsx'));
const PowerBI = lazy(() => import('./pages/PowerBI.jsx'));
const Organization = lazy(() => import('./pages/Organization.jsx'));
const TransactionLogs = lazy(() => import('./pages/TransactionLogs.jsx'));
const DatabaseAuditLogs = lazy(() => import('./pages/DatabaseAuditLogs.jsx'));
const CommonSupplier = lazy(() => import('./pages/CommonSupplier.jsx'));
const B2CUserList = lazy(() => import('./pages/B2CUserList.jsx'));
const B2CUserHistory = lazy(() => import('./pages/B2CUserHistory.jsx'));
const HotDeals = lazy(() => import('./pages/HotDeals.jsx'));
const Advertisement = lazy(() => import('./pages/Advertisement.jsx'));
const SpecialOffer = lazy(() => import('./pages/SpecialOffer.jsx'));
const HolidayPackages = lazy(() => import('./pages/HolidayPackages.jsx'));
const EmailTemplate = lazy(() => import('./pages/EmailTemplate.jsx'));
const PromotionalNotification = lazy(
  () => import('./pages/PromotionalNotification.jsx')
);
const HeroBanner = lazy(() => import('./pages/HeroBanner.jsx'));
const SMSTemplate = lazy(() => import('./pages/SMSTemplate.jsx'));
const GatewayChannel = lazy(() => import('./pages/GatewayChannel.jsx'));
const PaymentMethod = lazy(() => import('./pages/PaymentMethod.jsx'));
const Notifications = lazy(() => import('./pages/PushNotification.jsx'));
const NotificationSetup = lazy(() => import('./pages/NotificationSetup.jsx'));
const PushNotificationPermission = lazy(
  () => import('./pages/PushNotificationPermission.jsx')
);
const Airlines = lazy(() => import('./pages/Airlines.jsx'));
const Airports = lazy(() => import('./pages/Airport.jsx'));
const Company = lazy(() => import('./pages/Company.jsx'));
const Branch = lazy(() => import('./pages/Branch.jsx'));
const City = lazy(() => import('./pages/City.jsx'));
const Country = lazy(() => import('./pages/Country.jsx'));
const Blogs = lazy(() => import('./pages/Blogs.jsx'));

const RouteWisePageSetup = lazy(() => import('./pages/RouteWisePageSetup.jsx'));
const RouteWiseTitleSummary = lazy(
  () => import('./pages/RouteWiseTitleSummary.jsx')
);
const RouteWiseFlightSetup = lazy(
  () => import('./pages/RouteWiseFlightSetup.jsx')
);
const RouteWiseBaggageSetup = lazy(
  () => import('./pages/RouteWiseBaggageSetup.jsx')
);
const RouteWiseMonthlyPrice = lazy(
  () => import('./pages/RouteWiseMonthlyPrice.jsx')
);
const RouteWiseRealTimeFareSetup = lazy(
  () => import('./pages/RouteWiseRealTimeFareSetup.jsx')
);
const RouteWiseWeatherSetup = lazy(
  () => import('./pages/RouteWiseWeatherSetup.jsx')
);
const RouteWiseFlightInformation = lazy(
  () => import('./pages/RouteWiseFlightInformation.jsx')
);

const B2CService = lazy(() => import('./pages/B2CService.jsx'));
const PaymentTransaction = lazy(() => import('./pages/PaymentTransaction.jsx'));
const PaymentReceived = lazy(() => import('./pages/PaymentReceived.jsx'));
const PaymentReceivedAll = lazy(() => import('./pages/PaymentReceivedAll.jsx'));
const GeneralConfiguration = lazy(
  () => import('./pages/GeneralConfiguration.jsx')
);
const EmiConfigurationPage = lazy(() => import('./pages/EmiConfiguration.jsx'));
const PaymentSummaryReport = lazy(
  () => import('./pages/PaymentSummaryReport.jsx')
);
const ManualRefund = lazy(() => import('./pages/ManualRefund.jsx'));
const RefundDetails = lazy(() => import('./pages/RefundDetails.jsx'));
const ToBeRefund = lazy(() => import('./pages/ToBeRefund.jsx'));
const PromotionalBanner = lazy(() => import('./pages/PromotionalBanner.jsx'));
const Banner = lazy(() => import('./pages/Banner.jsx'));
const BankInfo = lazy(() => import('./pages/BankInfo.jsx'));
const BankBinInfo = lazy(() => import('./pages/BankBinInfo.jsx'));
const SupplierType = lazy(() => import('./pages/SupplierTypes.jsx'));
const PointOfContact = lazy(() => import('./pages/PointOfContact.jsx'));
const PaymentGatewayRequestLog = lazy(
  () => import('./pages/PaymentGatewayRequestLog.jsx')
);
const JSONToXMLConversion = lazy(
  () => import('./pages/JSONToXMLConversion.jsx')
);
//#endregion

const AdminPanelRoutes = [
  {
    path: 'overview',
    element: <Overview />
  },
  {
    path: 'power-bi',
    element: <PowerBI />
  },
  {
    path: 'organization',
    element: <Organization />
  },
  {
    path: 'company',
    element: <Company />
  },
  {
    path: 'transaction-logs',
    element: <TransactionLogs />
  },
  {
    path: 'database-audit-logs',
    element: <DatabaseAuditLogs />
  },
  {
    path: 'branch',
    element: <Branch />
  },
  {
    path: 'airlines',
    element: <Airlines />
  },
  {
    path: 'airports',
    element: <Airports />
  },
  {
    path: 'gateway-channel',
    element: <GatewayChannel />
  },
  {
    path: 'payment-method',
    element: <PaymentMethod />
  },
  {
    path: 'bank-info',
    element: <BankInfo />
  },
  {
    path: 'bank-bin-info',
    element: <BankBinInfo />
  },
  {
    path: 'country',
    element: <Country />
  },
  {
    path: 'city',
    element: <City />
  },
  {
    path: 'push-notification',
    element: <Notifications />
  },
  {
    path: 'push-notification-permission',
    element: <PushNotificationPermission />
  },
  {
    path: 'notification-setup',
    element: <NotificationSetup />
  },
  {
    path: 'email-template',
    element: <EmailTemplate />
  },
  {
    path: 'promotional-notification',
    element: <PromotionalNotification />
  },
  {
    path: 'sms-template',
    element: <SMSTemplate />
  },
  {
    path: 'hero-banner',
    element: <HeroBanner />
  },
  {
    path: 'supplier-type',
    element: <SupplierType />
  },
  {
    path: 'b2c-service',
    element: <B2CService />
  },
  {
    path: 'hot-deals',
    element: <HotDeals />
  },
  {
    path: 'Advertisement',
    element: <Advertisement />
  },
  {
    path: 'special-offers',
    element: <SpecialOffer />
  },
  {
    path: 'holiday-packages',
    element: <HolidayPackages />
  },
  {
    path: 'common-supplier',
    element: <CommonSupplier />
  },
  {
    path: 'blogs',
    element: <Blogs />
  },
  {
    path: 'route-wise-page-setup',
    children: [
      {
        path: '',
        element: <RouteWisePageSetup />
      },
      {
        path: ':routePageId/title-summary',
        element: <RouteWiseTitleSummary />
      },
      {
        path: ':routePageId/flight-setup',
        element: <RouteWiseFlightSetup />
      },
      {
        path: ':routePageId/baggage-setup',
        element: <RouteWiseBaggageSetup />
      },
      {
        path: ':routePageId/monthly-price',
        element: <RouteWiseMonthlyPrice />
      },
      {
        path: ':routePageId/real-time-fare-setup',
        element: <RouteWiseRealTimeFareSetup />
      },
      {
        path: ':routePageId/weather-setup',
        element: <RouteWiseWeatherSetup />
      },
      {
        path: ':routePageId/flight-information',
        element: <RouteWiseFlightInformation />
      }
    ]
  },
  // {
  //   path: 'title-summary',
  //   element: <TitleSummary />
  // },
  // {
  //   path: 'flight-setup',
  //   element: <FlightSetup />
  // },

  // {
  //   path: 'baggage-setup',
  //   element: <BaggageSetup />
  // },
  // {
  //   path: 'monthly-price',
  //   element: <MonthlyPrice />
  // },
  // {
  //   path: 'real-time-fare-setup',
  //   element: <RealTimeFareSetup />
  // },
  // {
  //   path: 'weather-setup',
  //   element: <WeatherSetup />
  // },
  // {
  //   path: 'flight-information',
  //   element: <FlightInformation />
  // },
  {
    path: 'payment-received',
    element: <PaymentReceived />
  },
  {
    path: 'payment-summary-report',
    element: <PaymentSummaryReport />
  },
  {
    path: 'payment-transaction',
    element: <PaymentTransaction />
  },
  {
    path: 'payment-received-all',
    element: <PaymentReceivedAll />
  },
  {
    path: 'general-configuration',
    element: <GeneralConfiguration />
  },
  {
    path: 'emi-configuration',
    element: <EmiConfigurationPage />
  },
  {
    path: 'to-be-refund-list',
    element: <ToBeRefund />
  },
  {
    path: 'manual-refund',
    element: <ManualRefund />
  },
  {
    path: 'promotional-banner',
    element: <PromotionalBanner />
  },
  {
    path: 'banner',
    element: <Banner />
  },
  {
    path: 'refund-details',
    element: <RefundDetails />
  },
  {
    path: 'json-to-xml-conversion',
    element: <JSONToXMLConversion />
  },
  {
    path: 'payment-gateway-request-log',
    element: <PaymentGatewayRequestLog />
  },
  {
    path: 'point-of-contact',
    element: <PointOfContact />
  },
  {
    path: 'airline-wise-page-setup',
    children: [
      {
        path: '',
        element: <AirlineWisePageSetup />
      },
      {
        path: ':airlinePageId/popular-destination',
        element: <AirlineWisePopularDestination />
      },
      {
        path: ':airlinePageId/fleet-of-airline',
        element: <AirlineWiseFleet />
      },
      {
        path: ':airlinePageId/baggage-allowance',
        element: <AirlineWiseBaggageAllowance />
      },
      {
        path: ':airlinePageId/flight-facility',
        element: <AirlineWiseFlightFacility />
      },
      {
        path: ':airlinePageId/seat-class',
        element: <AirlineWiseSeatClass />
      },
      {
        path: ':airlinePageId/flight',
        element: <AirlineWiseFlight />
      },
      {
        path: ':airlinePageId/flight-schedule',
        element: <AirlineWiseFlightSchedule />
      }
    ]
  },
  {
    path: '/b2c-user-list',
    children: [
      {
        path: '',
        element: <B2CUserList />
      },
      {
        path: ':id',
        element: <B2CUserHistory />
      }
    ]
  }
];

export default AdminPanelRoutes;
