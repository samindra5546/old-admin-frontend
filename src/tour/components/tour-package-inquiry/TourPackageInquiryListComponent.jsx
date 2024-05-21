import React, { Fragment, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import Loader from '../../../flight/components/SharedLayouts/Loader';
import { PACKAGE_BOOKING } from '../../constants/constants';
import { Button } from 'react-bootstrap';
import * as yup from 'yup';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { AdvanceSearchComponentForInquiry } from '../tour-inquiry/AdvanceSearchComponentForInquiry';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../common/CommonTypes';
import {
  BookingAction,
  DeclineAction,
  ResponseAction,
  TableCellLargeText
} from '../../../shared/components/table/CustomTableActions';
import PageTitle from '../../../shared/components/Pagetitle';
import { CustomTable } from '../../../shared/components/table/CustomTable';
import useUrlPagination from '../../../shared/hooks/useUrlPagination';
import {
  useGetQuery,
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import { declineConfirmation } from '../../../shared/utils/swal';
import useTableColumn from '../../../shared/hooks/useTableColumn';
import moment from 'moment';
import { formattedDate } from '../../../shared/utils/dateFormatter';

const TourPackageInquiryListComponent = () => {
  const navigate = useNavigate();
  const { state } = useLocation();

  const [tourPackageInquiryId, setTourPackageInquiryId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hajjUmrahPackage, setHajjUmrahPackage] = useState(false);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});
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
    inquiryStatus: ''
  });

  const defaultParam = {
    isAllNull: true,
    inquiryId: null,
    inquiryLocation: null,
    mobileNumber: null,
    name: null,
    packageId: null,
    status: null,
    startDate: null,
    endDate: null
  };

  const { data: inquiryNumbers } = useGetQuery(
    [searchState?.inquiryId, hajjUmrahPackage],
    `tourInquiries/inquiryNumbers/dropDown`,
    { enabled: isModalOpen },
    {
      inquiryNumber: searchState?.inquiryId,
      inquiryType: 2,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: locations } = useGetQuery(
    [searchState?.location, hajjUmrahPackage],
    `tourInquiries/inquiryLocations/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { inquiryLocation: searchState?.location, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: names } = useGetQuery(
    [searchState?.name, hajjUmrahPackage],
    `tourInquiries/names/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { name: searchState?.name, inquiryType: 2, isHajjUmrah: hajjUmrahPackage }
  );

  const { data: mobileNumbers } = useGetQuery(
    [searchState?.mobile, hajjUmrahPackage],
    `tourInquiries/mobileNumbers/dropDown`,
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    {
      mobileNumber: searchState?.mobile,
      inquiryType: 2,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const { data: packageNames } = useGetQuery(
    [searchState?.package, hajjUmrahPackage],
    `tourPackages/packageNames/DropDown`,
    { enabled: isModalOpen },
    {
      packageName: searchState?.package,
      isHajjUmrah: hajjUmrahPackage
    }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      location: yup.array().of(yup.object()).optional().nullable(),
      mobile: yup.array().of(yup.object()).optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      package: yup.array().of(yup.object()).optional().nullable(),
      status: yup.array().of(yup.object()).optional().nullable(),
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
        if (values.fromDate && !values.toDate) {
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
    fromDate: null,
    toDate: null
  };

  const {
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
    defaultValues: advanceSearchDefault
  });

  const resetForm = () => {
    reset(advanceSearchDefault);
    setPage(1);
    setSize(10);
    setIsSearchOn(false);
  };

  const {
    mutate,
    data: tourPackageInquiries,
    isLoading: tourPackageInquiriesLoading
  } = usePostMutation(
    `/tourInquiries/tourPackageInquiries/search`,
    {
      isDisableToaster: true,
      onSuccess: (data) => {
        if (data?.data) {
          const { content, ...rest } = data.data;
          setPagination(rest);
          if (isSearchOn) {
            setIsModalOpen(false);
          }
        }
      }
    },
    {
      params: {
        isUmrah: hajjUmrahPackage,
        page,
        size
      }
    }
  );

  //TODO:: change dateTime to date only
  const onSubmit = (data) => {
    const params = {};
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
    data?.status && data?.status?.length > 0
      ? (params.status = data?.status?.map((item) => item?.value))
      : (params.status = null);
    data?.fromDate
      ? (params.startDate = new Date(
          moment(data?.fromDate).startOf('days').toISOString()
        ))
      : (params.startDate = null);
    data?.toDate
      ? (params.endDate = new Date(
          moment(data?.toDate).add(1, 'days').startOf('day').toISOString()
        ))
      : (params.endDate = null);
    setIsSearchOn(true);
    setSearchParam(params);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  const refetchTourPackageInquiryList = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };
  useEffect(() => {
    refetchTourPackageInquiryList();
  }, [page, size, isSearchOn, hajjUmrahPackage]);

  // decline mutate
  const {
    mutate: tourPackageInquiryDeclineMutate,
    isLoading: tourPackageInquiryDeclineLoading
  } = usePatchMutation(`tourInquiries/decline`, {
    onSuccess: () => {
      Swal.fire(
        'Declined!',
        hajjUmrahPackage
          ? 'Hajj Package Inquiry has been declined '
          : 'Tour Package Inquiry has been declined',
        'success'
      );
      refetchTourPackageInquiryList();
      setTourPackageInquiryId(null);
    }
  });
  const tourPackageInquiryDeclineHandler = (tourInquiryId) => {
    if (tourInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          setTourPackageInquiryId(tourInquiryId);
          tourPackageInquiryDeclineMutate({ id: tourInquiryId });
        }
      });
    }
  };

  const handleHajjUmrahMood = (value) => {
    localStorage.setItem('__tour_package_hajj_mood__', value);

    setHajjUmrahPackage(value);
  };

  useEffect(() => {
    const isHajjMood = localStorage.getItem('__tour_package_hajj_mood__');
    setHajjUmrahPackage(!!JSON.parse(isHajjMood));
  }, []);

  //action function
  const tourPackageInquiryActionFn = (row) => {
    return tourPackageInquiryDeclineLoading &&
      tourPackageInquiryId === row?.original.tourInquiryId ? (
      <Loader roleDeleteLoading />
    ) : Object.keys(actionableStatusMapping)?.includes(
        row.original?.inquiryStatus
      ) ? (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate(PACKAGE_BOOKING, {
                state: {
                  inquiryId: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'tourPackageInquiry'
                }
              })
            }
          />
          <ResponseAction
            onCLick={() => {
              navigate('/inquiry-response', {
                state: {
                  selectedData: row?.original.tourInquiryId,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'tourPackageInquiry'
                }
              });
            }}
          />
          <DeclineAction
            onCLick={() => {
              tourPackageInquiryDeclineHandler(row?.original.tourInquiryId);
            }}
          />
        </div>
      </>
    ) : null;
  };
  const columnsData = [
    { key: 'inquiryNumber', header: () => <span>Inquiry ID</span> },
    {
      key: 'personalInfo',
      header: () => <span>Personal Info</span>,
      accessorFn: (row) => `${row?.name} ${row?.email}`,
      cell: ({ row }) => {
        return (
          <div className="d-flex flex-column">
            <span className="class-for-name">{row.original.name}</span>
            <span
              className="class-for-description"
              style={{ color: '#999999' }}>
              {row.original.email}
            </span>
          </div>
        );
      }
    },
    {
      key: 'dateOfInquiry',
      header: () => <span>Date of Inquiry</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    },
    { key: 'mobileNumber', header: () => <span>Mobile</span> },
    { key: 'tourCode', header: () => <span>Tour Code</span> },
    { key: 'packageName', header: () => <span>Package Name</span> },
    { key: 'inquiryLocation', header: () => <span>Location</span> },
    //
    {
      key: 'preferredJourneyDate',
      header: () => <span>Preferred Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    },
    {
      key: 'nextReminderDate',
      header: () => <span>Next Reminder Date</span>,
      cell: (p) => (
        <div
          className="text-break d-flex gap-1 justify-content-center"
          style={{ whiteSpace: 'pre-line' }}>
          {p.getValue()}
        </div>
      )
    },
    {
      key: 'requirement',
      header: () => <span>Requirement</span>,
      cell: (p) => <TableCellLargeText cellValue={p.getValue()} />
    },
    {
      key: 'customerTypes',
      header: () => <span>Customer Type</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {customerTypeMapping[row.original.inquiryStatus]}
          </div>
        );
      }
    },
    {
      key: 'inquiryStatus',
      header: () => <span>Status</span>,
      cell: ({ row }) => {
        return (
          <div className="class-for-name d-flex gap-1 justify-content-center">
            {statusMapping[row.original.inquiryStatus]}
          </div>
        );
      }
    },

    {
      key: 'id',
      header: () => <span>Action</span>,
      cell: ({ row }) => tourPackageInquiryActionFn(row)
    }
  ];

  const { columnData: tourPackageInquiryColumn } = useTableColumn({
    columnsData
  });

  return (
    <Fragment>
      <PageTitle
        activeMenu={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
        motherMenu="Dashboard"
        pageContent={
          !hajjUmrahPackage ? `Tour Package Inquiry` : `Hajj Package Inquiry`
        }
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-body">
              <div className="mb-2">
                <input
                  id="tour"
                  className="mt-2"
                  type="radio"
                  name="isHajjOrUmrah"
                  value={false}
                  onChange={() => handleHajjUmrahMood(false)}
                  checked={!hajjUmrahPackage}
                  style={{ height: '20px', width: '20px' }}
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
                  style={{ height: '20px', width: '20px' }}
                />
                <label htmlFor="hajj" className="ms-2">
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
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      <div>
        <CustomTable
          isLoading={tourPackageInquiriesLoading}
          columns={tourPackageInquiryColumn}
          data={tourPackageInquiries?.data?.content}
          title={
            hajjUmrahPackage
              ? 'Hajj Package Inquiry List'
              : 'Tour Package Inquiry List'
          }
          serverPagination={true}
        />

        <AdvanceSearchComponentForInquiry
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          setSearchState={setSearchState}
          isTour={true}
          isHajj={hajjUmrahPackage}
          packageNames={packageNames}
          inquiryNumbers={inquiryNumbers}
          inquiryLocations={locations}
          customerNames={names}
          contactNumbers={mobileNumbers}
          control={control}
          resetForm={resetForm}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          errors={errors}
        />
      </div>
    </Fragment>
  );
};

export default TourPackageInquiryListComponent;
