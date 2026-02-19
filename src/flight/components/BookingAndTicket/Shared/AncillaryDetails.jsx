import { Fragment } from 'react';
import { convertToTitleCase } from '../../../../utilities/helperUtils';

export default function AncillaryDetails({ ancillaryData = [] }) {
  const ancillaryInfoLength = ancillaryData?.map(
    (info) => info?.ancillaries?.length || 0
  );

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

          {ancillaryData?.length > 0 ? (
            ancillaryData?.map((ancillaryInfo, index) => (
              <Fragment key={index}>
                <tr>
                  <td
                    rowSpan={ancillaryInfoLength[index] + 1}
                    style={{ verticalAlign: 'top' }}>
                    {ancillaryInfo?.bookingPassengerName || ''}
                  </td>

                  <td
                    rowSpan={ancillaryInfoLength[index] + 1}
                    style={{ verticalAlign: 'top' }}>
                    {ancillaryInfo?.bookingPassengerTicket || ''}
                  </td>
                </tr>

                {/* ancillary-Info list */}
                {ancillaryInfo?.ancillaries?.length > 0 ? (
                  ancillaryInfo?.ancillaries?.map((ancillary, ancIdx) => (
                    <tr key={ancIdx}>
                      <td className="align-top">
                        {convertToTitleCase(
                          ancillary?.ancillaryServiceCoverageTypeName
                        )}
                      </td>
                      <td className="align-top">
                        {convertToTitleCase(ancillary?.applicableSegment) ||
                          'N/A'}
                      </td>
                      <td
                        className="align-top"
                        style={{
                          wordBreak: 'break-word',
                          whiteSpace: 'normal'
                        }}>
                        {ancillary?.shortDescription || 'N/A'}
                      </td>
                      <td className="align-top">
                        {ancillary?.statusName || 'N/A'}
                      </td>
                      <td className="align-top">
                        {ancillary?.amount || 'Free'}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td></td>
                    <td colSpan={3} className="text-center text-danger">
                      No Ancillary Found
                    </td>
                  </tr>
                )}
              </Fragment>
            ))
          ) : (
            <td colSpan={6} className="text-center text-danger">
              No Ancillary Found
            </td>
          )}
        </tbody>
      </table>
    </div>
  );
}
