import { createColumnHelper } from '@tanstack/react-table';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import {
  useGetQuery,
  usePostMutation,
  usePutMutation
} from '../../../shared/api/Mutations';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import {
  CancelAction,
  EditAction,
  MailAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import useHookForm from '../../../shared/hooks/useHookForm';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import { formattedDate } from '../../../shared/utils/dateFormatter';
import { cancelConfirmation } from '../../../shared/utils/swal';
import { dateFormatter } from '../../../utilities/dateFormatter';
import { PACKAGE_BOOKING } from '../../constants/constants';
import BookingInvoiceModal from '../BookingDetails/BookingDetailsInvoiceContainer';
import { actionableStatusMapping } from '../common/CommonTypes';
import CustomMailModal from '../common/CustomMailModal';
import { AdvanceSearchBookingComponent } from './AdvanceSearchBookingComponent';
import moment from 'moment';

const BookedPackageListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const columnHelper = createColumnHelper();

  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(false);
  const [showMailModal, setShowMailModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [bookingId, setBookingId] = useState('');
  const [email, setEmail] = useState('');
  const [searchParam, setSearchParam] = useState({});
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [bookingDateSelected, setBookingDateSelected] = useState(false);
  const [inquiryDateSelected, setInquiryDateSelected] = useState(false);
  const {
    page: page,
    size: size,
    setPage,
    setSize,
    setPagination
  } = useUrlPagination();

  const [searchState, setSearchState] = useState({
    inquiryId: '',
    bookingNumber: '',
    name: '',
    mobile: '',
    package: '',
    location: '',
    bookingStatus: '',
    paymentStatus: '',
    isBookingDate: ''
  });

  const { data: inquiryNumbers } = useGetQuery(
    [searchState?.inquiryId, hajjUmrahPackage],
    `tourInquiries/inquiryNumbers/dropDown`,
    { enabled: isSearchModalOpen },
    {
      inquiryNumber: searchState?.inquiryId,
      inquiryType: null,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const bookingStatuses = [
    {
      value: 1,
      label: 'Pending'
    },
    {
      value: 2,
      label: 'Confirmed'
    },
    {
      value: 3,
      label: 'Cancelled'
    }
  ];

  const paymentStatuses = [
    {
      value: 1,
      label: 'Unpaid'
    },
    {
      value: 2,
      label: 'Partially Paid'
    },
    {
      value: 3,
      label: 'Fully Paid'
    }
  ];

  const { data: bookingNumbers } = useGetQuery(
    [searchState?.bookingNumber, hajjUmrahPackage],
    `tourBookings/bookingNumber/dropDown`,
    { enabled: isSearchModalOpen },
    { bookingNumber: searchState?.bookingNumber, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: locations } = useGetQuery(
    [searchState?.location, hajjUmrahPackage],
    `tourBookings/location/dropDown`,
    {
      enabled: isSearchModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { inquiryLocation: searchState?.location, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: names } = useGetQuery(
    [searchState?.name, hajjUmrahPackage],
    `tourBookings/customerName/dropDown`,
    {
      enabled: isSearchModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { customerName: searchState?.name, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: mobileNumbers } = useGetQuery(
    [searchState?.mobile, hajjUmrahPackage],
    `tourBookings/mobile/dropDown`,
    {
      enabled: isSearchModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    {
      mobileNumber: searchState?.mobile,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: packageNames } = useGetQuery(
    [searchState?.package, hajjUmrahPackage],
    `tourPackages/packageNames/DropDown`,
    { enabled: isSearchModalOpen },
    {
      packageName: searchState?.package,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      bookingNumber: yup.array().of(yup.object()).optional().nullable(),
      location: yup.array().of(yup.object()).optional().nullable(),
      mobile: yup.array().of(yup.object()).optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      package: yup.array().of(yup.object()).optional().nullable(),
      bookingStatus: yup.array().of(yup.object()).optional().nullable(),
      paymentStatus: yup.array().of(yup.object()).optional().nullable(),
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable()
    })
    .test({
      test: function (values, schema) {
        const nonNullFields = Object.values(values).filter((value) => {
          return (
            value !== null &&
            value !== undefined &&
            Array.isArray(value) &&
            value.length !== 0
          );
        });
        if (isDateSelected && (!values.fromDate || !values.toDate)) {
          return schema.createError({
            path: 'date',
            message: 'Date must be selected when date type is specified'
          });
        } else if (!isDateSelected && (values.fromDate || values.toDate)) {
          return schema.createError({
            path: 'isBookingDate',
            message: 'Date Type must be selected when date is specified'
          });
        } else if (values.fromDate && !values.toDate) {
          return schema.createError({
            path: 'toDate',
            message: `'To Date' cannot be blank when 'From Date' is set`
          });
        } else if (values.toDate && !values.fromDate) {
          if (!values.fromDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be blank when 'To Date' is set`
            });
          }
        } else if (values.fromDate && values.toDate) {
          let fromDate = formattedDate(values.fromDate);
          let toDate = formattedDate(values.toDate);
          if (fromDate > toDate) {
            return schema.createError({
              path: 'fromDate',
              message: `'From Date' cannot be larger than 'To Date'`
            });
          }
        } else if (nonNullFields.length === 0) {
          return schema.createError({
            path: 'search',
            message: 'At least one field must be filled'
          });
        }
        return true;
      }
    });

  const advanceSearchDefault = {
    inquiryNumber: null,
    location: null,
    mobile: null,
    name: null,
    package: null,
    status: null,
    isDateSelected: false,
    fromDate: null,
    toDate: null,
    bookingStatus: null,
    paymentStatus: null,
    isBookingDate: false
  };
  const defaultParam = {
    isAllNull: true,
    inquiryNumber: null,
    location: null,
    mobile: null,
    name: null,
    package: null,
    status: null,
    startInquiryDate: null,
    endInquiryDate: null,
    startBookingDate: null,
    endBookingDate: null,
    bookingStatus: null,
    paymentStatus: null
  };

  const {
    handleSubmit,
    control,
    reset,

    clearErrors,
    formState: { errors }
  } = useHookForm({
    schema: advanceSearchSchema,
    defaultValues: advanceSearchDefault
  });

  const resetForm = () => {
    setIsDateSelected(false);
    setBookingDateSelected(false);
    setInquiryDateSelected(false);
    reset(advanceSearchDefault);
    setPage(1);
    setSize(10);
    setIsSearchOn(false);
  };

  const {
    mutate,
    data: bookedPackages,
    isLoading: bookedPackagesLoading
  } = usePostMutation(
    `/tourBookings/search`,
    {
      isDisableToaster: true,
      onSuccess: (data) => {
        const response = data?.data;
        if (response) {
          const { content, ...rest } = response;
          setPagination(rest);
          if (isSearchOn) {
            setIsSearchModalOpen(false);
          }
        }
      }
    },
    {
      params: {
        isHajjUmrah: hajjUmrahPackage,
        page,
        size
      }
    }
  );
  const onSubmit = (data) => {
    const params = {};
    data?.bookingNumber && data?.bookingNumber?.length > 0
      ? (params.bookingId = data?.bookingNumber?.map((item) => item?.id))
      : (params.bookingId = null);
    data?.inquiryNumber && data?.inquiryNumber?.length > 0
      ? (params.inquiryId = data?.inquiryNumber?.map((item) => item?.id))
      : (params.inquiryId = null);
    data?.location && data?.location?.length > 0
      ? (params.inquiryLocation = data?.location?.map((item) => item?.value))
      : (params.inquiryLocation = null);
    data?.mobile && data?.mobile?.length > 0
      ? (params.mobileNumber = data?.mobile?.map((item) => item?.value))
      : (params.mobileNumber = null);
    data?.name && data?.name?.length > 0
      ? (params.name = data?.name?.map((item) => item?.value))
      : (params.name = null);
    data?.package && data?.package?.length > 0
      ? (params.packageId = data?.package?.map((item) => item?.id))
      : (params.packageId = null);
    data?.bookingStatus && data?.bookingStatus?.length > 0
      ? (params.bookingStatus = data?.bookingStatus?.map((item) => item?.value))
      : (params.bookingStatus = null);
    data?.paymentStatus && data?.paymentStatus?.length > 0
      ? (params.paymentStatus = data?.paymentStatus?.map((item) => item?.value))
      : (params.paymentStatus = null);
    if (
      typeof data?.isBookingDate === 'boolean' &&
      data?.isBookingDate === false
    ) {
      params.isBookingDate = false;
    } else if (
      typeof data?.isBookingDate === 'boolean' &&
      data?.isBookingDate === true
    ) {
      params.isBookingDate = true;
    }
    if (isDateSelected) {
      // data?.toDate
      //   ? (params.endDate = new Date(
      //       moment(data?.toDate).add(1, 'days').startOf('day').toISOString()
      //     ))
      //   : (params.endDate = null);

      if (inquiryDateSelected) {
        data?.fromDate
          ? (params.startInquiryDate = new Date(
              moment(data?.fromDate).startOf('days').toISOString()
            ))
          : (params.startInquiryDate = null);
        data?.toDate
          ? (params.endInquiryDate = new Date(
              moment(data?.toDate).add(1, 'days').startOf('day').toISOString()
            ))
          : (params.endInquiryDate = null);
        params.startBookingDate = null;
        params.endBookingDate = null;
      } else {
        data?.fromDate
          ? (params.startBookingDate = new Date(
              moment(data?.fromDate).startOf('days').toISOString()
            ))
          : (params.startBookingDate = null);
        data?.toDate
          ? (params.endBookingDate = new Date(
              moment(data?.toDate).add(1, 'days').startOf('day').toISOString()
            ))
          : (params.endBookingDate = null);
        params.startInquiryDate = null;
        params.endInquiryDate = null;
      }
    }
    // mutate(searchParam);
    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  const refetchBookingList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchBookingList();
  }, [page, size, isSearchOn, hajjUmrahPackage]);

  const [showCancellationMailModal, setShowCancellationMailModal] =
    useState(false);
  const [shouldGetCancellationEmail, setShouldGetCancellationEmail] =
    useState(false);

  const { data: mailData } = useGetQuery(
    ['tour-booking-cancellation-mail-data', bookingId],
    `/email/getEmailData?id=${bookingId}&area=BOOKING_CANCELLED`,
    {
      enabled: shouldGetCancellationEmail
    }
  );

  const { mutate: sendMailMutate } = usePostMutation(`/email/sendmail`, {
    onSuccess: () => {
      setShouldGetCancellationEmail(false);
      setShowCancellationMailModal(false);
    },
    isDisableToaster: true
  });

  // decline mutate
  const {
    mutate: bookingPackageCancelMutate,
    isLoading: bookedPackageDeclineLoading
  } = usePutMutation(`tourBookings/cancel`, {
    onSuccess: () => {
      setShouldGetCancellationEmail(true);
      Swal.fire(
        'Cancelled!',
        hajjUmrahPackage
          ? 'Hajj Package Inquiry has been Cancelled '
          : 'Tour Package Inquiry has been Cancelled',
        'success'
      );
      refetchBookingList();
    },
    isDisableToaster: true
  });

  const bookedPackageDeclineHandler = (bookedPackageId) => {
    if (bookedPackageId) {
      cancelConfirmation().then((result) => {
        if (result.isConfirmed) {
          const data = {
            id: bookedPackageId,
            cancellationRemarks: result?.value
          };
          bookingPackageCancelMutate(data);
          setShowCancellationMailModal(true);
        }
      });
    }
  };

  const handleClick = (id, email) => {
    setShowMailModal((state) => !state);
    setBookingId(id);
    setEmail(email);
  };

  //action function
  const tourPackageInquiryActionFn = (row) => {
    return bookedPackageDeclineLoading ? (
      <Loader roleDeleteLoading />
    ) : Object.keys(actionableStatusMapping)?.includes(
        row.original?.bookingStatus
      ) ? (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <EditAction
            onCLick={() =>
              navigate(PACKAGE_BOOKING, {
                state: {
                  inquiryId: row?.original?.inquiryId,
                  bookingId: row?.original?.id,
                  path: 'booked-package'
                }
              })
            }
          />
          <MailAction
            onCLick={() => handleClick(row?.original?.id, row?.original?.email)}
          />
          <CancelAction
            onCLick={() => {
              setBookingId(row?.original?.id);
              bookedPackageDeclineHandler(row?.original.id);
            }}
          />
        </div>
      </>
    ) : null;
  };

  const handleHajjUmrahMood = (value) => {
    localStorage.setItem('__tour_package_hajj_mood__', value);

    setHajjUmrahPackage(value);
  };

  useEffect(() => {
    const isHajjMood = localStorage.getItem('__tour_package_hajj_mood__');
    setHajjUmrahPackage(!!JSON.parse(isHajjMood));
  }, []);

  const BookedPackageColumns = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Inquiry ID</span>
    }),
    columnHelper.accessor('bookingNumber', {
      header: () => <span>Booking ID</span>
    }),
    columnHelper.accessor('personalInfo', {
      header: () => <span>Personal Info</span>,
      accessorFn: (row) => `${row?.name} ${row?.email} ${row?.mobileNumber}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span
              className="class-for-name text-break"
              style={{ whiteSpace: 'pre-line' }}>
              {row.original.name}
            </span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.mobileNumber}
            </span>
          </div>
        );
      }
    }),
    columnHelper.accessor('bookingDate', {
      header: () => <span>Inquiry/Booking Date</span>,
      accessorFn: (data) =>
        `${dateFormatter(data?.bookingDate)} ${dateFormatter(data?.dateOfInquiry)}`,
      cell: ({ row }) => {
        return (
          <div>
            <div>
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Inquiry Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center">
                  <i className="fa-regular fa-calendar text-secondary"></i>
                  <span>{dateFormatter(row.original.dateOfInquiry)}</span>
                </div>
              </OverlayTrigger>
            </div>
            <div className="mt-2">
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Booking Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center">
                  <i className="text-secondary fa-solid fa-calendar"></i>
                  <span>{dateFormatter(row.original.bookingDate)}</span>
                </div>
              </OverlayTrigger>
            </div>
          </div>
        );
      }
      //   (
      //   <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
      //     {p.getValue()}
      //   </div>
      // )
    }),
    columnHelper.accessor('journeyDate', {
      header: () => <span>Date of Travel</span>,
      accessorFn: (data) => dateFormatter(data?.journeyDate),
      cell: (p) => (
        <div className="d-flex gap-2 align-items-center">
          <i className="fa-solid text-warning fa-person-walking-luggage"></i>
          <span>{p.getValue()}</span>
        </div>
      )
    }),
    // columnHelper.accessor('dateOfInquiry', {
    //   header: () => <span>Inquiry Date</span>,
    //   accessorFn: (data) => dateFormatter(data?.dateOfInquiry),
    //   cell: (p) => (
    //     <div className="text-break" style={{ whiteSpace: 'pre-line' }}>
    //       {p.getValue()}
    //     </div>
    //   )
    // }),
    // columnHelper.accessor('mobileNumber', {
    //   header: () => <span>Mobile Number</span>
    // }),
    columnHelper.accessor('packageCode', {
      header: () => <span>Tour Code & Location</span>,
      accessorFn: (row) => `${row?.packageCode} ${row?.location}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex align-items-center gap-1">
            <span className="badge badge-dark light">
              {row.original.packageCode}
            </span>

            <div className="class-for-description">
              : {row.original.location}
            </div>
          </div>
        );
      }
    }),
    columnHelper.accessor('packageName', {
      header: () => <span>Package Name</span>,
      cell: (p) => {
        return (
          <TableCellLargeText cellValue={p.getValue()} />
          // <OverlayTrigger
          //   placement="top"
          //   overlay={
          //     <Tooltip placement="top" className="in" id="tooltip-top">
          //       {p.getValue()}
          //     </Tooltip>
          //   }>
          //   <span
          //     style={{ maxWidth: '10rem' }}
          //     className="d-inline-block text-truncate">
          //     {p.getValue()}
          //   </span>
          // </OverlayTrigger>
        );
      }
    }),
    // columnHelper.accessor('location', {
    //   header: () => <span>Location</span>
    // }),
    //
    // columnHelper.accessor('journeyDate', {
    //   header: () => <span>Date of Travel</span>,
    //   accessorFn: (data) => dateFormatter(data?.journeyDate),
    //   cell: (p) => <div className="text-break">{p.getValue()}</div>
    // }),

    columnHelper.accessor('customerTypes', {
      header: () => <span>Tour Duration</span>,
      cell: ({ row }) => {
        return (
          <div>
            <span>
              {row.original.packageMode === 'ACTIVITY_BASED' &&
                row.original.activityDuration + ' hr'}
            </span>
            <span>
              {row.original.packageMode === 'NIGHT_STAY' &&
                row.original.noOfNights +
                  ' nights, ' +
                  row.original.noOfDays +
                  ' days'}
            </span>
          </div>
        );
      }
    }),
    //
    columnHelper.accessor('packageSalesPrice', {
      header: () => <span>Package Price</span>,
      cell: ({ row }) => {
        return (
          <div className="d-flex justify-content-end mb-0">
            &#2547; {row.original?.packageSalesPrice}
          </div>
        );
      }
    }),
    columnHelper.accessor('totalPaid', {
      header: () => <span>Total Paid</span>,
      cell: ({ row }) => {
        return (
          <div className="d-flex justify-content-end mb-0">
            &#2547; {row.original?.totalPaid}
          </div>
        );
      }
    }),
    columnHelper.accessor('totalDue', {
      header: () => <span>Due Amount</span>,
      cell: ({ row }) => {
        return (
          <div
            className={`d-flex justify-content-end mb-0 ${row.original?.totalDue <= 0 ? 'text-success' : 'text-warning'}`}>
            &#2547; {row.original?.totalDue}
          </div>
        );
      }
    }),
    columnHelper.accessor('paymentStatus', {
      header: () => <span className="d-block text-center ">Status</span>,
      accessorFn: (row) =>
        `${row?.paymentStatus} ${row?.bookingStatus} ${row?.refundStatus}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-2">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Booking Status
                </Tooltip>
              }>
              <span
                className={`badge light badge-${row?.original.bookingStatus === 'Pending' ? 'info' : row?.original.bookingStatus === 'Confirmed' ? 'success' : 'primary'}`}>
                {row?.original.bookingStatus}
              </span>
            </OverlayTrigger>

            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Payment Status
                </Tooltip>
              }>
              <span
                // className="badge badge-secondary"
                className={`badge light badge-${row?.original.paymentStatus === 'Partial Payment' ? 'warning' : row?.original.paymentStatus === 'Unpaid' ? 'danger' : 'success'}`}>
                {row?.original.paymentStatus}
              </span>
            </OverlayTrigger>

            {row?.original.refundStatus === 'Refunded' && (
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Refund Status
                  </Tooltip>
                }>
                <span className="badge light badge-dark">
                  {row?.original.refundStatus}
                </span>
              </OverlayTrigger>
            )}
          </div>
        );
      }
    }),
    // columnHelper.accessor('bookingStatus', {
    //   header: () => <span>Booking Status</span>
    // }),
    // columnHelper.accessor('refundStatus', {
    //   header: () => <span>Refund Status</span>
    // }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    })
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={`Booked Package Inquiry`}
        motherMenu="Dashboard"
        pageContent={`Booked Package Inquiry`}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="mb-2 ">
                <div></div>
                <input
                  id="tour"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={false}
                  onChange={() => handleHajjUmrahMood(false)}
                  checked={!hajjUmrahPackage}
                  style={{
                    height: '20px',
                    width: '20px',
                    ...(hajjUmrahPackage ? { cursor: 'pointer' } : null)
                  }}
                />
                <label htmlFor="tour" className="ms-2 me-3">
                  <span style={{ fontSize: '18px' }}>Tour Package</span>
                </label>

                <input
                  id="hajj"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={true}
                  onChange={() => handleHajjUmrahMood(true)}
                  checked={hajjUmrahPackage}
                  style={{
                    height: '20px',
                    width: '20px',
                    ...(!hajjUmrahPackage ? { cursor: 'pointer' } : null)
                  }}
                />
                <label htmlFor="hajj" className="ms-2 ">
                  <span style={{ fontSize: '18px' }}>Hajj Package</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsSearchModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      <div>
        <CustomTable
          isLoading={bookedPackagesLoading}
          columns={BookedPackageColumns}
          data={bookedPackages?.data?.content}
          title="Booked Package List"
          serverPagination
        />

        <AdvanceSearchBookingComponent
          isModalOpen={isSearchModalOpen}
          setIsModalOpen={setIsSearchModalOpen}
          setSearchState={setSearchState}
          isHajj={hajjUmrahPackage}
          setIsDateSelected={setIsDateSelected}
          inquiryDateSelected={inquiryDateSelected}
          setInquiryDateSelected={setInquiryDateSelected}
          bookingDateSelected={bookingDateSelected}
          setBookingDateSelected={setBookingDateSelected}
          packageNames={packageNames}
          inquiryNumbers={inquiryNumbers}
          bookingNumbers={bookingNumbers}
          inquiryLocations={locations}
          customerNames={names}
          contactNumbers={mobileNumbers}
          bookingStatuses={bookingStatuses}
          paymentStatuses={paymentStatuses}
          control={control}
          resetForm={resetForm}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          errors={errors}
        />
      </div>

      {!!showMailModal && (
        <BookingInvoiceModal
          bookingId={bookingId}
          email={email}
          setShow={setShowMailModal}
          show={showMailModal}
        />
      )}

      {showCancellationMailModal && (
        <CustomMailModal
          mailData={mailData}
          showModal={showCancellationMailModal}
          // setShowModal={setShowCancellationMailModal}
          onSubmit={(formData) => sendMailMutate(formData)}
          onClose={() => {
            setShowCancellationMailModal(false);
            setShouldGetCancellationEmail(false);
          }}
        />
      )}
    </Fragment>
  );
};

export default BookedPackageListComponent;
