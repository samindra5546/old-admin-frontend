import { yupResolver } from '@hookform/resolvers/yup';
import React, { Fragment, useEffect, useState } from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { dateFormatter } from '../../../utilities/dateFormatter';
import Swal from 'sweetalert2';
import * as yup from 'yup';
import {
  useGetQuery,
  usePatchMutation,
  usePostMutation
} from '../../../shared/api/Mutations';
import {
  BookingAction,
  DeclineAction,
  ResponseAction
} from '../../../shared/components/table/CustomTableActions';
import { declineConfirmation } from '../../../shared/utils/swal';
import {
  actionableStatusMapping,
  customerTypeMapping,
  statusMapping
} from '../../../tour/components/common/CommonTypes';
import PageTitle from './../../../shared/components/Pagetitle';
import { CustomTable } from './../../../shared/components/table/CustomTable';
import useUrlPagination from './../../../shared/hooks/useUrlPagination';
import { VisaInquirySearchComponent } from './VisaInquirySearchComponent';
import moment from 'moment';
import { createColumnHelper } from '@tanstack/react-table';

const VisaInquiryList = () => {
  const navigate = useNavigate();
  const { page, size, setPage, setSize, setPagination } = useUrlPagination();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visaInquiryId, setVisaInquiryId] = useState(null);
  const [isSearchOn, setIsSearchOn] = useState(false);
  const [searchParam, setSearchParam] = useState({});

  const columnHelper = createColumnHelper();

  const initialSearchState = {
    inquiryId: null,
    name: null,
    mode: null,
    country: null,
    status: null
  };

  const [searchState, setSearchState] = useState(initialSearchState);

  const {
    mutate,
    data: allVisaInquiries,
    isLoading: visaInquiriesLoading
  } = usePostMutation(
    `/visaInquiries/search`,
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
        page,
        size
      }
    }
  );

  // const { data: inquiryNumbers } = useGetQuery(
  //   [searchState?.inquiryId],
  //   '/visaInquiries/inquiryNumbers/DropDown',
  //   { enabled: isModalOpen },
  //   { inquiryNumber: searchState.inquiryId }
  // );

  const { data: contactNames } = useGetQuery(
    [searchState?.name],
    '/visaInquiries/contactNames/DropDown',
    {
      enabled: isModalOpen,
      select: (res) => res.map((item) => ({ label: item, value: item }))
    },
    { contactName: searchState.name }
  );

  const { data: modes } = useGetQuery(
    ['modes'],
    '/countryWiseVisaService/visaMode/dropDown',
    { enabled: isModalOpen }
  );
  const { data: countries } = useGetQuery(
    [searchState?.country],
    '/visaInquiries/countryNames/DropDown',
    { enabled: isModalOpen },
    { searchText: searchState?.country }
  );

  const advanceSearchSchema = yup
    .object({
      inquiryNumber: yup.array().of(yup.object()).optional().nullable(),
      country: yup.array().of(yup.object()).optional().nullable(),
      mode: yup.number().optional().nullable(),
      name: yup.array().of(yup.object()).optional().nullable(),
      status: yup.array().of(yup.object()).optional().nullable(),
      fromDate: yup.string().nullable().optional(),
      toDate: yup.string().optional().nullable()
    })
    .test({
      test: function (values) {
        const isAnyFieldFilled = Object.entries(values).some(([key, value]) => {
          if (Array.isArray(value)) {
            return value.length > 0;
          } else if (key === 'mode') {
            return value !== null && value !== undefined;
          } else {
            return value !== null && value !== undefined;
          }
        });
        if (!isAnyFieldFilled) {
          return this.createError({
            path: 'search',
            message: 'At least one field must be filled'
          });
        }
        if (isAnyFieldFilled) {
          trigger('search');
        }
        if (values.fromDate && !values.toDate) {
          return this.createError({
            path: 'toDate',
            message: 'To Date cannot be blank when From Date is set'
          });
        } else if (values.toDate && !values.fromDate) {
          return this.createError({
            path: 'fromDate',
            message: 'From Date cannot be blank when To Date is set'
          });
        } else if (values.fromDate && values.toDate) {
          let fromDate = new Date(values.fromDate);
          let toDate = new Date(values.toDate);
          if (fromDate > toDate) {
            return this.createError({
              path: 'fromDate',
              message: 'From Date cannot be larger than To Date'
            });
          }
        }
        return true;
      }
    });

  const advanceSearchDefault = {
    inquiryNumber: null,
    country: null,
    mode: null,
    name: null,
    status: null,
    fromDate: null,
    toDate: null
  };

  const defaultParam = {
    isAllNull: true,
    requestId: null,
    country: null,
    visaModeId: null,
    customerName: null,
    status: null,
    startDate: null,
    endDate: null
  };

  const {
    handleSubmit,
    control,
    reset,
    trigger,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(advanceSearchSchema),
    defaultValues: advanceSearchDefault
  });

  const onSubmit = (data) => {
    const params = {};
    data?.inquiryNumber && data?.inquiryNumber?.length > 0
      ? (params.requestId = data?.inquiryNumber?.map((item) => item?.id))
      : (params.requestId = null);
    data?.country && data?.country?.length > 0
      ? (params.countryId = data?.country?.map((item) => item?.id))
      : (params.countryId = null);
    data?.mode ? (params.visaModeId = data?.mode) : (params.visaModeId = null);
    data?.name && data?.name?.length > 0
      ? (params.customerName = data?.name?.map((item) => item?.value))
      : (params.customerName = null);
    data?.status && data?.status?.length > 0
      ? (params.status = data?.status?.map((item) => item?.value))
      : (params.status = null);
    data?.fromDate
      ? (params.startDate = new Date(
          moment(data?.fromDate).startOf('day').toISOString()
        ))
      : (params.startDate = null);
    data?.toDate
      ? (params.endDate = new Date(
          moment(data?.toDate).add(1, 'days').startOf('day').toISOString()
        ))
      : (params.endDate = null);
    setSearchParam(params);
    setIsSearchOn(true);
    setPage(1);
    setSize(10);
    mutate(params);
  };

  const refetchVisaInquiries = () => {
    isSearchOn ? mutate(searchParam) : mutate(defaultParam);
  };

  useEffect(() => {
    refetchVisaInquiries();
  }, [page, size, isSearchOn]);
  const resetForm = () => {
    setPage(1);
    setSize(10);
    reset(advanceSearchDefault);
    setIsSearchOn(false);
  };

  //decline mutate
  const { mutate: visaInquiryDeclineMutate } = usePatchMutation(
    `visaInquiries/decline/${visaInquiryId}`,
    {
      onSuccess: () => {
        Swal.fire('Declined!', `Visa Inquiry has been declined.`, 'success');
        refetchVisaInquiries();
        setVisaInquiryId(null);
      }
    }
  );
  const visaInquiryDeclineHandler = (visaInquiryId) => {
    if (visaInquiryId) {
      declineConfirmation().then((result) => {
        if (result.isConfirmed) {
          setVisaInquiryId(visaInquiryId);
          visaInquiryDeclineMutate(visaInquiryId);
        }
      });
    }
  };

  //action function
  const visaInquiryActionFn = (row) => {
    return Object.keys(actionableStatusMapping)?.includes(
      row.original?.inquiryStatus
    ) ? (
      <>
        <div className="d-flex gap-1 justify-content-center">
          <BookingAction
            onCLick={() =>
              navigate('/visa-booking-list/create', {
                state: {
                  inquiryId: row?.original?.id,
                  inquiryNumber: row?.original?.inquiryNumber
                }
              })
            }
          />
          <ResponseAction
            onCLick={() => {
              navigate('/inquiry-response-visa', {
                state: {
                  selectedData: row?.original.id,
                  selectedinquiryNumber: row?.original.inquiryNumber,
                  path: 'visa-inquiry-list'
                }
              });
            }}
          />
          <DeclineAction
            onCLick={() => {
              visaInquiryDeclineHandler(row?.original?.id);
            }}
          />
        </div>
      </>
    ) : null;
  };
  const columnsData = [
    columnHelper.accessor('inquiryNumber', {
      header: () => <span>Request ID</span>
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

    columnHelper.accessor('country', {
      header: () => <span>Country</span>
    }),
    columnHelper.accessor('bookin gDate', {
      header: () => <span>Inquiry/Journey Date</span>,
      accessorFn: (data) =>
        `${dateFormatter(data?.dateOfInquiry)} ${dateFormatter(data?.departureDate)}`,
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
                  <span>{row.original.dateOfInquiry}</span>
                </div>
              </OverlayTrigger>
            </div>
            <div className="mt-2">
              <OverlayTrigger
                placement="top"
                overlay={
                  <Tooltip placement="top" className="in" id="tooltip-top">
                    Preffered Journey Date
                  </Tooltip>
                }>
                <div className="d-flex gap-2 align-items-center">
                  <i className="text-secondary fa-solid fa-calendar"></i>
                  <span>{row.original.departureDate}</span>
                </div>
              </OverlayTrigger>
            </div>
          </div>
        );
      }
    }),
    columnHelper.accessor('noOfTravellers', {
      header: () => <span>No Of Travellers</span>
    }),
    columnHelper.accessor('remarks', {
      header: () => <span>Remarks</span>
    }),
    columnHelper.accessor('visaType', {
      header: () => <span>Service Type</span>
    }),
    columnHelper.accessor('visaModeName', {
      header: () => <span>Visa Mode</span>
    }),
    columnHelper.accessor('nextReminderDate', {
      header: () => <span>Next Reminder Date</span>,
      accessorFn: (data) => `${dateFormatter(data?.nextReminderDate)} `,
      cell: ({ row }) => {
        return (
          <div>
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Next Reminder Date
                </Tooltip>
              }>
              <div className="d-flex gap-2 align-items-center">
                <i className="fa-regular fa-calendar text-secondary"></i>
                <span>{row.original.dateOfInquiry}</span>
              </div>
            </OverlayTrigger>
          </div>
        );
      }
    }),
    columnHelper.accessor('customerTypes', {
      header: () => <span>Customer Type</span>,

      cell: ({ row }) => {
        return <span>{customerTypeMapping[row.original.inquiryStatus]}</span>;
      }
    }),
    columnHelper.accessor('inquiryStatus', {
      header: () => <span className="d-block text-center ">Status</span>,
      accessorFn: (row) => `${row?.inquiryStatus} `,
      cell: ({ row }) => {
        return (
          <div className="d-flex gap-2">
            <OverlayTrigger
              placement="top"
              overlay={
                <Tooltip placement="top" className="in" id="tooltip-top">
                  Inquiry Status
                </Tooltip>
              }>
              <span
                className={`badge light badge-${statusMapping[row.original.inquiryStatus] === 'Pending' ? 'warning' : row?.original.inquiryStatus === 'New' ? 'info' : 'primary'}`}>
                {statusMapping[row.original.inquiryStatus]}
              </span>
            </OverlayTrigger>
          </div>
        );
      }
    }),
    columnHelper.accessor('id', {
      header: () => <span>Action</span>,
      cell: ({ row }) => visaInquiryActionFn(row)
    })
  ];

  return (
    <Fragment>
      {isModalOpen && (
        <VisaInquirySearchComponent
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          setSearchState={setSearchState}
          // inquiryNumbers={inquiryNumbers}
          contactNames={contactNames}
          modes={modes}
          countries={countries}
          control={control}
          resetForm={resetForm}
          handleSubmit={handleSubmit}
          onSubmit={onSubmit}
          errors={errors}
        />
      )}

      <PageTitle
        activeMenu="Visa Inquiry List"
        motherMenu="Visa Service"
        pageContent="Visa Inquiry List"
      />

      <div className="d-flex justify-content-end mb-4">
        <Button
          variant="outline-secondary"
          type="button"
          onClick={() => setIsModalOpen(true)}>
          <i className="fa fa-filter"></i>
        </Button>
      </div>
      {!visaInquiriesLoading && (
        <CustomTable
          isLoading={visaInquiriesLoading}
          columns={columnsData}
          data={allVisaInquiries?.data?.content}
          title="Visa Inquiry List"
          serverPagination
        />
      )}
    </Fragment>
  );
};

export default VisaInquiryList;
