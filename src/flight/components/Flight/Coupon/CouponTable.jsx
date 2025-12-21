import { BsEnvelopePlusFill, BsFillTelephonePlusFill } from 'react-icons/bs';
import { MdFileDownload } from 'react-icons/md';
import { Link, useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../../common/components/TableComponents/ActiveStatusTableCell';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightDelete from '../../../hooks/useFlightDelete';
import useFlightReportDownloader from '../../../hooks/useFlightReportDownloader';
import CustomTable from '../../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../Common/TableComponents/TablePagination';

const GENERIC = 1;
const PERKS = 4;

const CouponTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  couponId: couponIdFromParent,
  setCouponId: setCouponIdFromParent
}) => {
  const navigate = useNavigate();
  const { isDownloadingReport, reportDownloaderFn } =
    useFlightReportDownloader();

  // coupon Delete mutation
  const { mutate: deleteMutate } = useFlightDelete({
    endpoint: '/api/Coupon/Delete',
    onSuccess: () => {
      refetch();
    }
  });

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  const handleDownloadCoupon = (id) => {
    if (id) {
      reportDownloaderFn({
        apiEndpoint: `/api/Coupon/GetCouponBatchCodeExport?CouponId=${id}`,
        fallbackFileName: 'CouponBatch',
        requestType: 'GET'
      });
    }
  };

  const tableColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => (page - 1) * size + (index + 1)
    },
    {
      field: 'code'
    },
    {
      field: 'couponPaymentMethods',
      headerName: 'Payment Method',
      renderCell: ({ value }) => {
        return (
          <div>
            {value?.map((m_type, idx) => (
              <span
                className="badge badge-pill badge-primary m-1"
                key={idx + 1}>
                {m_type?.paymentMethodName}
              </span>
            ))}
          </div>
        );
      }
    },
    {
      field: 'couponTypeName',
      headerName: 'Coupon Type'
    },
    {
      field: 'partnerName',
      headerName: 'Partner'
    },
    {
      field: 'couponMobileOperators',
      headerName: 'Operator',
      renderCell: ({ value }) => {
        return (
          <div>
            {value?.map((operator, idx) => (
              <span className="badge badge-pill badge-secondary m-1" key={idx}>
                {operator?.name}
              </span>
            ))}
          </div>
        );
      }
    },
    {
      field: 'numberOfCoupon'
    },
    {
      field: 'totalReedemed',
      headerName: 'Total Redeemed'
    },
    {
      field: 'targetedUserName',
      headerName: 'Targeted User',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'discountTypeName',
      headerName: 'Discount Type',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'discountValue',
      headerName: 'Discount Value',
      renderCell: ({ row }) =>
        row?.discountValue + (row?.discountType === 'P' && '%')
    },
    {
      field: 'maximumDiscountAmount',
      headerName: 'Max Discount',
      renderCell: ({ value }) => value?.toLocaleString('en-IN')
    },
    {
      field: 'minimumSalesAmount',
      headerName: 'Min Base Price',
      renderCell: ({ value }) => value?.toLocaleString('en-IN')
    },
    {
      field: 'flightTypeName',
      headerName: 'Flight Type'
    },
    {
      field: 'validFrom',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'validTo',
      renderCell: ({ value }) => prettyDateTime(value, true)
    },
    {
      field: 'activationStart',
      renderCell: ({ value }) => (value ? prettyDateTime(value, true) : 'N/A')
    },
    {
      field: 'activationEnd',
      renderCell: ({ value }) => (value ? prettyDateTime(value, true) : 'N/A')
    },
    {
      headerName: 'Blog URL',
      field: 'resourcePath',
      renderCell: ({ value }) =>
        value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        )
    },
    {
      field: 'externalLink',
      renderCell: ({ value }) =>
        value ? (
          <a
            href={value}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          <span>N/A</span>
        )
    },
    {
      field: 'isDynamicConfigurationEnabled',
      headerName: 'Dynamic Configuration',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          isActive={value}
          activeText="Enable"
          inactiveText="Disable"
        />
      )
    },
    {
      field: 'comboFare'
    },
    {
      field: 'isBinFraudAllowed',
      headerName: 'BIN Fraud Allowed',
      renderCell: ({ value }) => (
        <ActiveStatusTableCell
          isActive={value}
          activeText="Yes"
          inactiveText="No"
        />
      )
    },
    {
      field: 'isActive',
      headerName: 'Status',
      renderCell: ({ value }) => <ActiveStatusTableCell isActive={value} />
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        const isPhoneOrMailExist = !row?.hasPhone && !row?.hasEmail;
        const isOnlyPhone = row?.hasPhone && !row?.hasEmail;
        const isOnlyEmail = row?.hasEmail && !row?.hasPhone;

        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                title="Edit"
                onClick={() => setCouponIdFromParent(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={couponIdFromParent === row?.id}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>
            <PermissionWrapper
              componentCode={FlightComponentCode?.CouponDynamicConfiguration}>
              <Link to={`/coupon/${row?.id}/dynamic-configuration`}>
                <button
                  className="btn btn-secondary shadow btn-xs sharp me-1"
                  title="Add Dynamic Configuration">
                  <i className="fa-solid fa-circle-plus text-white"></i>
                </button>
              </Link>
            </PermissionWrapper>
            <PermissionWrapper
              componentCode={FlightComponentCode?.CouponPhoneView}>
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                title="Add Phone Numbers"
                onClick={() => navigate(`/coupon/${row?.id}/phone-number`)}
                disabled={
                  row?.couponType === GENERIC ||
                  row?.couponType === PERKS ||
                  (!isPhoneOrMailExist && isOnlyEmail) ||
                  row?.isAutoGenerated
                }>
                <BsFillTelephonePlusFill />
              </button>
            </PermissionWrapper>
            <PermissionWrapper
              componentCode={FlightComponentCode?.CouponEmailView}>
              <button
                className="btn btn-warning shadow btn-xs sharp me-1"
                title="Add Emails"
                onClick={() => navigate(`/coupon/${row?.id}/email`)}
                disabled={
                  row?.couponType === GENERIC ||
                  row?.couponType === PERKS ||
                  (!isPhoneOrMailExist && isOnlyPhone) ||
                  row?.isAutoGenerated
                }>
                <BsEnvelopePlusFill />
              </button>
            </PermissionWrapper>
            <PermissionWrapper
              componentCode={FlightComponentCode?.DownloadFile}>
              <button
                title="Download Excel"
                style={{ backgroundColor: 'green', color: 'white' }}
                onClick={() => handleDownloadCoupon(row?.id)}
                className="btn btn-green shadow btn-xs sharp me-1"
                disabled={!row?.isAutoGenerated || isDownloadingReport}>
                <MdFileDownload style={{ fontSize: '18px', marginTop: -3 }} />
              </button>
            </PermissionWrapper>
            <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
              <button
                title="Delete"
                className="btn btn-danger shadow btn-xs sharp"
                onClick={() => {
                  deleteHandler(row?.id);
                }}>
                <i className="fa fa-trash"></i>
              </button>
            </PermissionWrapper>
          </div>
        );
      }
    }
  ];

  return (
    <>
      <CustomTable
        columns={tableColumns}
        data={data?.data}
        tableLoading={dataLoading}
      />

      <TablePagination
        totalPages={data?.totalPages}
        totalRecords={data?.totalRecords}
      />
    </>
  );
};

export default CouponTable;
