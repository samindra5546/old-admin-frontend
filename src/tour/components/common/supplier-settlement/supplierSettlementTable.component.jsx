import { useMemo } from 'react';
import { FaEye } from 'react-icons/fa';
import { CustomTable } from '../../../../shared/components/table/CustomTable';

export const SupplierSettlementTable = ({
  data = [],
  isLoading = false,
  serverPagination = false,
  pagination
}) => {
  const columns = useMemo(() => [
    {
      id: 'tourSupplier',
      header: 'Supplier Name',
      accessorKey: 'tourSupplier',
      cell: ({ row }) => (
        <div className="text-center align-middle fw-medium">
          {row.original.tourSupplier || 'N/A'}
        </div>
      )
    },
    {
      id: 'serviceName',
      header: 'Service Name',
      cell: ({ row }) => {
        const details = row.original.settlementDetailsResponses || [];
        const lastIndex = details?.length - 1
        return (
          <div className="flex flex-col gap-1 p-0 text-center">
            {details.map((d, i) => {
              const isLast = i === lastIndex
              return (
                <div key={i} className={isLast ? "pt-1" : "border-bottom pb-1"}>{d.serviceType || '-'}</div>
              )
            })}
          </div>
        );
      }
    },
    {
      id: 'serviceAmount',
      header: 'Amount',
      cell: ({ row }) => {
        const details = row.original.settlementDetailsResponses || [];
        const lastIndex = details?.length - 1
        return (
          <div className="flex flex-col gap-1 p-0 text-center">
            {details.map((d, i) => {
              const isLast = i === lastIndex
              return (
                <div key={i} className={isLast ? "pt-1" : "border-bottom pb-1"}>{d.amount?.toLocaleString() || '0'} BDT</div>
              )
            })}
          </div>
        );
      }
    },
    {
      id: 'invoiceType',
      header: 'Invoice Type',
      cell: ({ row }) => (
        <div className="text-center align-middle">
          {row.original.invoiceType || '-'}
        </div>
      )
    },
    {
      id: 'invoiceAmount',
      header: 'Invoice Amount',
      cell: ({ row }) => (
        <div className="text-center align-middle">
          {row.original.invoiceAmount?.toLocaleString() || '0'} BDT
        </div>
      )
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const { documentPath } = row.original;
        return (
          <div className="text-center align-middle">
            {documentPath && (
              <a
                href={documentPath}
                target="_blank"
                rel="noopener noreferrer"
                className=" btn btn-primary px-3"
              >
                <FaEye style={{ fontSize: '17px', marginTop: -3 }} /> View
              </a>
            )}
          </div>
        );
      }
    }
  ], []);

  return (
    <CustomTable
      title="Supplier Settlement"
      columns={columns}
      data={data}
      isLoading={isLoading}
      serverPagination={serverPagination}
      pagination={pagination}
      isHideSearch
      isHidePagination={false}
      isMinimalTable={false}
      isNoSticky={false}
    />
  );
};
