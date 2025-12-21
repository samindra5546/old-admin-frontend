import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AiFillEye } from 'react-icons/ai';
import { FaEye } from 'react-icons/fa';
import { IoIosSend } from 'react-icons/io';
import { MdFileDownload } from 'react-icons/md';
import { Link } from 'react-router-dom';
import * as yup from 'yup';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import CheckBoxInputController from '../../common/components/FormComponents/CheckBoxInputController';
import DatePickerController from '../../common/components/FormComponents/DatePickerController';
import EmptyAreaController from '../../common/components/FormComponents/EmptyAreaController';
import FilterFormBuilder from '../../common/components/FormComponents/FilterFormBuilder';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { FlightComponentCode } from '../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../utilities/dateFormatter';
import SimpleTableBuilder from '../components/Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../components/Common/TableComponents/TablePagination';
import CustomLoading from '../components/SharedLayouts/CustomLoading';
import PageTitle from '../components/SharedLayouts/PageTitle';
import flightAPI from '../helpers/flightAPI';
import { handleOnErrorValidationMessage } from '../helpers/validationMessageHandler';
import useFlightReportDownloader from '../hooks/useFlightReportDownloader';

const months = [
  {
    id: 1,
    name: 'January'
  },
  {
    id: 2,
    name: 'February'
  },
  {
    id: 3,
    name: 'March'
  },
  {
    id: 4,
    name: 'April'
  },
  {
    id: 5,
    name: 'May'
  },
  {
    id: 6,
    name: 'June'
  },
  {
    id: 7,
    name: 'July'
  },
  {
    id: 8,
    name: 'August'
  },
  {
    id: 9,
    name: 'September'
  },
  {
    id: 10,
    name: 'October'
  },
  {
    id: 11,
    name: 'November'
  },
  {
    id: 12,
    name: 'December'
  }
];

const LoyaltyUsageReport = () => {
  const { page, size, rollbackPageByRecords } = useUrlPagination();
  const [isMonth, setIsMonth] = useState(false);

  const [searchQueryFilters, setSearchQueryFilter] = useState('');

  const defaultValues = {
    fromDate: moment().format('YYYY-MM-DDT00:00:00').concat('Z'),
    toDate: moment().format('YYYY-MM-DDT23:59:59').concat('Z'),
    isMonth: false
  };

  const { data: { data: loyaltyCategory = [] } = {} } = useQuery([
    '/api/LoyaltyCategory/DropdownForLoyaltyCategory'
  ]);

  const schema = yup
    .object()
    .shape({
      fromDate: !isMonth
        ? yup.string().trim().required('From date is required')
        : yup.string().nullable(),
      toDate: !isMonth
        ? yup.string().trim().required('To date is required')
        : yup.string().nullable(),
      dateOfBirthMonth: isMonth
        ? yup
            .number()
            .typeError('Date of birth month is required') // if not a number
            .transform((value, originalValue) =>
              originalValue === '' ? undefined : value
            )
            .required('Date of birth month is required')
        : yup
            .number()
            .transform((value, originalValue) =>
              originalValue === '' ? undefined : value
            )
            .nullable(),
      isMonth: yup.boolean()
    })
    .required();

  const { control, handleSubmit, reset, watch, setValue } = useForm({
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    setIsMonth(watch('isMonth'));
  }, [watch('isMonth')]);

  useEffect(() => {
    if (isMonth) {
      setValue('isMonth', true);
      setValue('fromDate', '');
      setValue('toDate', '');
    } else {
      setValue('isMonth', false);
      setValue('dateOfBirthMonth', '');
      setValue('fromDate', defaultValues.fromDate);
      setValue('toDate', defaultValues.toDate);
    }
  }, [isMonth, setValue]);

  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();

  const reportDownloadHandler = (downloadType, searchQuery) => {
    reportDownloaderFn({
      apiEndpoint: `/api/Report/GetLoyaltyUsagesReportExport?Type=${downloadType}&${searchQuery}`,
      fallbackFileName: 'LoyaltyUsageReport',
      fileType: downloadType,
      requestType: 'GET'
    });
  };

  const submitActionButtons = [
    {
      id: 1,
      title: ' View',
      name: 'view',
      className: 'btn btn-primary px-3',
      icon: <FaEye style={{ fontSize: '17px', marginTop: -3 }} />,
      permissionCode: FlightComponentCode.View
    },
    {
      id: 2,
      title: ' Excel',
      name: 'excel',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: FlightComponentCode.DownloadFile
    },
    {
      id: 3,
      title: ' CSV',
      name: 'csv',
      icon: <MdFileDownload style={{ fontSize: '17px', marginTop: -3 }} />,
      className: 'btn btn-success px-3',
      permissionCode: FlightComponentCode.DownloadFile
    }
  ];

  const {
    mutate,
    data: { data: { data: data = {} } = {} } = {},
    isLoading: dataLoading
  } = useMutation(
    () =>
      flightAPI.get(
        `/api/Report/GetLoyaltyUsagesReport?PageNumber=${page}&PageSize=${size}&${searchQueryFilters}`
      ),
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      },
      onError: (error) => {
        handleOnErrorValidationMessage(error);
      }
    }
  );

  useEffect(() => {
    searchQueryFilters && data?.data?.length > 0
      ? localStorage.setItem('__ly_egasu__', searchQueryFilters)
      : localStorage.removeItem('__ly_egasu__');
  }, [searchQueryFilters, data?.data]);

  const totalData = data?.data?.length;

  const searchFields = [
    {
      name: 'isMonth',
      controller: CheckBoxInputController,
      inputProps: {
        activeText: 'Filter by Date of Birth Month',
        inactiveText: 'Filter by From & To Date'
      }
    },
    {
      name: 'fromDate',
      required: true,
      controller: DatePickerController,
      hidden: isMonth
    },
    {
      name: 'toDate',
      required: true,
      controller: DatePickerController,
      hidden: isMonth
    },
    {
      name: 'dateOfBirthMonth',
      required: true,
      controller: ReactSelectInputController,
      hidden: !isMonth,
      inputProps: {
        options: months,
        isClearable: true
      }
    },
    {
      controller: EmptyAreaController
    },
    {
      controller: EmptyAreaController,
      hidden: !isMonth
    },
    {
      name: 'email'
    },
    {
      name: 'phone',
      inputProps: {
        type: 'number'
      }
    },
    {
      name: 'userCode'
    },
    {
      name: 'loyaltyCategoryId',
      label: 'Loyalty Category',
      controller: ReactSelectInputController,
      inputProps: {
        options: loyaltyCategory,
        isClearable: true
      }
    }
  ];

  const filteredSearchFields = searchFields.filter((field) => !field.hidden);

  const columns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'email'
    },
    {
      field: 'userCode'
    },
    {
      field: 'firstName'
    },
    {
      field: 'lastName'
    },
    {
      field: 'phone'
    },
    {
      field: 'dateOfBirth',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'gender'
    },
    {
      field: 'nationality'
    },
    {
      field: 'loyaltyCategory'
    },
    {
      field: 'spenderCategory'
    },
    {
      field: 'lifetimePoints'
    },
    {
      field: 'redeemedPoints'
    },
    {
      field: 'currentPoints'
    },
    {
      field: 'lastRedeemedPoints'
    },
    { field: 'expiredTotal' },
    {
      field: 'joinDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'lastEarnedDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'lastRedeemedDate',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'lastOfferSentDate',
      headerName: 'Last Offer Sent',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'totalOffersSent'
    },
    {
      field: 'isBookingLast90Days',
      headerName: 'Booking (Last 90 Days)',
      renderCell: ({ value }) =>
        value ? <b className="text-primary">Yes</b> : 'No'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right-prev',
      bodyClasses: 'text-center sticky-col-right-prev',
      renderCell: ({ row }) => (
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={FlightComponentCode?.View}>
            <Link to={`points-ledger/${row?.id}`} title="View Points Ledger">
              <AiFillEye className="text-primary fs-3" />
            </Link>
          </PermissionWrapper>
          <PermissionWrapper componentCode={FlightComponentCode?.View}>
            <Link to={`send-mail-sms/${row?.id}`} title="Send Mail or SMS">
              <IoIosSend className="text-primary fs-3" />
            </Link>
          </PermissionWrapper>
        </div>
      )
    },
    {
      field: 'sendToAll',
      headerClasses: 'text-center sticky-col-right',
      bodyClasses: 'text-center sticky-col-right',
      rowSpan: totalData,
      renderCell: () => (
        <div>
          <PermissionWrapper componentCode={FlightComponentCode?.SendEmail}>
            <Link to="send-mail-sms">
              <button className="btn btn-success btn-sm px-2 py-0">
                Send All <IoIosSend className="text-white fs-3" />
              </button>
            </Link>
          </PermissionWrapper>
        </div>
      )
    }
  ];

  useEffect(() => {
    !!searchQueryFilters && mutate();
  }, [page, size, mutate, searchQueryFilters]);

  const hadleFilterReset = () => {
    reset({ ...defaultValues });
    setSearchQueryFilter('');
    localStorage.removeItem('__ly_egasu__');
  };

  return (
    <>
      <PageTitle activeMenu="Loyalty Usage Report" motherMenu="Action Center" />

      <div className="card">
        <div className="card-header d-block">
          <h4 className="card-title">Loyalty Usage Report</h4>
          <FilterFormBuilder
            control={control}
            handleSubmit={handleSubmit}
            reset={hadleFilterReset}
            show
            setQueryFilters={setSearchQueryFilter}
            searchFields={filteredSearchFields}
            defaultValues={defaultValues}
            filterButtonText="Search"
            submitActionButtons={submitActionButtons}
            mutate={mutate}
            disableButtons={dataLoading || isDownloadingReport}
            validationSchema={schema}
            reportDownloadHandler={reportDownloadHandler}
          />
        </div>
        <PermissionWrapper componentCode={FlightComponentCode?.View}>
          {dataLoading && searchQueryFilters && <CustomLoading />}
          {searchQueryFilters && data?.data && (
            <div className="card-body table-container">
              <div className="table-container">
                <SimpleTableBuilder
                  columns={columns}
                  data={data?.data}
                  tableLoading={dataLoading}
                />
                <TablePagination
                  totalPages={data?.totalPages}
                  totalRecords={data?.totalRecords}
                />
              </div>
            </div>
          )}
        </PermissionWrapper>
      </div>
    </>
  );
};

export default LoyaltyUsageReport;
