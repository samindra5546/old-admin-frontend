import { lazy } from '@loadable/component';

const Announcement = lazy(() => import('./pages/Announcement.jsx'));
const BrandAsset = lazy(() => import('./pages/BrandAsset.jsx'));
const BrandAssetType = lazy(() => import('./pages/BrandAssetType.jsx'));
const BaggagePolicy = lazy(() => import('./pages/BaggagePolicy.jsx'));
const BaggageRule = lazy(() => import('./pages/BaggageRule.jsx'));
const BookingPolicy = lazy(() => import('./pages/BookingPolicy.jsx'));
const BenefitItem = lazy(() => import('./pages/BenefitItem.jsx'));
const BenefitItemCategory = lazy(
  () => import('./pages/BenefitItemCategory.jsx')
);
const CancellationRatioAdm = lazy(
  () => import('./pages/CancellationRatioAdm.jsx')
);
const FeedbackManagement = lazy(() => import('./pages/FeedbackManagement.jsx'));
const ExtraBaggageDetail = lazy(() => import('./pages/ExtraBaggageDetail.jsx'));
const CheckInCounter = lazy(() => import('./pages/CheckInCounter.jsx'));
const DedicatedBusService = lazy(
  () => import('./pages/DedicatedBusService.jsx')
);
const DestinationMatrix = lazy(() => import('./pages/DestinationMatrix.jsx'));
const Job = lazy(() => import('./pages/Job.jsx'));
const JobCategory = lazy(() => import('./pages/JobCategory.jsx'));
const PolicySection = lazy(() => import('./pages/PolicySection.jsx'));
const PolicyText = lazy(() => import('./pages/PolicyText.jsx'));
const RouteFeeSetup = lazy(() => import('./pages/RouteFeeSetup.jsx'));
const SalesOutlet = lazy(() => import('./pages/SalesOutlet.jsx'));
const PolicySetup = lazy(() => import('./pages/PolicySetup.jsx'));
const TravelAlert = lazy(() => import('./pages/TravelAlert.jsx'));
const TravelRequirement = lazy(() => import('./pages/TravelRequirement.jsx'));
const TripOffer = lazy(() => import('./pages/TripOffer.jsx'));

const CmsRoutes = [
  {
    path: 'announcement',
    element: <Announcement />
  },
  {
    path: 'brand-asset-type',
    element: <BrandAssetType />
  },
  {
    path: 'brand-asset',
    element: <BrandAsset />
  },
  {
    path: 'benefit-item-category',
    element: <BenefitItemCategory />
  },
  {
    path: 'benefit-item',
    element: <BenefitItem />
  },
  {
    path: 'feedback-management',
    element: <FeedbackManagement />
  },
  {
    path: 'baggage-policy',
    element: <BaggagePolicy />
  },
  {
    path: 'baggage-rule',
    element: <BaggageRule />
  },
  {
    path: 'baggage-rule/:policyTextId',
    element: <BaggageRule />
  },
  {
    path: 'booking-policy',
    element: <BookingPolicy />
  },
  {
    path: 'extra-baggage-detail',
    element: <ExtraBaggageDetail />
  },
  {
    path: 'cancellation-ratio-adm',
    element: <CancellationRatioAdm />
  },
  {
    path: 'dedicated-bus-service',
    element: <DedicatedBusService />
  },
  {
    path: 'destination-matrix',
    element: <DestinationMatrix />
  },
  {
    path: 'trip-offer',
    element: <TripOffer />
  },
  {
    path: 'policy-text',
    element: <PolicyText />
  },
  {
    path: 'check-in-counter',
    element: <CheckInCounter />
  },
  {
    path: 'check-in-counter/:policyTextId',
    element: <CheckInCounter />
  },
  {
    path: 'policy-section',
    element: <PolicySection />
  },
  {
    path: 'policy-setup',
    element: <PolicySetup />
  },
  {
    path: 'route-fee-setup',
    element: <RouteFeeSetup />
  },
  {
    path: 'travel-alert',
    element: <TravelAlert />
  },
  {
    path: 'travel-requirement',
    element: <TravelRequirement />
  },
  {
    path: 'job-category',
    element: <JobCategory />
  },
  {
    path: 'job',
    element: <Job />
  },
  {
    path: 'sales-outlet',
    element: <SalesOutlet />
  }
];

export default CmsRoutes;

