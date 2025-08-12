import React, { useMemo, useRef, useState } from 'react';
import General from '../../../pages/reports/Details/General';
import { FaEye } from 'react-icons/fa';

import amountFormatter from '../../../utils/other-text';
import SortingCommonTable from '../../common/SortingCommonTable';
import TooltipOverlay from '../../common/TooltipOverlay';

import st from './TransactionReportsTable.module.css';
import { dateFormatter } from '../../../utilities/acc_dateFormatter';

const TransactionReportsTable = ({
  data,
  dataLoading,
  page,
  size,
  setSize,
  setPage
}) => {
  const [transactionId, setTransactionId] = useState('');
  // const [status, setStatus] = useState('');
  const [show, setShow] = useState(false);
  const [tooltip, setTooltip] = useState({
    content: '',
    target: null,
    visible: false
  });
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
        header: 'Document Type',
        accessorKey: 'voucherCategoryName'
      },
      {
        header: 'Particular',
        accessorKey: 'accName',
        enableSorting: true,
        cell: ({ getValue, row }) =>
          `${getValue()} (${row?.original?.accountNo})`
      },
      // {
      //   header: 'Narration',
      //   accessorKey: 'genParticular',
      //   enableSorting: true,
      //   cell: ({ getValue }) => {
      //     const value = getValue();
      //     const targetRef = useRef(null);

      //     return (
      //       <>
      //         {value?.length > 30 ? (
      //           <div
      //             ref={targetRef}
      //             className={`${st['change-opacity']}`}
      //             onMouseEnter={() =>
      //               setTooltip({
      //                 content: value,
      //                 target: targetRef,
      //                 visible: true
      //               })
      //             }
      //             onMouseLeave={() =>
      //               setTooltip({ ...tooltip, visible: false })
      //             }>
      //             {value?.substring(0, 30) + '. . .'}
      //           </div>
      //         ) : (
      //           value
      //         )}
      //       </>
      //     );
      //   }
      // },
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
      // {
      //   header: 'Gateway Tracking ID',
      //   accessorKey: 'paymentGatewayTrackingId',
      //   enableSorting: true
      // },
      {
        header: 'Entry Date',
        accessorKey: 'entryDate',
        cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
        enableSorting: true
      },
      {
        header: 'Posting Date',
        accessorKey: 'postedDate',
        cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
        enableSorting: true
      },
      {
        header: 'Document Date',
        accessorKey: 'transDate',
        cell: ({ getValue }) => <>{dateFormatter(getValue())}</>,
        enableSorting: true
      },
      // {
      //   header: 'TXN No',
      //   accessorKey: 'transactionNo',
      //   enableSorting: true
      // },
      {
        header: 'Transaction Amount',
        id: 'debitAmount',
        accessorKey: 'total',
        cell: ({ getValue }) => amountFormatter(getValue() || ''),
        enableSorting: false,
        meta: {
          className: 'text-end'
        }
      },
      // {
      //   header: 'Credit Amount',
      //   id: 'creditAmount',
      //   accessorKey: 'total',
      //   cell: ({ getValue }) => amountFormatter(getValue() || ''),
      //   enableSorting: false,
      //   meta: {
      //     className: 'text-end'
      //   }
      // },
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

  const tableActionIcons = [
    {
      icon: <FaEye color="white" size={16} />,
      handler: (item) => {
        setTransactionId(item?.id);
        // setStatus(item?.postingStatus ? 'pv' : 'uv');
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
          actionIcons={tableActionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
        /> */}

        <SortingCommonTable
          columns={columns}
          data={tableData}
          actionIcons={tableActionIcons}
          isHeaderSticky
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
          totalPages={data?.totalPages}
          isLoading={dataLoading}>
          <tr
            style={{
              position: 'sticky',
              bottom: 36,
              background: '#d9d9d9',
              zIndex: 8
            }}>
            <td
              className="text-end fw-bold"
              colSpan="9"
              style={{ background: '#d9d9d9' }}>
              Sub Total :
            </td>
            <td className="text-end fw-bold" style={{ background: '#d9d9d9' }}>
              {amountFormatter(data?.subTotal || '')}
            </td>
            {/* <td className="text-end fw-bold" style={{ background: '#d9d9d9' }}>
              {amountFormatter(data?.subTotal || '')}
            </td> */}
            <td
              className="text-end fs-5 fw-bold"
              style={{ background: '#d9d9d9' }}
              colSpan="2"></td>
          </tr>
          <tr
            style={{
              position: 'sticky',
              bottom: -5,
              background: '#d9d9d9',
              zIndex: 8
            }}>
            <td
              className="text-end fs-5 fw-bold"
              colSpan="9"
              style={{ background: '#d9d9d9' }}>
              Grand Total :
            </td>
            <td
              className="text-end fs-5 fw-bold"
              style={{ background: '#d9d9d9' }}>
              {amountFormatter(data?.grandTotal || '')}
            </td>
            {/* <td
              className="text-end fs-5 fw-bold"
              style={{ background: '#d9d9d9' }}>
              {amountFormatter(data?.grandTotal || '')}
            </td> */}
            <td
              className="text-end fs-5 fw-bold"
              style={{ background: '#d9d9d9' }}
              colSpan="2"></td>
          </tr>
        </SortingCommonTable>
      </div>
      {!!transactionId && (
        <General
          show={show}
          handleClose={handleClose}
          id={transactionId}
          status={'both'}
        />
      )}
      <TooltipOverlay
        content={tooltip.content}
        targetRef={tooltip.target}
        isVisible={tooltip.visible}
        onClose={() => setTooltip({ ...tooltip, visible: false })}
      />
    </>
  );
};

export default TransactionReportsTable;

