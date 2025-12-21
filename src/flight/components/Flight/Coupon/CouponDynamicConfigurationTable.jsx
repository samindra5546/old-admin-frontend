import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../../../utilities/helperUtils';
import { deleteConfirmation } from '../../../helpers/swalConfirmations';
import useFlightDelete from '../../../hooks/useFlightDelete';
import CustomTable from '../../Common/TableComponents/SimpleTableBuilder';
import TablePagination from '../../Common/TableComponents/TablePagination';

const CouponDynamicConfigurationTable = ({
  data,
  dataLoading,
  page,
  size,
  refetch,
  dynamicConfigId: dynamicConfigIdFromParent,
  setDynamicConfigId: setDynamicConfigIdFromParent
}) => {
  // coupon Delete mutation
  const { mutate: deleteMutate } = useFlightDelete({
    endpoint: '/api/Coupon/CouponDynamicConfigurationDelete',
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
      field: 'supplierCode',
      headerName: 'Supplier'
    },
    {
      field: 'airlineCode'
    },
    {
      field: 'departureAirportCode'
    },
    {
      field: 'arrivalAirportCode'
    },
    {
      field: 'tripTypeName',
      headerName: 'Trip Type',
      renderCell: ({ value }) => (value ? convertToTitleCase(value) : 'All')
    },
    {
      field: 'cabinClassName',
      headerName: 'Cabin Class',
      renderCell: ({ value }) => (value ? convertToTitleCase(value) : 'All')
    },
    {
      field: 'rbd',
      headerName: 'RBD',
      renderCell: ({ value }) => value ?? 'All'
    },
    {
      field: 'discountType',
      renderCell: ({ value }) => convertToTitleCase(value)
    },
    {
      field: 'discountValue',
      renderCell: ({ row }) =>
        row?.discountValue + (row?.discountType === 'Percentage' && '%')
    },
    {
      field: 'maximumDiscountAmount',
      headerName: 'Max Discount',
      renderCell: ({ value }) => value?.toLocaleString('en-IN')
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <PermissionWrapper
              componentCode={
                FlightComponentCode?.CouponDynamicConfigurationUpdate
              }>
              <button
                onClick={() => setDynamicConfigIdFromParent(row?.id)}
                className="btn btn-primary shadow btn-xs sharp me-1"
                disabled={dynamicConfigIdFromParent === row?.id}>
                <i className="fas fa-edit"></i>
              </button>
            </PermissionWrapper>

            <PermissionWrapper
              componentCode={
                FlightComponentCode?.CouponDynamicConfigurationDelete
              }>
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

export default CouponDynamicConfigurationTable;
