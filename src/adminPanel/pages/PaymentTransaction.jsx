import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { JsonView } from 'react-json-view-lite';
import PermissionWrapper from '../../common/components/AuthorizationComponents/PermissionWrapper';
import useUrlPagination from '../../common/hooks/useUrlPagination';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import TableSearchBar from '../../flight/components/Common/TableComponents/TableSearchBar';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import copyToClipboard from '../../flight/helpers/copyToClipboard';
import { convertToTitleCase } from '../../utilities/helperUtils';
import PaymentTransactionTable from '../components/AdminPanel/PaymentTransactionTable';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';

const PaymentTransaction = () => {
  const { page, size, setPage, setSize, searchParam, rollbackPageByRecords } =
    useUrlPagination();

  const [serviceId, setServiceId] = useState('');
  const [status, setStatus] = useState(2);
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [transactionLogData, setTransactionLogData] = useState();

  const handleOpenModal = () => setIsOpenModal(true);
  const handleCloseModal = () => setIsOpenModal(false);

  function getJsonToXMLValue(value) {
    try {
      return JSON.parse(decodeURI(value));
    } catch (_) {
      return {};
    }
  }

  //.........getting Transaction Posting Status Data.........//
  const { data: { data: transactionPostingStatusData = [] } = {} } = useQuery([
    '/api/CommonDropdown/GetDropdownForTransactionPostingStatus'
  ]);
  //.........getting b2C Service Code Data.........//
  const { data: { data: b2CServiceCodeData = [] } = {} } = useQuery([
    '/api/CommonDropdown/DropdownForB2CServiceCode'
  ]);

  const {
    data: { data: paymentTransactionData = {} } = {},
    isLoading: paymentTransactionLoading,
    refetch: refetchPaymentTransaction
  } = useQuery(
    [
      `/api/Accounting/GetAllTransactionRequest?BookingCode=${searchParam}&PageNumber=${page}&PageSize=${size}&Status=${status}&ServiceId=${serviceId}`,
      status,
      serviceId
    ],
    {
      onSuccess: ({ response = {} }) => {
        rollbackPageByRecords(response?.totalRecords);
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );
  return (
    <>
      <PageTitle activeMenu="Payment Transaction" motherMenu="Payment" />
      <PermissionWrapper componentCode={AdminComponentCode.View}>
        <div className="card">
          <div className="card-header d-flex justify-content-between gap-2">
            <h4 className="card-title">Payment Transaction List</h4>
            <div className="d-flex gap-2 align-items-center flex-wrap">
              <div>
                <select
                  className="form-select"
                  id="val-service"
                  onChange={(e) => setServiceId(e.target.value)}>
                  <option value="">All</option>
                  {b2CServiceCodeData?.length ? (
                    b2CServiceCodeData.map(
                      ({ name = '', id = 0, hidden = false }) => (
                        <option value={id} key={id} hidden={hidden}>
                          {convertToTitleCase(name)}
                        </option>
                      )
                    )
                  ) : (
                    <option value="" disabled className="text-center">
                      No options available
                    </option>
                  )}
                </select>
              </div>
              <div>
                <select
                  className="form-select"
                  id="val-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}>
                  {transactionPostingStatusData?.length ? (
                    transactionPostingStatusData.map(
                      ({ name = '', id = 0, hidden = false }) => (
                        <option value={id} key={id} hidden={hidden}>
                          {convertToTitleCase(name)}
                        </option>
                      )
                    )
                  ) : (
                    <option value="" disabled className="text-center">
                      No options available
                    </option>
                  )}
                </select>
              </div>
              <TableSearchBar placeholderText={'Enter booking id'} />
            </div>
          </div>

          <div className="card-body table-container">
            <PaymentTransactionTable
              data={paymentTransactionData}
              dataLoading={paymentTransactionLoading}
              page={page}
              setPage={setPage}
              size={size}
              setSize={setSize}
              refetch={refetchPaymentTransaction}
              isOpenModal={isOpenModal}
              setIsOpenModal={setIsOpenModal}
              handleOpenModal={handleOpenModal}
              setTransactionLogData={setTransactionLogData}
            />
          </div>

          <Modal
            onHide={handleCloseModal}
            backdrop="static"
            keyboard={false}
            centered
            show={isOpenModal}
            size="xl">
            <Modal.Header closeButton>
              <div className="d-flex w-100 align-items-center justify-content-between me-2">
                <Modal.Title>Transaction Log Viewer</Modal.Title>
                <button
                  title="Click to copy"
                  onClick={() => copyToClipboard(transactionLogData)}
                  className="btn btn-primary shadow btn-xs d-flex align-items-center justify-content-center fs-14 gap-2 me-2">
                  <i className="fa-solid fa-copy mr-1"></i>
                  <span>Copy Log</span>
                </button>
              </div>
            </Modal.Header>

            <Modal.Body>
              <JsonView data={getJsonToXMLValue(transactionLogData)} />
            </Modal.Body>
          </Modal>
        </div>
      </PermissionWrapper>
    </>
  );
};

export default PaymentTransaction;
