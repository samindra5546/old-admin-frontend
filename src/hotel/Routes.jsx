import { lazy } from '@loadable/component';
import { ServiceWisePropertySupplier } from './components/PropertyWiseSupplier/PropertyWiseSupplier';

const PropertySearchConfig = lazy(() => import('./pages/PropertySearchConfig'));

const CouponReport = lazy(() => import('./pages/CouponReport'));
const EMIReport = lazy(() => import('./pages/EMIReport'));

const HotelCouponSetupPage = lazy(() => import('./pages/HotelCouponSetup'));
const HotelCouponListPage = lazy(() => import('./pages/HotelCouponListPage'));
const HotelSpecialCouponSetupPage = lazy(
  () => import('./pages/HotelSpecialCouponSetupPage')
);
const HotelSpecialCouponListPage = lazy(
  () => import('./pages/HotelSpecialCouponListPage')
);

const ReservationListPage = lazy(
  () => import('./pages/ReservationListPageExtranet')
);
const BookingReport = lazy(() => import('./pages/BookingReport'));
const VoidReport = lazy(() => import('./pages/VoidReport'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

const HotelRefundInitiatePage = lazy(
  () => import('./pages/HotelRefundInitiatePage')
);
const HotelRefundInitiateListPage = lazy(
  () => import('./pages/HotelRefundInitiateListPage')
);

const HotelRefundApprovalPage = lazy(
  () => import('./pages/HotelRefundApprovalPage')
);
const HotelRefundApprovalListPage = lazy(
  () => import('./pages/HotelRefundApprovedListPage')
);

const HotelPendingManualRefundList = lazy(
  () => import('./pages/HotelPendingManualRefundListPage')
);
const HotelPendingManualRefundPage = lazy(
  () => import('./pages/HotelPendingManualRefundPage')
);

const HotelRefundApprovedPage = lazy(
  () => import('./pages/HotelRefundApprovedPage')
);

const HotelRefundedListPage = lazy(
  () => import('./pages/HotelRefundedListPage')
);

const HotelVoidInitiatePage = lazy(
  () => import('./pages/HotelVoidInitiatePage')
);
const RefundReport = lazy(() => import('./pages/RefundReport'));
const HotelRoutes = [
  {
    path: 'hotel-coupon',
    element: <HotelCouponListPage />
  },
  {
    path: 'hotel-coupon/create',
    element: <HotelCouponSetupPage />
  },
  {
    path: 'hotel-special-coupon',
    element: <HotelSpecialCouponListPage />
  },
  {
    path: 'hotel-special-coupon/create',
    element: <HotelSpecialCouponSetupPage />
  },
  {
    path: 'hotel-coupon-report',
    element: <CouponReport />
  },
  {
    path: 'hotel-emi-report',
    element: <EMIReport />
  },
  {
    path: '/hotel-reservation-list',
    element: <ReservationListPage />
  },

  // Refund
  {
    path: '/hotel-reservation-list/refund/:id',
    element: <HotelRefundInitiatePage />
  },
  {
    path: '/hotel-refund-initiate-list',
    element: <HotelRefundInitiateListPage />
  },
  {
    path: '/hotel-refund-initiate-list/approval/:id',
    element: <HotelRefundApprovalPage />
  },
  {
    path: '/hotel-refund-queue-list',
    element: <HotelRefundApprovalListPage />
  },
  {
    path: '/hotel-refund-queue-list/approve/:id',
    element: <HotelPendingManualRefundPage />
  },
  {
    path: '/hotel-pending-manual-refund-list',
    element: <HotelPendingManualRefundList />
  },
  {
    path: '/hotel-pending-manual-refund-list/refunded/:id',
    element: <HotelRefundApprovedPage />
  },
  {
    path: '/hotel-refunded-list',
    element: <HotelRefundedListPage />
  },

  // Void
  {
    path: '/hotel-reservation-list/void/:id',
    element: <HotelVoidInitiatePage />
  },

  {
    path: '/hotel-booking-report',
    element: <BookingReport />
  },
  {
    path: 'hotel-void-report',
    element: <VoidReport />
  },
  {
    path: '/hotel-overview',
    element: <DashboardPage />
  },
  {
    path: 'property-wise-supplier',
    element: <ServiceWisePropertySupplier />
  },
  {
    path: 'property-search-configuration',
    element: <PropertySearchConfig />
  },
  {
    path: '/hotel-refund-report',
    element: <RefundReport />
  }
];

export default HotelRoutes;

