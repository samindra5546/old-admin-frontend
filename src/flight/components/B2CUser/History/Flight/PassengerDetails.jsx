import { prettyDateTime } from "../../../../../utilities/dateFormatter";


const PassengerDetails = ({ passengers = [] }) => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>Name</th>
            <th>Type</th>
            <th>Contact Number</th>
            <th>E-mail</th>
            <th>E-ticket Number</th>
            <th>Ticket Issue Date</th>
          </tr>
          {passengers?.map((passenger) => {
            return (
              <tr className="data" key={passenger?.id}>
                <td>{passenger?.name || 'N/A'}</td>
                <td>{passenger?.type || 'N/A'}</td>
                <td>{passenger?.phone || 'N/A'}</td>
                <td>{passenger?.email || 'N/A'}</td>
                <td>{passenger?.eTicketNumber || 'N/A'}</td>
                <td>
                  {passenger?.ticketIssueDate
                    ? prettyDateTime(passenger?.ticketIssueDate)
                    : 'N/A'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PassengerDetails;
