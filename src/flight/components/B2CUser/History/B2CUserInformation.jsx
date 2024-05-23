import React from 'react';
import { Table } from 'react-bootstrap';
import { dateFormatter } from '../../../../utilities/dateFormatter';

const B2CUserInformation = ({ data }) => {
  return (
    <>
      <h4 className="fs-4 mb-2">Personal Information:</h4>
      <Table responsive className="primary-table-bordered table-container">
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
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="">{data?.firstName ?? 'N/A'}</td>
            <td className="">{data?.lastName ?? 'N/A'}</td>
            <td className="">
              {data?.dateOfBirth ? dateFormatter(data?.dateOfBirth) : 'N/A'}
            </td>
            <td className="">{data?.gender ?? 'N/A'}</td>
            <td className="">{data?.nationality ?? 'N/A'}</td>
            <td className="">{data?.passportNumber ?? 'N/A'}</td>
            <td className="">
              {data?.passportExpiryDate
                ? dateFormatter(data?.passportExpiryDate)
                : 'N/A'}
            </td>
            <td className="">
              {data?.passportImageUrl ? (
                <a
                  href={data?.passportImageUrl}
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
          </tr>
        </tbody>
      </Table>
    </>
  );
};

export default B2CUserInformation;
