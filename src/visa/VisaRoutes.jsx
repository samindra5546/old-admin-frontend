import { lazy } from '@loadable/component';

const TravellerStatus = lazy(() => import('./pages/TravellerStatus'));
const VisaInquiry = lazy(() => import('./pages/VisaInquiry'));
const VisaTypeSetup = lazy(() => import('./pages/VisaTypeSetup'));
const VisaTypeList = lazy(() => import('./pages/VisaTypeList'));
const VisaCountrySetup = lazy(() => import('./pages/VisaCountrySetup'));
const VisaCountryList = lazy(() => import('./pages/VisaCountryList'));
const VisaDashboard = lazy(() => import('./pages/VisaDashboard'));
const VisaBookingSetup = lazy(() => import('./pages/booking/setup'));
const VisaBookingSetupWithoutInquiry = lazy(
  () => import('./pages/booking/manualSetup')
);
const VisaBookingUpdate = lazy(() => import('./pages/booking/update'));
const VisaBookingList = lazy(() => import('./pages/booking/list'));

const VisaServiceCreation = lazy(() => import('./pages/VisaServiceSetup'));

const VisaInquiryPage = lazy(() => import('../visa/pages/VisaInquiryPage'));
const VisaCountryDnd = lazy(() => import('./pages/VisaCountryDnd'));

const VisaServiceList = lazy(() => import('./pages/VisaServiceList'));
const InquiryResponseVisa = lazy(() => import('./pages/InquiryResponseVisa'));
const VisaReport = lazy(() => import('./pages/VisaReport'));
const VisaSupplier = lazy(() => import('./pages/VisaSupplier'));

const VisaRoutes = [
  {
    path: 'visa-inquiry',
    element: <VisaInquiry />
  },
  {
    path: 'traveller-status',
    element: <TravellerStatus />
  },
  {
    path: 'visa-type-list/create',
    element: <VisaTypeSetup />
  },
  {
    path: 'visa-type-list',
    element: <VisaTypeList />
  },
  {
    path: 'visa-country-list/create',
    element: <VisaCountrySetup />
  },
  {
    path: 'visa-country-list',
    element: <VisaCountryList />
  },
  {
    path: 'visa-dashboard',
    element: <VisaDashboard />
  },
  {
    path: 'inquiry-response-visa',
    element: <InquiryResponseVisa />
  },
  {
    path: 'visa-service-list/create',
    element: <VisaServiceCreation />
  },
  {
    path: 'visa-service-list',
    element: <VisaServiceList />
  },
  {
    path: 'visa-report',
    element: <VisaReport />
  },
  {
    path: 'visa-booking-list/create',
    element: <VisaBookingSetup />
  },
  {
    path: 'visa-booking-list/manual-create',
    element: <VisaBookingSetupWithoutInquiry />
  },
  {
    path: 'visa-booking-list/update',
    element: <VisaBookingUpdate />
  },
  {
    path: 'visa-booking-list',
    element: <VisaBookingList />
  },
  {
    path: 'service-wise-supplier',
    element: <VisaSupplier />
  },
  {
    path: 'visa-inquiry-list',
    element: <VisaInquiryPage />
  },
  {
    path: 'visa-country-dnd',
    element: <VisaCountryDnd />
  }
];

export default VisaRoutes;

