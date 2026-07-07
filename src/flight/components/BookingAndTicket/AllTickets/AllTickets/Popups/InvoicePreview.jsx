import { useQuery } from '@tanstack/react-query';
import { Modal } from 'react-bootstrap';
import { prettyDateTime } from '../../../../../../utilities/dateFormatter';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import { notifyError } from '../../../../SharedLayouts/Toaster';

const InvoicePreview = ({
  open = false,
  handleClose = console.log,
  bookingInvoiceId = null,
  invoiceTypeId = null
}) => {
  let invoiceTypeLabel;

  if (invoiceTypeId === 2) {
    invoiceTypeLabel = 'Reissue';
  } else if (invoiceTypeId === 3) {
    invoiceTypeLabel = 'Refund';
  } else if (invoiceTypeId === 5) {
    invoiceTypeLabel = 'Payment Reversal';
  } else if (invoiceTypeId === 6) {
    invoiceTypeLabel = 'Add Ons';
  } else if (invoiceTypeId === 7) {
    invoiceTypeLabel = 'Add Ons Refund';
  } else if (invoiceTypeId === 8) {
    invoiceTypeLabel = 'Ancillary';
  } else if (invoiceTypeId === 9) {
    invoiceTypeLabel = 'Ancillary Refund';
  } else {
    invoiceTypeLabel = null;
  }

  const {
    isLoading: reissueInvoiceDataLoading,
    data: { data: reIssueInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForReissueByPassengerForView/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 2),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const filteredReissueInvoiceData = {
    ...reIssueInvoiceData,
    passengersInfo: reIssueInvoiceData?.passengersInfo?.filter(
      (passenger) => passenger.isChecked
    )
  };

  filteredReissueInvoiceData?.passengersInfo?.sort(
    (a, b) => a?.passengerTypeId - b?.passengerTypeId
  );

  // Refund
  const {
    isLoading: refundInvoiceDataLoading,
    data: { data: refundInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForRefundByPassengerForView/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 3),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const filteredRefundInvoiceData = {
    ...refundInvoiceData,
    passengersInfo: refundInvoiceData?.passengersInfo?.filter(
      (passenger) => passenger.isChecked
    )
  };

  filteredRefundInvoiceData?.passengersInfo?.sort(
    (a, b) => a?.passengerTypeId - b?.passengerTypeId
  );

  // payment Reversel
  const {
    isLoading: paymentReverseInvoiceDataLoading,
    data: { data: paymentReverseInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForPaymentReversalByInvoiceId/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 5),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const {
    isLoading: addOnsRefundInvoiceDataLoading,
    data: { data: addOnsRefundInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForAddonsRefundByInvoiceId/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 6 || invoiceTypeId === 7),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const {
    isLoading: ancillaryRefundInvoiceDataLoading,
    data: { data: ancillaryRefundInvoiceData = {} } = {}
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInfoForAncillaryLoungeRefundByInvoiceId/${parseInt(bookingInvoiceId)}`,
      bookingInvoiceId
    ],
    {
      enabled: Boolean(bookingInvoiceId) && Boolean(invoiceTypeId === 8 || invoiceTypeId === 9),
      onError: ({ response }) => {
        if (response.data.message) {
          notifyError(response.data.message);
        }
      }
    }
  );

  const filteredAddOnsRefundInvoiceData = {
    ...addOnsRefundInvoiceData,
    passengersInfo: addOnsRefundInvoiceData?.passengersInfo?.filter(
      (passenger) => passenger.isChecked
    )
  };

  const filteredAncillaryRefundInvoiceData = {
    ...ancillaryRefundInvoiceData,
    passengersInfo: ancillaryRefundInvoiceData?.passengerList?.filter(
      (passenger) => passenger.isChecked
    )
  };

  const renderContent = () => {
    if (!invoiceTypeId) {
      return;
    }

    if (invoiceTypeId === 2 && reissueInvoiceDataLoading) {
      return <CustomLoading />;
    }
    if (invoiceTypeId === 3 && refundInvoiceDataLoading) {
      return <CustomLoading />;
    }
    if (invoiceTypeId === 5 && paymentReverseInvoiceDataLoading) {
      return <CustomLoading />;
    }
    if ((invoiceTypeId === 6 || invoiceTypeId === 7) && addOnsRefundInvoiceDataLoading) {
      return <CustomLoading />;
    }
    if ((invoiceTypeId === 8 || invoiceTypeId === 9) && ancillaryRefundInvoiceDataLoading) {
      return <CustomLoading />;
    }

    if (invoiceTypeId === 2 && !filteredReissueInvoiceData.bookingDate) {
      return (
        <div className="alert alert-warning text-center" role="alert">
          No Data Found!
        </div>
      );
    }
    if (invoiceTypeId === 3 && !filteredRefundInvoiceData.bookingDate) {
      return (
        <div className="alert alert-warning text-center" role="alert">
          No Data Found!
        </div>
      );
    }
    if (invoiceTypeId === 5 && !paymentReverseInvoiceData.bookingDate) {
      return (
        <div className="alert alert-warning text-center" role="alert">
          No Data Found!
        </div>
      );
    }
    if ((invoiceTypeId === 6 || invoiceTypeId === 7) && !addOnsRefundInvoiceData.bookingDate) {
      return (
        <div className="alert alert-warning text-center" role="alert">
          No Data Found!
        </div>
      );
    }
    if ((invoiceTypeId === 8 || invoiceTypeId === 9) && !ancillaryRefundInvoiceData.bookingDate) {
      return (
        <div className="alert alert-warning text-center" role="alert">
          No Data Found!
        </div>
      );
    }

    if (invoiceTypeId === 2) {
      return (
        <div>
          <div className="table-responsive my-2">
            <table className="table table-information table-borderless">
              <thead className="d-none">
                <tr>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="fw-bold">Booking Date: </span>
                    {prettyDateTime(filteredReissueInvoiceData.bookingDate)}
                  </td>
                  <td>
                    <span className="fw-bold">PNR: </span>
                    {filteredReissueInvoiceData.pnr ?? 'N/A'}
                  </td>
                  <td className="text-end">
                    <span className="fw-bold">Airline PNR: </span>
                    {filteredReissueInvoiceData.airlinePNR ?? 'N/A'}
                  </td>
                  <td className="text-end">
                    <span className="fw-bold">Quotation Expire Time: </span>
                    {prettyDateTime(
                      filteredReissueInvoiceData.quotationExpireTime,
                      true
                    ) || 'N/A'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="table-responsive">
            <table className="table table-information table-borderless">
              <tbody className="title fw-bold">
                <tr>
                  <td>SL</td>
                  <td className="d-none">bookingPassengerId</td>
                  <td className="d-none">bookingInvoicePassengerDetailId</td>
                  <td>Ticket Number</td>
                  <td>Pax Name</td>
                  <td>Pax Type</td>
                  <td className="text-end">Increase Base</td>
                  <td className="text-end">Increase Tax</td>
                  <td className="text-end">Exempt AIT Tax</td>
                  <td className="text-end">Increase Markup</td>
                  <td className="text-end">Re-issue Penalty</td>
                  <td className="text-end">Service Charge</td>
                  <td className="text-end">Total</td>
                </tr>
              </tbody>
              <tbody>
                {filteredReissueInvoiceData?.passengersInfo?.map((_, index) => (
                  <tr key={index + 1}>
                    <td>{index + 1}</td>
                    <td>
                      {filteredReissueInvoiceData?.passengersInfo[index]
                        ?.ticketNumber ?? 'N/A'}
                    </td>
                    <td>
                      {
                        filteredReissueInvoiceData?.passengersInfo[index]
                          ?.passengerName
                      }
                    </td>
                    <td>
                      {
                        filteredReissueInvoiceData?.passengersInfo[index]
                          ?.passengerTypeName
                      }
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].increasedBasePurchasePrice?.toLocaleString('en-IN') ??
                        0}
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].increasedTaxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].exemptAITTax?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].increasedMarkupAmount?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].reissuePenalty?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].serviceCharge?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredReissueInvoiceData.passengersInfo[
                        index
                      ].total?.toLocaleString('en-IN') ?? 0}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={8}></td>
                  <td className="fw-bold" colSpan={2}>
                    Sub Total
                  </td>
                  <td className="text-end fw-bold">
                    {filteredReissueInvoiceData?.subTotal?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                <tr>
                  <td colSpan={8}></td>
                  <td className="fw-bold" colSpan={2}>
                    Convenience Fee
                    {`(${filteredReissueInvoiceData.convenienceFeeRate}%)(+)`}
                  </td>
                  <td className="text-end fw-bold">
                    {filteredReissueInvoiceData.convenienceFeeAmount?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                <tr>
                  <td colSpan={8}></td>
                  <td className="fw-bold" colSpan={2}>
                    Grand Total
                  </td>
                  <td className="text-end fw-bold">
                    {filteredReissueInvoiceData?.grandTotal?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                {!!filteredReissueInvoiceData?.isUsdPayment && (
                  <>
                    <tr>
                      <td colSpan={8}></td>
                      <td className="fw-bold" colSpan={2}>
                        USD Rate
                      </td>
                      <td className="text-end fw-bold">
                        {filteredReissueInvoiceData?.usdSellingRate?.toLocaleString(
                          'en-IN'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={8}></td>
                      <td className="fw-bold">Amount in USD</td>
                      <td className="text-end fw-bold" colSpan={2}>
                        {filteredReissueInvoiceData?.grandTotalUsd?.toLocaleString(
                          'en-IN'
                        )}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
          <p>Remarks: {filteredReissueInvoiceData?.remarks || 'N/A'}</p>
          <p className="text-red">
            Total = Increase Base + Increase Tax + Increase Markup + Reissue
            Penalty + Service Charge <br />
            Grand Total = Sub Total + Convenience Fee
            <br />
            Increased Markup will be calculated based on &quot;Booking Original
            Base Price&quot; and &quot;Original Markup&quot;
          </p>
        </div>
      );
    }

    if (invoiceTypeId === 3) {
      return (
        <div>
          <div className="table-responsive my-2">
            <table className="table table-information table-borderless">
              <thead className="d-none">
                <tr>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="fw-bold">Booking Date: </span>
                    {prettyDateTime(filteredRefundInvoiceData.bookingDate)}
                  </td>
                  <td>
                    <span className="fw-bold">PNR: </span>
                    {filteredRefundInvoiceData.pnr ?? 'N/A'}
                  </td>
                  <td className="text-end">
                    <span className="fw-bold">Airline PNR: </span>
                    {filteredRefundInvoiceData.airlinePNR ?? 'N/A'}
                  </td>
                  <td className="text-end">
                    <span className="fw-bold">Quotation Expire Time: </span>
                    {prettyDateTime(
                      filteredRefundInvoiceData.quotationExpireTime,
                      true
                    ) || 'N/A'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="table-responsive">
            <table className="table table-information table-borderless">
              <tbody className="title fw-bold">
                <tr>
                  <td>SL</td>
                  <td className="d-none">bookingPassengerId</td>
                  <td className="d-none">bookingInvoicePassengerDetailId</td>
                  <td>Ticket Number</td>
                  <td>Pax Name</td>
                  <td>Pax Type</td>
                  <td className="text-end">Base Fare</td>
                  <td className="text-end">Tax</td>
                  <td className="text-end">Markup</td>
                  <td className="text-end">Discount</td>
                  <td className="text-end">Refund Penalty</td>
                  <td className="text-end">Service Charge</td>
                  <td className="text-end">Total</td>
                </tr>
              </tbody>
              <tbody>
                {filteredRefundInvoiceData?.passengersInfo?.map((_, index) => (
                  <tr key={index + 1}>
                    <td>{index + 1}</td>
                    <td>
                      {filteredRefundInvoiceData?.passengersInfo[index]
                        ?.ticketNumber ?? 'N/A'}
                    </td>
                    <td>
                      {
                        filteredRefundInvoiceData?.passengersInfo[index]
                          ?.passengerName
                      }
                    </td>
                    <td>
                      {
                        filteredRefundInvoiceData?.passengersInfo[index]
                          ?.passengerTypeName
                      }
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].basePurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].taxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].markup?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].discount?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].refundPenalty?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].serviceCharge?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {filteredRefundInvoiceData.passengersInfo[
                        index
                      ].total?.toLocaleString('en-IN') ?? 0}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={10} style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={8}></td>
                  <td className="fw-bold" colSpan={2}>
                    Sub Total
                  </td>
                  <td className="text-end fw-bold">
                    {filteredRefundInvoiceData?.subTotal?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                <tr>
                  <td colSpan={8}></td>
                  <td className="fw-bold" colSpan={2}>
                    Convenience Fee
                    {`(${filteredRefundInvoiceData.convenienceFeeRate}%)(-)`}
                  </td>
                  <td className="text-end fw-bold">
                    {filteredRefundInvoiceData.convenienceFeeAmount?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                <tr>
                  <td colSpan={8}></td>
                  <td className="fw-bold" colSpan={2}>
                    Refund Amount
                  </td>
                  <td className="text-end fw-bold">
                    {filteredRefundInvoiceData?.grandTotal?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                {!!filteredRefundInvoiceData?.isUsdPayment && (
                  <>
                    <tr>
                      <td colSpan={8}></td>
                      <td className="fw-bold" colSpan={2}>
                        USD Rate
                      </td>
                      <td className="text-end fw-bold">
                        {filteredRefundInvoiceData?.usdSellingRate?.toLocaleString(
                          'en-IN'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={8}></td>
                      <td className="fw-bold">Amount in USD</td>
                      <td className="text-end fw-bold" colSpan={2}>
                        {filteredRefundInvoiceData?.grandTotalUsd?.toLocaleString(
                          'en-IN'
                        )}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
          <p>Remarks: {filteredRefundInvoiceData?.remarks || 'N/A'}</p>
          <p className="text-red">
            Total = Base Fare + Tax + Markup - Discount - Refund Penalty -
            Service Charge <br />
            Refund Amount = Sub Total - Convenience Fee
          </p>
        </div>
      );
    }

    if (invoiceTypeId === 5) {
      return (
        <div>
          <div className="table-responsive my-2">
            <table className="table table-information table-borderless">
              <thead className="d-none">
                <tr>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="fw-bold">Booking Date: </span>
                    {prettyDateTime(paymentReverseInvoiceData.bookingDate)}
                  </td>
                  <td>
                    <span className="fw-bold">PNR: </span>
                    {paymentReverseInvoiceData.pnr ?? 'N/A'}
                  </td>
                  <td className="text-end">
                    <span className="fw-bold">Airline PNR: </span>
                    {paymentReverseInvoiceData.airlinePNR ?? 'N/A'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="table-responsive">
            <table className="table table-information table-borderless">
              <tbody className="title fw-bold">
                <tr>
                  <td>SL</td>
                  <td className="d-none">bookingPassengerId</td>
                  <td className="d-none">bookingInvoicePassengerDetailId</td>
                  <td>Ticket Number</td>
                  <td>Pax Name</td>
                  <td>Pax Type</td>
                  <td className="text-end">Customer Receivable Amount </td>
                  <td className="text-end">Service Charge</td>
                  <td className="text-end">Total</td>
                </tr>
              </tbody>
              <tbody>
                {paymentReverseInvoiceData?.passengersInfo?.map((_, index) => (
                  <tr key={index + 1}>
                    <td>{index + 1}</td>
                    <td>
                      {paymentReverseInvoiceData?.passengersInfo[index]
                        ?.ticketNumber ?? 'N/A'}
                    </td>
                    <td>
                      {
                        paymentReverseInvoiceData?.passengersInfo[index]
                          ?.passengerName
                      }
                    </td>
                    <td>
                      {
                        paymentReverseInvoiceData?.passengersInfo[index]
                          ?.passengerTypeName
                      }
                    </td>
                    <td className="text-end">
                      {paymentReverseInvoiceData.passengersInfo[
                        index
                      ].customerReceivableAmount?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {paymentReverseInvoiceData.passengersInfo[
                        index
                      ].serviceCharge?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-end">
                      {paymentReverseInvoiceData.passengersInfo[
                        index
                      ].totalAmount?.toLocaleString('en-IN') ?? 0}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={7} style={{ height: '40px' }}></td>
                </tr>
                <tr>
                  <td colSpan={5}></td>
                  <td className="fw-bold">Refund Amount</td>
                  <td className="text-end fw-bold">
                    {paymentReverseInvoiceData?.grandTotal?.toLocaleString(
                      'en-IN'
                    )}
                  </td>
                </tr>
                {!!paymentReverseInvoiceData?.isUsdPayment && (
                  <>
                    <tr>
                      <td colSpan={5}></td>
                      <td className="fw-bold">USD Rate</td>
                      <td className="text-end fw-bold">
                        {paymentReverseInvoiceData?.usdSellingRate?.toLocaleString(
                          'en-IN'
                        )}
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={5}></td>
                      <td className="fw-bold">Amount in USD</td>
                      <td className="text-end fw-bold">
                        {paymentReverseInvoiceData?.grandTotalUsd?.toLocaleString(
                          'en-IN'
                        )}
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
          <p>Remarks: {paymentReverseInvoiceData?.remarks || 'N/A'}</p>
          <p className="text-red">
            * Refund Amount = Customer Receivable Amount - Service Charge
          </p>
        </div>
      );
    }

    if (invoiceTypeId === 6 || invoiceTypeId === 7) {
      return <CommonInvoiceViewTable data={filteredAddOnsRefundInvoiceData} label="Add Ons" />;
    }

    if (invoiceTypeId === 8 || invoiceTypeId === 9) {
      return <CommonInvoiceViewTable data={filteredAncillaryRefundInvoiceData} label="Ancillary" />;
    }
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="preview-invoice"
      centered
      backdrop="static"
      dialogClassName="custom-modal-width"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title id="preview-invoice" className="m-0 p-0">
          {invoiceTypeLabel} Invoice
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="m-0 p-0">
        <div className="p-4">{renderContent()}</div>
      </Modal.Body>
    </Modal>
  );
};

// common table for invoice preview
const CommonInvoiceViewTable = ({
  data,
  label = 'Table',
  totalLabel = 'Total Refund Amount',
}) => {
  const passengers = data?.passengersInfo ?? [];

const formatAmount = (amount) => {
  return Number(amount || 0).toLocaleString('en-IN');
};

  return (
    <div>
      {/* Booking Information */}
      <div className="table-responsive my-2">
        <table className="table table-information table-borderless">
          <thead className="d-none">
            <tr>
              <th>Booking Information</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>
                <span className="fw-bold">Booking Date: </span>
                {data?.bookingDate ? prettyDateTime(data.bookingDate) : 'N/A'}
              </td>

              <td>
                <span className="fw-bold">PNR: </span>
                {data?.pnr ?? 'N/A'}
              </td>

              <td className="text-end">
                <span className="fw-bold">Airline PNR: </span>
                {data?.airlinePNR ?? 'N/A'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Passenger / Refund Details */}
      <div className="table-responsive">
        <table className="table table-information table-borderless table-fixed">
          <thead className="title fw-bold">
            <tr>
              <th>SL</th>
              <th>Ticket Number</th>
              <th>Pax Name</th>
              <th>Pax Type</th>
              <th>{label}</th>
              <th className="text-end">Purchase Price</th>
              <th className="text-end">Refund Amount</th>
            </tr>
          </thead>

          <tbody>
            {passengers.length > 0 ? (
              passengers.map((passenger, index) => (
                <tr
                  key={
                    passenger?.bookingPassengerId ||
                    passenger?.ticketNumber ||
                    index
                  }
                >
                  <td>{index + 1}</td>

                  <td>{passenger?.ticketNumber ?? 'N/A'}</td>

                  <td>{passenger?.passengerName ?? 'N/A'}</td>

                  <td>{(passenger?.passengerTypeName || passenger?.passengerType) ?? 'N/A'}</td>

                  <td>
                    {(passenger?.addOnTypeName || passenger?.ancillaryName)
                      ? convertToTitleCase(passenger.addOnTypeName || passenger.ancillaryName)
                      : 'N/A'}
                  </td>

                  <td className="text-end">
                    {formatAmount(passenger?.amount)}
                  </td>

                  <td className="text-end">
                    {formatAmount(passenger?.refundAmount)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center">
                  No passenger information found.
                </td>
              </tr>
            )}

            <tr>
              <td colSpan={7} style={{ height: '40px' }} />
            </tr>

            <tr>
              <td colSpan={5} />
              <td className="fw-bold">{totalLabel}</td>
              <td className="text-end fw-bold">
                {formatAmount(data?.subTotal)}
              </td>
            </tr>

            {data?.isUsdPayment && (
              <>
                <tr>
                  <td colSpan={5} />
                  <td className="fw-bold">USD Rate</td>
                  <td className="text-end fw-bold">
                    {formatAmount(data?.usdSellingRate)}
                  </td>
                </tr>

                <tr>
                  <td colSpan={5} />
                  <td className="fw-bold">Amount in USD</td>
                  <td className="text-end fw-bold">
                    {formatAmount(data?.grandTotalUsd)}
                  </td>
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>

      <p>
        <span className="fw-bold">Remarks: </span>
        {data?.remarks?.trim() || 'N/A'}
      </p>
    </div>
  );
};

export default InvoicePreview;
