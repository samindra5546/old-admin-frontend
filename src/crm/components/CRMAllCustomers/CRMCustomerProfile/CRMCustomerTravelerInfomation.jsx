import React from 'react';
import { Table } from 'react-bootstrap';
import { dateFormatter } from '../../../../utilities/dateFormatter';

const CRMCustomerTravelerInfomation = ({ data = [] }) => {
  return (
    <div>
      <h4 className="fs-4 mb-2">Travelers Information:</h4>
      <Table responsive className="primary-table-bordered  table-container">
        <thead className="table-light">
          <tr>
            <th scope="col" className="fs-6 text-uppercase py-1">
              First Name
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Last Name
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Date of Birth
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Gender
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Email
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Phone
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Nationality
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Passport Number
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Passport Expiry
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Passport Image
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Saved?
            </th>
            <th scope="col" className="fs-6 text-uppercase py-1">
              Customer?
            </th>
          </tr>
        </thead>
        {data.length > 0 ? (
          <tbody>
            {data.map((item, index) => {
              return (
                <tr key={index + 1}>
                  <td>{item?.firstName ?? 'N/A'}</td>
                  <td>{item?.lastName ?? 'N/A'}</td>
                  <td>{dateFormatter(item?.dateOfBirth)}</td>
                  <td>{item?.gender ?? 'N/A'}</td>
                  <td>{item?.email ?? 'N/A'}</td>
                  <td>{item?.phoneNumber ?? 'N/A'}</td>
                  <td>{item?.nationality ?? 'N/A'}</td>
                  <td>{item?.passportNumber ?? 'N/A'}</td>
                  <td className="">
                    {item?.passportExpiryDate
                      ? dateFormatter(item?.passportExpiryDate)
                      : 'N/A'}
                  </td>
                  <td className="">
                    {item?.passportFileUrl ? (
                      <a
                        href={item?.passportFileUrl}
                        target="_blank"
                        className="d-flex gap-2 align-items-center"
                        rel="noreferrer">
                        View Image
                        <i className="fa-solid fa-arrow-up-right-from-square"></i>
                      </a>
                    ) : (
                      'N/A'
                    )}
                  </td>

                  <td>
                    {item?.isCustomer ? (
                      <div className="d-flex ">
                        {item?.isSaved === true ? (
                          <div className="d-flex align-items-center">
                            <i className="fa fa-circle text-success me-1"></i>{' '}
                            Yes
                          </div>
                        ) : (
                          <div className="d-flex align-items-center">
                            <i className="fa fa-circle text-danger me-1"></i> No
                          </div>
                        )}
                      </div>
                    ) : (
                      'N/A'
                    )}
                  </td>
                  <td>
                    {item?.isCustomer ? (
                      <div className="d-flex ">
                        {item?.isCustomer === true ? (
                          <div className="d-flex align-items-center">
                            <i className="fa fa-circle text-success me-1"></i>{' '}
                            Yes
                          </div>
                        ) : (
                          <div className="d-flex align-items-center">
                            <i className="fa fa-circle text-danger me-1"></i> No
                          </div>
                        )}
                      </div>
                    ) : (
                      'N/A'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        ) : (
          <tbody>
            <tr>
              <td colSpan={99} className="text-center py-2">
                <div className="text-primary fs-6">No data available.</div>
              </td>
            </tr>
          </tbody>
        )}
      </Table>
    </div>
  );
};

export default CRMCustomerTravelerInfomation;
