import { dateFormatter } from '../../../../utilities/dateFormatter';

const ContactInfo = ({ contactInfo = {} }) => {
  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th>User Id</th>
            <th>Name</th>
            <th>Gender</th>
            <th>Date of Birth</th>
            <th>Contact Number</th>
            <th className="w-25">E-mail</th>
          </tr>
          <tr className="data">
            <td>{contactInfo?.bookingUserId || 'N/A'}</td>
            <td>{contactInfo?.bookingUserName || 'N/A'}</td>
            <td>{contactInfo?.bookingUserGender || 'N/A'}</td>
            <td>{dateFormatter(contactInfo?.bookingUserBirthDate) || 'N/A'}</td>
            <td>{contactInfo?.bookingUserPhone || 'N/A'}</td>
            <td>{contactInfo?.bookingUserEmail || 'N/A'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ContactInfo;
