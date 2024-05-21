import React, { useState } from 'react';
import RequisitionReportModal from './RequisitionReportModal';
import { FaEye } from 'react-icons/fa';
import { formatDateWithTime12H } from '../../utilities/dateFormatter';
import CommonTable from '../../accounting/components/common/CommonTable';
import st from './common.module.css';

const RequisitionReportsTable = ({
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

  const tableHeadings = [
    {
      label: 'Requisition Date',
      className: '',
      key: 'requisitionDate',
      render: (value) => formatDateWithTime12H(value)
    },
    { label: 'Requisition Code', className: '', key: 'requisitionCode' },
    {
      label: 'Subject',
      className: '',
      key: 'subject',
      render: (value) =>
        value?.length > 50 ? (
          <div className={`${st['change-opacity']}`}>
            {value?.substring(0, 45) + '. . .'}
            <div className={`${st['subject-tooltip']}`}>
              <span>{value}</span>
            </div>
          </div>
        ) : (
          value
        )
    },
    { label: 'Department', className: '', key: 'department' },
    {
      label: 'In Amount',
      className: '',
      key: 'requisitionDetails',
      render: (value) => value[0]?.amount
    },
    { label: 'Priority', className: '', key: 'priorityName' },
    { label: 'Status', className: '', key: 'statusName', render: (_, item) => {
      return (
        <div
          className="px-2 py-1 d-flex justify-content-center bg-primary text-white rounded-1"
          // style={{
          //   cursor: 'pointer'
          // }}
          // onClick={() => {
          //   setApproversListModal(true);
          //   setApprovers(item?.requisitionApproverRemarks);
          // }}
          >
          {item?.statusName ?? 'N/A'}
        </div>
      );
    } }
  ];
  // actions
  const tableactionIcons = [
    {
      icon: <FaEye color="white" size={16} />, // Edit icon
      handler: (item) => {
        setTransactionId(item);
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
        <CommonTable
          headings={tableHeadings}
          data={data}
          isLoading={dataLoading}
          actionIcons={tableactionIcons}
          page={page}
          setPage={setPage}
          size={size}
          setSize={setSize}
        />
      </div>

      {!!transactionId && (
        <RequisitionReportModal
          show={show}
          handleClose={handleClose}
          item={transactionId}
          status={status}
        />
      )}
    </>
  );
};

export default RequisitionReportsTable;

