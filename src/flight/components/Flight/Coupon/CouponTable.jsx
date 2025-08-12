import { BsEnvelopePlusFill, BsFillTelephonePlusFill } from 'react-icons/bs';
import { Link, useNavigate } from 'react-router-dom';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import ActiveStatusTableCell from '../../../../common/components/TableComponents/ActiveStatusTableCell';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { prettyDateTime } from '../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightDelete from '../../../hooks/useFlightDelete';
import CustomTable from '../../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../Common/TableComponents/TablePagination';

const GENERIC = 1;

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
      renderCell: ({ value }) =>
        value?.map((m_type, idx) => (
          <span className="badge badge-pill badge-primary m-1" key={idx + 1}>
            {m_type?.paymentMethodName}
          </span>
        ))
    },
    {
      field: 'couponTypeName',
      headerName: 'Coupon Type'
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
      headerName: 'Exteral Link',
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
      field: 'isActive',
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
            <PermissionWrapper
              componentCode={FlightComponentCode?.CouponPhoneView}>
              <button
                className="btn btn-info shadow btn-xs sharp me-1"
                title="Add Phone Numbers"
                onClick={() => navigate(`/coupon/${row?.id}/phone-number`)}
                disabled={
                  row?.couponType === GENERIC ||
                  (!isPhoneOrMailExist && isOnlyEmail)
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
                  (!isPhoneOrMailExist && isOnlyPhone)
                }>
                <BsEnvelopePlusFill />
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
            <PermissionWrapper componentCode={FlightComponentCode?.Update}>
              <button
                onClick={() => setCouponIdFromParent(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={couponIdFromParent === row?.id}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper componentCode={FlightComponentCode?.Delete}>
              <button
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
