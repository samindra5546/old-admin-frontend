import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Button, Modal } from 'react-bootstrap';
import TicketBookingInfo from './TicketBookingInfo';
import FareDetails from './FareDetails';
import PassengerDetails from './PassengerDetails';
import CustomLoading from '../../../SharedLayouts/CustomLoading';
import FlightDetails from './FlightDetails';
import InvoiceRegistryTable from './InvoiceRegistryTable';

const TicketHistoryDetailsPopup = ({ show, handleClose, ticketBookingId }) => {
  // getting Ticket histoy details data
  const { data: { data: ticketHistoryDetailsData = {} } = {}, isLoading } =
    useQuery([`/api/Booking/BookingTreeHistoryDetail/${ticketBookingId}`], {
      enabled: !!ticketBookingId,
      cacheTime: 0
    });

  return (
    <>
      <Modal
        show={show}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
        centered={'center'}
        size="xl">
        <Modal.Header closeButton className=" px-4">
          <Modal.Title>Ticket History</Modal.Title>
        </Modal.Header>
        {isLoading ? (
          <CustomLoading fullscreen={true} />
        ) : (
          <Modal.Body className="py-2 px-4">
            <div className="mb-3 passenger-info-header">
              <p className="my-1 text-uppercase">Ticket Booking Info</p>
              <TicketBookingInfo bookingInfo={ticketHistoryDetailsData} />
            </div>
            <div className="mb-3 passenger-info-header">
              <p className="my-1 text-uppercase">Passengers Info</p>
              <PassengerDetails
                passengers={
                  ticketHistoryDetailsData?.eTicketHistoryPassengerInfo
                }
              />
            </div>
            <div className="mb-3 passenger-info-header">
              <p className="my-1 text-uppercase">Flight Details</p>
              <FlightDetails
                flights={ticketHistoryDetailsData?.eTicketHistoryFlightDetails}
                currentTicket={false}
                bookingId={ticketHistoryDetailsData?.bookingId}
              />
            </div>
            <div className=" passenger-info-header">
              <p className="my-1 text-uppercase">Fare Details</p>
              <FareDetails ticket={ticketHistoryDetailsData} />
            </div>
            <div className=" passenger-info-header">
              <p className="my-1 text-uppercase">Invoice List</p>
              <div className="previous-invoice-registry-table-container">
                <InvoiceRegistryTable
                  allInvoices={
                    ticketHistoryDetailsData?.eTicketHistoryInvoiceRegistries
                  }
                  bookingId={ticketHistoryDetailsData?.bookingId}
                />
              </div>
            </div>
          </Modal.Body>
        )}
        <Modal.Footer className="py-2 px-3">
          <Button
            variant="danger"
            onClick={() => {
              handleClose();
            }}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default TicketHistoryDetailsPopup;

