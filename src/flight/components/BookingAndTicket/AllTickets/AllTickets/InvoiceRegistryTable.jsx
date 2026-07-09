import { useMutation } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { Table } from 'react-bootstrap';
import {
  AiFillEdit,
  AiFillEye,
  AiFillMail,
  AiFillPrinter
} from 'react-icons/ai';
import { BiSolidTrashAlt } from 'react-icons/bi';
import { FaCopy, FaMoneyBillAlt } from 'react-icons/fa';
import { IoIosCheckbox } from 'react-icons/io';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import PermissionWrapper from '../../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { FlightComponentCode } from '../../../../../constants/PermissionComponentCode';
import {
  dateFormatter,
  timeFormatter
} from '../../../../../utilities/dateFormatter';
import flightAPI from '../../../../helpers/flightAPI';
import {
  defaultConfirmation,
  deleteConfirmation
} from '../../../../helpers/swalConfirmations';
import useFlightUpdate from '../../../../hooks/useFlightUpdate';
import TableEmptyMessage from '../../../SharedLayouts/TableEmptyMessage';
import TableLoaderSkeleton from '../../../SharedLayouts/TableLoaderSkeleton';
import { notifyError, notifySuccess } from '../../../SharedLayouts/Toaster';
import EditCustomInvoice from './AllTicketInvoice/EditCustomInvoice';
import EditReIssuedInvoice from './AllTicketInvoice/EditReIssuedInvoice';
import EditRefundedInvoice from './AllTicketInvoice/EditRefundedInvoice';
import AttachmentModal from './Popups/AttcahmentModal';
import BookingIssueETicketReport from './Popups/BookingIssueETicketReport';
import InvoicePreview from './Popups/InvoicePreview';
import copyToClipboard from '../../../../helpers/copyToClipboard';

const TicketVoidStatus = 8;
const TicketRefundedStatus = 10;
const TicketPaymentReversedStatus = 15;

const NotEditableStatuses = [
  TicketVoidStatus,
  TicketRefundedStatus,
  TicketPaymentReversedStatus
];

const InvoiceType = {
  TicketIssue: 1,
  Reissue: 2,
  Refund: 3,
  Custom: 4,
  PaymentReverse: 5,
  AddonsInvoice: 6,
  AddonsRefundInvoice: 7,
  AncillaryInvoice: 8,
  AncillaryRefundInvoice: 9
};

const getInvoicePrintComponentCode = (typeId) => {
  switch (typeId) {
    case InvoiceType.TicketIssue:
      return FlightComponentCode.IssueInvoicePrint;
    case InvoiceType.Reissue:
      return FlightComponentCode.ReIssueInvoicePrint;
    case InvoiceType.Refund:
      return FlightComponentCode.RefundInvoicePrint;
    case InvoiceType.Custom:
      return FlightComponentCode.CustomInvoicePrint;
    case InvoiceType.PaymentReverse:
      return FlightComponentCode.PaymentReverseInvoicePrint;
    case InvoiceType.AddonsInvoice:
      return FlightComponentCode.AddonsInvoicePrint;
    case InvoiceType.AddonsRefundInvoice:
      return FlightComponentCode.AddonsRefundInvoicePrint;
    case InvoiceType.AncillaryInvoice:
      return FlightComponentCode.AncillaryInvoicePrint;
    case InvoiceType.AncillaryRefundInvoice:
      return FlightComponentCode.AncillaryRefundInvoicePrint;
    default:
      return '';
  }
};

const getInvoiceMailComponentCode = (typeId) => {
  switch (typeId) {
    case InvoiceType.TicketIssue:
      return FlightComponentCode.IssueInvoiceMail;
    case InvoiceType.Reissue:
      return FlightComponentCode.ReIssueInvoiceMail;
    case InvoiceType.Refund:
      return FlightComponentCode.RefundInvoiceMail;
    case InvoiceType.Custom:
      return FlightComponentCode.CustomInvoiceMail;
    case InvoiceType.PaymentReverse:
      return FlightComponentCode.PaymentReverseInvoiceMail;
    case InvoiceType.AddonsInvoice:
      return FlightComponentCode.AddonInvoiceMail;
    case InvoiceType.AddonsRefundInvoice:
      return FlightComponentCode.AddonRefundInvoiceMail;
    case InvoiceType.AncillaryInvoice:
      return FlightComponentCode.AncillaryInvoiceMail;
    case InvoiceType.AncillaryRefundInvoice:
      return FlightComponentCode.AncillaryRefundInvoiceMail;
    default:
      return '';
  }
};

const getInvoiceEditComponentCode = (typeId) => {
  switch (typeId) {
    case InvoiceType.Reissue:
      return FlightComponentCode.ReIssueInvoiceEdit;
    case InvoiceType.Refund:
      return FlightComponentCode.RefundInvoiceEdit;
    case InvoiceType.Custom:
      return FlightComponentCode.CustomInvoiceEdit;
    case InvoiceType.PaymentReverse:
      return FlightComponentCode.PaymentReverseInvoiceEdit;
    case InvoiceType.AddonsInvoice:
      return FlightComponentCode.AddonsInvoiceEdit;
    case InvoiceType.AddonsRefundInvoice:
      return FlightComponentCode.AddonsRefundInvoiceEdit;
    case InvoiceType.AncillaryInvoice:
      return FlightComponentCode.AncillaryInvoiceEdit;
    case InvoiceType.AncillaryRefundInvoice:
      return FlightComponentCode.AncillaryRefundInvoiceEdit;
    default:
      return '';
  }
};

const InvoiceRegistryTable = ({
  bookingStatuses = {},
  allInvoicesLoading = false,
  allInvoices = [],
  refetchAllInvoices
  // ticketBookingId = null
}) => {
  const [invoiceForPreviewId, setInvoiceForPreviewId] = useState(null);
  const [invoiceTypeId, setInvoiceTypeId] = useState(null);
  const [invoiceId, setInvoiceId] = useState(null);
  const [invoiceBookingId, setInvoiceBookingId] = useState(null);
  const { bookingId = '', parentMenu = '' } = useParams();
  const { pathname } = useLocation();
  const [attachmentModalShow, setAttachmentModalShow] = useState(false);
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [previewType, setPreviewType] = useState('');
  const onHide = () => setAttachmentModalShow(false);
  const navigate = useNavigate();
  const [clickedRowIndex, setClickedRowIndex] = useState(null);

  const actionEnabled =
    [
      'escalated-tickets',
      'failed-auto-tickets',
      'refund-requests',
      'reissue-requests',
      'all-tickets'
    ].includes(parentMenu) &&
    !NotEditableStatuses.includes(bookingStatuses?.finalStatus);

  const actionEnabledForPaymentStatus = [
    'reissue-requests',
    'invalid-tickets',
    'invalid-business-tickets',
    'failed-payments'
  ].includes(parentMenu);

  const actionEnabledForCopyLinkPayment = [
    'reissue-requests',
    'invalid-tickets'
  ].includes(parentMenu);

  const { mutate: deleteMutation } = useMutation(
    (id) =>
      flightAPI.post(`/api/AllTicket/DeleteInvoiceByPassenger?invoiceId=${id}`),
    {
      onSuccess: () => {
        notifySuccess('Invoice Deleted Successfully');
        refetchAllInvoices();
      },
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const { mutate: revalidateInvoicePaymentStatusMutation } = useFlightUpdate({
    endpoint: `/api/Booking/RevalidateInvoicePaymentStatus`,
    idempotencyKey: bookingId,
    onSuccess: () => {
      if (parentMenu === 'reissue-requests') {
        refetchAllInvoices();
      } else {
        navigate(`/${parentMenu}`);
      }
    }
  });

  const { mutate: markAsApproveMutate } = useFlightUpdate({
    endpoint: `/api/AllTicket/UpdateInvoiceAsQuotationApproved/${invoiceId}`,
    onSuccess: () => {
      refetchAllInvoices();
    }
  });

  const handleMarkAsApproved = async (invoiceId) => {
    if (!invoiceId) return;
    const { isConfirmed } = await defaultConfirmation(
      undefined,
      'Yes, Approve'
    );

    if (isConfirmed) {
      markAsApproveMutate();
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;

    const { isConfirmed } = await deleteConfirmation();
    if (!isConfirmed) return;

    deleteMutation(id);
  };

  const handleRevalidateInvoicePaymentStatus = async (id) => {
    if (!id) return;

    const { isConfirmed } = await Swal.fire({
      title: 'Do you want to sent this Booking to Failed Auto Ticket?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    });

    if (isConfirmed) {
      revalidateInvoicePaymentStatusMutation({
        invoiceId: id
      });
    }
  };

  const handleTableRowClick = (index) => {
    setClickedRowIndex(index);
  };

  return (
    <>
      <Table
        responsive
        className="primary-table-bordered table-bordered table-container">
        <thead className="thead-primary text-center">
          <tr className="text-white bg-primary">
            <th>
              Generated <br /> On
            </th>
            <th>
              Generated <br /> by
            </th>
            <th>
              Invoice <br /> Number
            </th>
            <th>
              Cost <br /> Component
            </th>
            <th>Remarks</th>
            <th>
              Invoice Amount
              <br /> (BDT)
            </th>
            <th>
              Invoice Amount
              <br /> (USD)
            </th>
            <th>
              Payment <br /> Status
            </th>
            <th>
              Quotation <br /> Status
            </th>
            {/* list of data */}
            <th>
              Paid <br /> on
            </th>
            <th>Trx ID</th>
            <th>
              Payment <br /> Method
            </th>
            <th>
              Payment Amount
              <br /> (BDT)
            </th>
            <th>
              Payment Amount
              <br /> (USD)
            </th>
            <th>
              Gateway <br /> Channel
            </th>
            <th>
              Issuing <br /> Type
            </th>
            <th>
              BIN <br /> Number
            </th>
            <th>
              CARD /<br /> MFS Number
            </th>
            <th>Attachment</th>
            <th className="sticky-col-right">Actions</th>
          </tr>
        </thead>
        {allInvoicesLoading ? (
          <TableLoaderSkeleton rowCount={5} />
        ) : (
          <>
            {allInvoices?.length === 0 && <TableEmptyMessage />}
            <tbody>
              {allInvoices?.map((invoiceData, i) => {
                const paymentDetails = invoiceData?.paymentDetailsHistory || [];
                const rowSpan =
                  paymentDetails.length > 0 ? paymentDetails.length : 1;

                return (
                  <Fragment key={i}>
                    {/* First row (always shown, spans over payment rows) */}
                    <tr
                      onClick={() => handleTableRowClick(i)}
                      className={`${clickedRowIndex === i ? 'selected-row' : ''}`}>
                      <td rowSpan={rowSpan}>
                        {invoiceData?.generatedOn &&
                          `${dateFormatter(invoiceData?.generatedOn)} - ${timeFormatter(
                            invoiceData?.generatedOn
                          )}`}
                      </td>
                      <td rowSpan={rowSpan}>{invoiceData?.generatedBy}</td>
                      <td rowSpan={rowSpan}>{invoiceData?.invoiceNumber}</td>
                      <td rowSpan={rowSpan}>{invoiceData?.costComponent}</td>
                      <td rowSpan={rowSpan}>{invoiceData?.remarks || 'N/A'}</td>
                      <td rowSpan={rowSpan}>{invoiceData?.amount}</td>
                      <td rowSpan={rowSpan}>{invoiceData?.amountUsd}</td>
                      <td rowSpan={rowSpan}>{invoiceData?.paymentStatus}</td>
                      <td rowSpan={rowSpan}>
                        {invoiceData?.quotationStatus ?? 'N/A'}
                      </td>

                      {/* If no payments, show N/A row */}
                      {paymentDetails.length === 0 ? (
                        <>
                          <td colSpan={10} className="text-center">
                            No Payment Data
                          </td>
                          <td rowSpan={rowSpan} className="sticky-col-right">
                            <div className="d-flex gap-1 justify-content-center">
                              <PermissionWrapper
                                componentCode={FlightComponentCode.ViewInvoice}>
                                <button
                                  className="btn p-0"
                                  title="View Invoice"
                                  disabled={
                                    !(
                                      invoiceData?.invoiceTypeId === 2 ||
                                      invoiceData?.invoiceTypeId === 3 ||
                                      invoiceData?.invoiceTypeId === 5 ||
                                      invoiceData?.invoiceTypeId === 6 ||
                                      invoiceData?.invoiceTypeId === 7 ||
                                      invoiceData?.invoiceTypeId === 8 ||
                                      invoiceData?.invoiceTypeId === 9
                                    )
                                  }
                                  onClick={() => {
                                    setInvoiceForPreviewId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                  }}>
                                  <AiFillEye className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>
                              {!!actionEnabled && (
                                <PermissionWrapper
                                  componentCode={getInvoiceEditComponentCode(
                                    invoiceData?.invoiceTypeId
                                  )}>
                                  {invoiceData?.hasInvoiceEditable ? (
                                    <Link
                                      to={`/${pathname?.substring(1)}/update-invoice/${invoiceData?.id}?type=${invoiceData?.invoiceTypeId}`}>
                                      <button
                                        className="btn p-0"
                                        title="Edit Invoice">
                                        <AiFillEdit className="cusotom-icon" />
                                      </button>
                                    </Link>
                                  ) : (
                                    <button
                                      className="btn p-0"
                                      title="Edit Invoice"
                                      disabled>
                                      <AiFillEdit className="cusotom-icon" />
                                    </button>
                                  )}
                                </PermissionWrapper>
                              )}

                              <PermissionWrapper
                                componentCode={getInvoicePrintComponentCode(
                                  invoiceData?.invoiceTypeId
                                )}>
                                <button
                                  className="btn p-0"
                                  title="Print Invoice"
                                  onClick={() => {
                                    setPreviewType('invoice');
                                    setInvoiceId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                    setInvoiceBookingId(invoiceData?.bookingId);
                                  }}>
                                  <AiFillPrinter className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              <PermissionWrapper
                                componentCode={getInvoiceMailComponentCode(
                                  invoiceData?.invoiceTypeId
                                )}>
                                <button
                                  className="btn p-0"
                                  title="Mail Invoice"
                                  onClick={() => {
                                    setPreviewType('mail');
                                    setInvoiceId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                    setInvoiceBookingId(invoiceData?.bookingId);
                                  }}>
                                  <AiFillMail className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              <PermissionWrapper
                                componentCode={
                                  FlightComponentCode.QuotationStatusApprove
                                }>
                                <button
                                  className="btn p-0"
                                  title="Mark As Approve"
                                  disabled={
                                    invoiceData?.invoiceTypeId !== 3 ||
                                    invoiceData?.quotationStatus === 'Approved'
                                  }
                                  onClick={() => {
                                    setInvoiceId(invoiceData?.id);
                                    handleMarkAsApproved(invoiceData?.id);
                                  }}>
                                  <IoIosCheckbox className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              {actionEnabled && (
                                <PermissionWrapper
                                  componentCode={
                                    FlightComponentCode.DeleteInvoice
                                  }>
                                  <button
                                    className="btn p-0"
                                    title="Delete Invoice"
                                    disabled={
                                      invoiceData?.paymentStatus === 'Paid' ||
                                      invoiceData?.invoiceTypeId === 1
                                    }
                                    onClick={() => {
                                      handleDelete(invoiceData?.id);
                                    }}>
                                    <BiSolidTrashAlt className="cusotom-icon" />
                                  </button>
                                </PermissionWrapper>
                              )}

                              {actionEnabledForPaymentStatus && (
                                <PermissionWrapper
                                  componentCode={
                                    FlightComponentCode?.RevalidateInvoicePaymentStatus
                                  }>
                                  <button
                                    className="btn p-0"
                                    title="Revalidate Payment Status"
                                    disabled={
                                      invoiceData?.paymentStatus === 'Paid' ||
                                      ![1, 2].includes(
                                        invoiceData?.invoiceTypeId
                                      )
                                    }
                                    onClick={() =>
                                      handleRevalidateInvoicePaymentStatus(
                                        invoiceData?.id
                                      )
                                    }>
                                    <FaMoneyBillAlt className="cusotom-icon" />
                                  </button>
                                </PermissionWrapper>
                              )}

                              {actionEnabledForCopyLinkPayment && (
                                <button
                                  className="btn p-0"
                                  title="Copy Payment Link"
                                  disabled={!invoiceData?.paymentLink}
                                  onClick={() =>
                                    copyToClipboard(
                                      invoiceData?.paymentLink
                                    )
                                  }>
                                  <FaCopy className="cusotom-icon fs-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>{dateFormatter(paymentDetails[0]?.paidOn)}</td>
                          <td>{paymentDetails[0]?.trxId}</td>
                          <td>{paymentDetails[0]?.paymentMethod}</td>
                          <td>{paymentDetails[0]?.paymentAmount}</td>
                          <td>{paymentDetails[0]?.paymentAmountUsd}</td>
                          <td>{paymentDetails[0]?.paymentGatewayName}</td>
                          <td>{paymentDetails[0]?.issuingBankName || 'N/A'}</td>
                          <td>{paymentDetails[0]?.bankBinNumber || 'N/A'}</td>
                          <td>{paymentDetails[0]?.cardNumber || 'N/A'}</td>
                          <td>
                            {paymentDetails[0]?.attachmentPath ? (
                              <button
                                title="Click to see Attachment"
                                className="d-flex gap-2 align-items-center bg-transparent"
                                onClick={() => {
                                  setAttachmentModalShow(true);
                                  setAttachmentUrl(
                                    paymentDetails[0]?.attachmentPath
                                  );
                                }}>
                                <u>Click to Show</u>
                              </button>
                            ) : (
                              <span>N/A</span>
                            )}
                          </td>
                          <td rowSpan={rowSpan} className="sticky-col-right">
                            <div className="d-flex gap-1 justify-content-center">
                              <PermissionWrapper
                                componentCode={FlightComponentCode.ViewInvoice}>
                                <button
                                  className="btn p-0"
                                  title="View Invoice"
                                  disabled={
                                    !(
                                      invoiceData?.invoiceTypeId === 2 ||
                                      invoiceData?.invoiceTypeId === 3 ||
                                      invoiceData?.invoiceTypeId === 5 ||
                                      invoiceData?.invoiceTypeId === 6 ||
                                      invoiceData?.invoiceTypeId === 7 ||
                                      invoiceData?.invoiceTypeId === 8 ||
                                      invoiceData?.invoiceTypeId === 9
                                    )
                                  }
                                  onClick={() => {
                                    setInvoiceForPreviewId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                  }}>
                                  <AiFillEye className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>
                              {!!actionEnabled && (
                                <PermissionWrapper
                                  componentCode={getInvoiceEditComponentCode(
                                    invoiceData?.invoiceTypeId
                                  )}>
                                  {invoiceData?.hasInvoiceEditable ? (
                                    <Link
                                      to={`/${pathname?.substring(1)}/update-invoice/${invoiceData?.id}?type=${invoiceData?.invoiceTypeId}`}>
                                      <button
                                        className="btn p-0"
                                        title="Edit Invoice">
                                        <AiFillEdit className="cusotom-icon" />
                                      </button>
                                    </Link>
                                  ) : (
                                    <button
                                      className="btn p-0"
                                      title="Edit Invoice"
                                      disabled>
                                      <AiFillEdit className="cusotom-icon" />
                                    </button>
                                  )}
                                </PermissionWrapper>
                              )}

                              <PermissionWrapper
                                componentCode={getInvoicePrintComponentCode(
                                  invoiceData?.invoiceTypeId
                                )}>
                                <button
                                  className="btn p-0"
                                  title="Print Invoice"
                                  onClick={() => {
                                    setPreviewType('invoice');
                                    setInvoiceId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                    setInvoiceBookingId(invoiceData?.bookingId);
                                  }}>
                                  <AiFillPrinter className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              <PermissionWrapper
                                componentCode={getInvoiceMailComponentCode(
                                  invoiceData?.invoiceTypeId
                                )}>
                                <button
                                  className="btn p-0"
                                  title="Mail Invoice"
                                  onClick={() => {
                                    setPreviewType('mail');
                                    setInvoiceId(invoiceData?.id);
                                    setInvoiceTypeId(
                                      invoiceData?.invoiceTypeId
                                    );
                                    setInvoiceBookingId(invoiceData?.bookingId);
                                  }}>
                                  <AiFillMail className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              <PermissionWrapper
                                componentCode={
                                  FlightComponentCode.QuotationStatusApprove
                                }>
                                <button
                                  className="btn p-0"
                                  title="Mark As Approve"
                                  disabled={
                                    invoiceData?.invoiceTypeId !== 3 ||
                                    invoiceData?.quotationStatus === 'Approved'
                                  }
                                  onClick={() => {
                                    setInvoiceId(invoiceData?.id);
                                    handleMarkAsApproved(invoiceData?.id);
                                  }}>
                                  <IoIosCheckbox className="cusotom-icon" />
                                </button>
                              </PermissionWrapper>

                              {actionEnabled && (
                                <PermissionWrapper
                                  componentCode={
                                    FlightComponentCode.DeleteInvoice
                                  }>
                                  <button
                                    className="btn p-0"
                                    title="Delete Invoice"
                                    disabled={
                                      invoiceData?.paymentStatus === 'Paid' ||
                                      invoiceData?.invoiceTypeId === 1
                                    }
                                    onClick={() => {
                                      handleDelete(invoiceData?.id);
                                    }}>
                                    <BiSolidTrashAlt className="cusotom-icon" />
                                  </button>
                                </PermissionWrapper>
                              )}

                              {actionEnabledForPaymentStatus && (
                                <PermissionWrapper
                                  componentCode={
                                    FlightComponentCode?.RevalidateInvoicePaymentStatus
                                  }>
                                  <button
                                    className="btn p-0"
                                    title="Revalidate Payment Status"
                                    disabled={
                                      invoiceData?.paymentStatus === 'Paid' ||
                                      ![1, 2].includes(
                                        invoiceData?.invoiceTypeId
                                      )
                                    }
                                    onClick={() =>
                                      handleRevalidateInvoicePaymentStatus(
                                        invoiceData?.id
                                      )
                                    }>
                                    <FaMoneyBillAlt className="cusotom-icon" />
                                  </button>
                                </PermissionWrapper>
                              )}

                              {actionEnabledForCopyLinkPayment && (
                                <button
                                  className="btn p-0"
                                  title="Copy Payment Link"
                                  disabled={!invoiceData?.paymentLink}
                                  onClick={() =>
                                    copyToClipboard(
                                      invoiceData?.paymentLink
                                    )
                                  }>
                                  <FaCopy className="cusotom-icon fs-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </>
                      )}
                    </tr>

                    {/* Remaining payment rows (if > 1) */}
                    {paymentDetails.slice(1).map((payment, idx) => (
                      <tr
                        key={idx}
                        onClick={() => handleTableRowClick(i)}
                        className={`${clickedRowIndex === i ? 'selected-row' : ''}`}>
                        <td>{dateFormatter(payment?.paidOn)}</td>
                        <td>{payment?.trxId}</td>
                        <td>{payment?.paymentMethod}</td>
                        <td>{payment?.paymentAmount}</td>
                        <td>{payment?.paymentAmountUsd}</td>
                        <td>{payment?.paymentGatewayName}</td>
                        <td>{payment?.issuingBankName || 'N/A'}</td>
                        <td>{payment?.bankBinNumber || 'N/A'}</td>
                        <td>{payment?.cardNumber || 'N/A'}</td>
                        <td>
                          {payment?.attachmentPath ? (
                            <button
                              title="Click to see Attachment"
                              className="d-flex gap-2 align-items-center bg-transparent"
                              onClick={() => {
                                setAttachmentModalShow(true);
                                setAttachmentUrl(payment?.attachmentPath);
                              }}>
                              <u>Click to Show</u>
                            </button>
                          ) : (
                            <span>N/A</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                );
              })}
            </tbody>
          </>
        )}
      </Table>

      <AttachmentModal
        modalShow={attachmentModalShow}
        onHide={onHide}
        fileUrl={attachmentUrl}
      />

      {/* Preview Invoice  Modal */}
      {!!invoiceForPreviewId && (
        <InvoicePreview
          open={!!invoiceForPreviewId}
          handleClose={() => {
            setInvoiceForPreviewId(null);
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceForPreviewId}
          invoiceTypeId={invoiceTypeId}
        />
      )}

      {/* invoice Edit */}
      {/* re-issued invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Reissue && !previewType && (
        <EditReIssuedInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
      {/* re-fund invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Refund && !previewType && (
        <EditRefundedInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}

      {!!previewType && (
        <BookingIssueETicketReport
          open={!!previewType}
          handleClose={() => {
            setPreviewType('');
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingId={invoiceBookingId || bookingId}
          previewType={previewType}
          invoiceId={invoiceId}
          invoiceTypeId={invoiceTypeId}
        />
      )}

      {/* custom invoice */}
      {!!invoiceId && invoiceTypeId === InvoiceType.Custom && (
        <EditCustomInvoice
          open={!!invoiceId}
          modalClose={() => {
            setInvoiceId(null);
            setInvoiceTypeId(null);
            setInvoiceBookingId(null);
          }}
          bookingInvoiceId={invoiceId}
          setInvoiceId={setInvoiceId}
          refetchAllInvoices={refetchAllInvoices}
        />
      )}
    </>
  );
};

export default InvoiceRegistryTable;
