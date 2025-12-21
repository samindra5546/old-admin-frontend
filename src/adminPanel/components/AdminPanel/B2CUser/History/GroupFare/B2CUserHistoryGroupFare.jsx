import { useQuery } from '@tanstack/react-query';
import { Modal, Table } from 'react-bootstrap';
import CustomTable from '../../../../../../flight/components/Common/TableComponents/SimpleTableBuilder';
import CustomLoading from '../../../../../../flight/components/SharedLayouts/CustomLoading';
import { handleOnErrorValidationMessage } from '../../../../../../flight/helpers/validationMessageHandler';
import { dateFormatter } from '../../../../../../utilities/dateFormatter';

export default function B2CUserHistoryGroupFare({
  show,
  handleClose,
  bookingId
}) {
  const { data: { data: bookingInfo } = {}, isLoading: bookingInfoLoading } =
    useQuery(
      [`/api/CustomerReport/GetBookingById?BookingId=${bookingId}`, bookingId],
      {
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        cacheTime: 0,
        enabled: Boolean(bookingId),
        onError: (error) => handleOnErrorValidationMessage(error)
      }
    );

  const tableColumns = [
    {
      field: 'claimId',
      headerName: 'SL',
      headerClasses: 'w-5 text-center',
      bodyClasses: 'text-center',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'claimDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'claimAmount'
    },
    {
      field: 'transactionDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentDate',
      renderCell: ({ value }) => dateFormatter(value, true)
    },
    {
      field: 'paymentAmount'
    },
    {
      field: 'paymentSource'
    },
    {
      field: 'paymentGatewayName'
    },
    {
      field: 'transactionReferenceNumber',
      headerName: 'Reference Number'
    },
    {
      field: 'remarks'
    }
  ];
  return (
    <Modal
      show={show}
      onHide={handleClose}
      backdrop="static"
      keyboard={false}
      centered
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title>Group Fare Booking Info</Modal.Title>
      </Modal.Header>

      <Modal.Body className="py-3">
        {bookingInfoLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <div>
            <Table borderless>
              <tbody>
                <tr>
                  <td colSpan={4}>
                    <hr className="my-1" />
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Booking Customer Info</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Customer Name</span> :
                  </td>
                  <td>{bookingInfo?.customerName}</td>
                  <td className="d-flex justify-content-between">
                    <span>Customer Phone</span> :
                  </td>
                  <td>
                    {bookingInfo?.phoneCountryCode}
                    {bookingInfo?.phone}
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Customer Email</span> :
                  </td>
                  <td>{bookingInfo?.email}</td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Booking Info</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Request ID</span> :
                  </td>
                  <td>{bookingInfo?.requestCode}</td>
                  <td className="d-flex justify-content-between">
                    <span>Booking Date</span> :
                  </td>
                  <td>{dateFormatter(bookingInfo?.bookingDate)}</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Request Date</span> :
                  </td>
                  <td>{dateFormatter(bookingInfo?.requestDate)}</td>
                  <td className="d-flex justify-content-between">
                    <span>Travel Type</span> :
                  </td>
                  <td>
                    {bookingInfo?.tripType === 1 ? 'One Way' : 'Round Trip'}
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Journey Date</span> :
                  </td>
                  <td>{dateFormatter(bookingInfo?.journeyDate)}</td>
                  <td className="d-flex justify-content-between">
                    <span>Return Date</span> :
                  </td>
                  <td>{dateFormatter(bookingInfo?.returnDate)}</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>From</span> :
                  </td>
                  <td>{bookingInfo?.originAirportName}</td>
                  <td className="d-flex justify-content-between">
                    <span>To</span> :
                  </td>
                  <td>{bookingInfo?.destinationAirportName}</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Supplier</span> :
                  </td>
                  <td>{bookingInfo?.supplierName}</td>
                  <td className="d-flex justify-content-between">
                    <span>Number Of Travelers :</span> :
                  </td>
                  <td>{bookingInfo?.numberOfTravelers}</td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Service Description</span> :
                  </td>
                  <td
                    colSpan={3}
                    style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    {bookingInfo?.serviceDescription}
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Terms & Conditions</span> :
                  </td>
                  <td
                    colSpan={3}
                    style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    {bookingInfo?.termsAndConditions}
                  </td>
                </tr>
                <tr>
                  <td className="d-flex justify-content-between">
                    <span>Remarks</span> :
                  </td>
                  <td
                    colSpan={3}
                    style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
                    {bookingInfo?.remarks}
                  </td>
                </tr>
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Cabin Class Information</p>
                    </div>
                  </td>
                </tr>
                {bookingInfo?.bookingClassDetails?.map((booking, i) => (
                  <tr key={i + 1}>
                    <td className="d-flex justify-content-between">
                      <span>Class Name</span> :
                    </td>
                    <td>{booking?.cabinClassName}</td>
                    <td className="d-flex justify-content-between">
                      <span>Number Of Tickets</span> :
                    </td>
                    <td>{booking?.numberOfTickets}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={4}>
                    <div>
                      <hr className="my-1" />
                    </div>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Travellers Information</p>
                    </div>
                  </td>
                </tr>
                {bookingInfo?.bookingPassengers?.map((passenger, idx) => (
                  <>
                    <tr>
                      <td colSpan={4}>
                        <h6 className="m-0">
                          <u>{`Traveller ${idx + 1}:`}</u>
                        </h6>
                      </td>
                    </tr>
                    <tr key={passenger.id}>
                      <td className="d-flex justify-content-between">
                        <span>Name</span> :
                      </td>
                      <td>{passenger?.passengerName}</td>
                      <td className="d-flex justify-content-between">
                        <span>Date Of Birth</span> :
                      </td>
                      <td>{dateFormatter(passenger?.dateOfBirth)}</td>
                    </tr>
                    <tr>
                      <td className="d-flex justify-content-between">
                        <span>Nationality</span> :
                      </td>
                      <td>Bangladeshi</td>
                      <td className="d-flex justify-content-between">
                        <span>Passport Number</span> :
                      </td>
                      <td>{passenger?.passportNumber}</td>
                    </tr>
                    <tr>
                      <td className="d-flex justify-content-between">
                        <span>Passport Expiry Date &nbsp;</span> :
                      </td>
                      <td>{dateFormatter(passenger?.passportExpireDate)}</td>
                    </tr>
                    <tr>
                      <td colSpan={4}>
                        <div>
                          <hr className="my-1" />
                        </div>
                      </td>
                    </tr>
                  </>
                ))}
                <tr>
                  <td colSpan={4}>
                    <div className="my-1 passenger-info-header">
                      <p className="m-0">Payment Details</p>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Total Supplier Cost</span> :
                  </td>
                  <td>{bookingInfo?.totalSupplierCost}</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Total Selling Price</span> :
                  </td>
                  <td>{bookingInfo?.totalSellingPrice}</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Total Discount</span> :
                  </td>
                  <td>{bookingInfo?.totalDiscount}</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Net Invoice Amount</span> :
                  </td>
                  <td>
                    {bookingInfo?.totalSellingPrice -
                      bookingInfo?.totalDiscount}
                  </td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Total Paid Amount</span> :
                  </td>
                  <td>{bookingInfo?.totalPaidAmount}</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Total Due Amount</span> :
                  </td>
                  <td>{bookingInfo?.totalDueAmount}</td>
                </tr>
                <tr>
                  <td></td>
                  <td></td>
                  <td className="d-flex justify-content-between">
                    <span>Gross Margin</span> :
                  </td>
                  <td>
                    {bookingInfo?.totalSellingPrice -
                      bookingInfo?.totalSupplierCost -
                      bookingInfo?.totalDiscount}
                  </td>
                </tr>
              </tbody>
            </Table>
            <hr className="my-1" />
            <div className="previous-invoice-registry-table-container">
              <CustomTable
                columns={tableColumns}
                data={bookingInfo?.paymentHistories}
                tableLoading={bookingInfoLoading}
              />
            </div>
          </div>
        )}
      </Modal.Body>
    </Modal>
  );
}
