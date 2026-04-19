import { Fragment } from 'react';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

export default function AddonDetails({ addonsData = [] }) {
  const addOnsInfoLength = addonsData?.map((info) => info?.addons?.length || 0);

  return (
    <div className="table-responsive">
      <table className="table table-borderless table-information">
        <tbody>
          <tr className="title">
            <th style={{ width: '180px' }}>Name</th>
            <th style={{ width: '160px' }}>Ticket Number</th>
            <th style={{ width: '160px' }}>Type</th>
            <th style={{ width: '160px' }}>Itinerary</th>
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
                      <td className="align-top">
                        {convertToTitleCase(addOn?.applicableSegment) || 'N/A'}
                      </td>
                      <td
                        className="align-top"
                        style={{
                          wordBreak: 'break-word',
                          whiteSpace: 'normal'
                        }}>
                        {addOn?.shortDescription || 'N/A'}
                        {addOn?.addOnTypeName === 'Seat' && addOn?.code
                          ? ` (${addOn.code})`
                          : ''}
                      </td>
                      <td className="align-top">
                        {addOn?.statusName || 'N/A'}
                      </td>
                      <td className="align-top">{addOn?.amount || 'Free'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td></td>
                    <td colSpan={3} className="text-center text-danger">
                      No Addon Details Found
                    </td>
                  </tr>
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

