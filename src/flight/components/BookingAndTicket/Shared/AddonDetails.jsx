import { Fragment } from 'react';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

export default function AddonDetails({ addonsData = [] }) {
<<<<<<< HEAD
  const addOnsInfoWithUniquePassengerNames = addonsData
    ?.reduce((addOns, item) => {
      const {
        addOnType,
        bookingPassengerName,
        bookingPassengerTicket,
        addOnTypeName,
        amount,
        shortDescription,
        statusName,
        code,
        ...rest
      } = item;

      if (!bookingPassengerName) return addOns;

      let passenger = addOns?.find(
        (p) => p?.bookingPassengerName === bookingPassengerName
      );

      if (!passenger) {
        passenger = {
          addOnTypes: [],
          bookingPassengerName,
          bookingPassengerTicket,
          addOns: [],
          amounts: [],
          shortDescriptions: [],
          statuses: [],
          ...rest
        };
        addOns?.push(passenger);
      }

      passenger?.addOnTypes?.push(addOnType);
      passenger?.addOns?.push(convertToTitleCase(addOnTypeName) ?? 'N/A');
      passenger?.amounts?.push(amount ?? '');
      passenger?.shortDescriptions?.push(
        addOnType === 5 ? (code ?? '') : (shortDescription ?? '')
      );
      passenger?.statuses?.push(statusName ?? '');
      return addOns;
    }, [])
    ?.sort((a, b) =>
      (a.passengerType || '').localeCompare(b.passengerType || '')
    )
    ?.sort((a, b) =>
      (a.bookingPassengerId?.toString() || '').localeCompare(
        b.bookingPassengerId || ''
      )
    );

  // Original Ticket
=======
  const addOnsInfoLength = addonsData?.map((info) => info?.addons?.length || 0);
>>>>>>> development

  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={{ width: '180px' }}>Name</th>
            <th style={{ width: '160px' }}>Ticket Number</th>
            <th style={{ width: '160px' }}>Type</th>
            <th style={{ wordBreak: 'break-word', whiteSpace: 'normal' }}>
              Description
            </th>
            <th style={{ width: '100px' }}>Status</th>
            <th style={{ width: '70px' }}>Price</th>
          </tr>

          {addonsData?.length > 0 ? (
            addonsData?.map((addOnInfo, index) => (
              <Fragment key={index}>
                <tr>
                  <td
                    rowSpan={addOnsInfoLength[index] + 1}
                    style={{ verticalAlign: 'top' }}>
                    {addOnInfo?.bookingPassengerName || ''}
                  </td>

                  <td
                    rowSpan={addOnsInfoLength[index] + 1}
                    style={{ verticalAlign: 'top' }}>
                    {addOnInfo?.bookingPassengerTicket || ''}
                  </td>
                </tr>

                {/* addon-Info list */}
                {addOnInfo?.addons?.length > 0 ? (
                  addOnInfo?.addons?.map((addOn, addOnIndex) => (
                    <tr key={addOnIndex}>
                      <td className="align-top">
                        {convertToTitleCase(addOn?.addOnTypeName) || 'N/A'}
                      </td>
                      <td
                        className="align-top"
                        style={{
                          wordBreak: 'break-word',
                          whiteSpace: 'normal'
                        }}>
                        {addOn?.addOnType === 5 || addOn?.addOnType === 6
                          ? addOn?.code || ''
                          : addOn?.shortDescription || 'N/A'}
                      </td>
                      <td className="align-top">
                        {addOn?.statusName || 'N/A'}
                      </td>
                      <td className="align-top">{addOn?.amount || 'Free'}</td>
                    </tr>
                  ))
                ) : (
                  <td colSpan={3} className="text-center text-danger">
                    No Addon Details Found
                  </td>
                )}
              </Fragment>
            ))
          ) : (
            <td colSpan={6} className="text-center text-danger">
              No Addons Found
            </td>
          )}
        </tbody>
      </table>
    </div>
  );
}
