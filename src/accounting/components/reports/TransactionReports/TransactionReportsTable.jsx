import React, { useMemo, useState } from 'react';
import General from '../../../pages/reports/Details/General';
import { dateFormatterUTC } from '../../../../utilities/dateFormatter';
import { FaEye } from 'react-icons/fa';

import amountFormatter from '../../../utils/other-text';
import SortingCommonTable from '../../common/SortingCommonTable';
import st from './TransactionReportsTable.module.css';

const TransactionReportsTable = ({
  data,
  dataLoading,
  page,
  size,
  setSize,
  setPage
}) => {
  const [transactionId, setTransactionId] = useState('');

  const [status, setStatus] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => setShow(false);
  const handleShow = () => setShow(true);

  const columns = useMemo(
    () => [
      {
        header: 'SL',
        accessorKey: 'slNo',
        cell: ({ row }) => row.index + 1 + size * (page - 1),
        enableSorting: false
      },
      {
        header: 'Document Number',
        accessorKey: 'documentNumber',
        enableSorting: true
      },
      {
        header: 'Narration',
        accessorKey: 'genParticular',
        enableSorting: true,
        cell: ({ getValue }) => (
          <>
            {getValue()?.length > 30 ? (
              <div className={`${st['change-opacity']}`}>
                {getValue()?.substring(0, 30) + '. . .'}
                <div className={`${st['subject-tooltip']}`}>
                  <span>{getValue()}</span>
                </div>
              </div>
            ) : (
              getValue()
            )}
          </>
        )
      },
      {
        header: 'Document Type',
        accessorKey: 'voucherCategoryName'
      },
      {
        header: 'Booking Code',
        accessorKey: 'bookingCode',
        enableSorting: true
      },
      {
        header: 'Reference Code',
        accessorKey: 'referenceCode',
        enableSorting: true
      },
      {
        header: 'Gateway Tracking ID',
        accessorKey: 'paymentGatewayTrackingId',
        enableSorting: true
      },
      {
        header: 'Document Date',
        accessorKey: 'transDate',
        cell: ({ getValue }) => <>{dateFormatterUTC(getValue())}</>,
        enableSorting: true
      },
      // {
      //   header: 'TXN No',
      //   accessorKey: 'transactionNo',
      //   enableSorting: true
      // },
      {
        header: 'Debit Amount',
        id: 'debitAmount',
        accessorKey: 'total',
        cell: ({ getValue }) => amountFormatter(getValue() || ''),
        enableSorting: false
      },
      {
        header: 'Credit Amount',
        id: 'creditAmount',
        accessorKey: 'total',
        cell: ({ getValue }) => amountFormatter(getValue() || ''),
        enableSorting: false
      },
      {
        header: 'Data Source',
        accessorKey: 'dataSourceName',
        enableSorting: false
      }
    ],
    [size, page]
  );

  const tableData = useMemo(() => data?.data, [data]);

  // const columns = [
  //   {
  //     field: 'id',
  //     headerName: 'SL',
  //     headerClasses: 'w-5 text-center sticky-col-left',
  //     bodyClasses: 'text-center fw-bold sticky-col-left',
  //     renderCell: ({ index }) => (page - 1) * size + (index + 1)
  //   },
  //   {
  //     field: 'genParticular',
  //     headerName: 'Particulars',
  //     headerClasses: ' sticky-col-left',
  //     bodyClasses: ' sticky-col-left'
  //   },
  //   {
  //     headerName: 'Voucher Type',
  //     field: 'voucherCategoryName',
  //     renderCell: ({ row }) => {
  //       return row?.voucherCategoryName ?? 'N/A';
  //     }
  //   },
  //   {
  //     field: 'transDate',
  //     headerName: 'TNX Date',
  //     renderCell: ({ row }) => {
  //       return dateFormatter(row?.transDate) ?? 'N/A';
  //     }
  //   },
  //   {
  //     field: 'transactionNo',
  //     headerName: 'TNX Number '
  //   },
  //   {
  //     headerName: 'Debit Amount',
  //     field: 'total',
  //     renderCell: ({ row }) => {
  //       return row?.total ?? 'N/A';
  //     }
  //   },
  //   {
  //     headerName: 'Credit Amount',
  //     field: 'total',
  //     renderCell: ({ row }) => {
  //       return row?.total ?? 'N/A';
  //     }
  //   },

  //   {
  //     field: 'action',
  //     headerClasses: 'text-center sticky-col-right',
  //     bodyClasses: 'text-center sticky-col-right',
  //     renderCell: ({ row }) => (
  //       <div className="d-flex gap-1 justify-content-center">
  //         <button
  //           onClick={() => {
  //             setTransactionId(row?.id);
  //             setStatus(row?.postingStatus ? 'pv' : 'uv');
  //             handleShow();
  //           }}
  //           className="btn btn-primary shadow btn-xs sharp me-1">
  //           <i className="fas fa-eye"></i>
  //         </button>
  //       </div>
  //     )
  //   }
  // ];

  // const tableHeadings = [
  //   {
  //     label: 'Account Name',
  //     className: '',
  //     key: 'genParticular'
  //   },
  //   { label: 'Voucher Type', className: '', key: 'voucherCategoryName' },
  //   {
  //     label: 'TXN Date',
  //     className: '',
  //     key: 'transDate',
  //     render: (value) => dateFormatter(value)
  //   },
  //   { label: 'TNX Number', className: '', key: 'transactionNo' },
  //   {
  //     label: 'Debit Amount',
  //     className: '',
  //     key: 'total',
  //     render: (value) => amountFormatter(value)
  //   },
  //   {
  //     label: 'Credit Amount',
  //     className: '',
  //     key: 'total',
  //     render: (value) => amountFormatter(value)
  //   }
  // ];

  // actions

  const tableactionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: (item) => {
        setTransactionId(item?.id);
        setStatus(item?.postingStatus ? 'pv' : 'uv');
        handleShow();
      },
      bgColor: 'btn-primary',
      tooltip: 'View'
    }
  ];

  return (
    <>
      <div className="table-container">
        {/* <CommonTable
          headings={tableHeadings}
          data={data}
          isLoading={dataLoading}
          actionIcons={tableactionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
        /> */}

        <SortingCommonTable
          columns={columns}
          data={tableData}
          actionIcons={tableactionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
          totalPages={data?.totalPages}
          isLoading={dataLoading}
        />
      </div>
      {!!transactionId && (
        <General
          show={show}
          handleClose={handleClose}
          id={transactionId}
          status={'both'}
        />
      )}
    </>
  );
};

export default TransactionReportsTable;

