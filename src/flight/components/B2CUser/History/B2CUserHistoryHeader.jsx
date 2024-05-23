import React from 'react';
import { Table } from 'react-bootstrap';
import customerImg from '../../../../images/contacts/5.jpg';
import {
  dateFormatter,
  timeFormatter
} from '../../../../utilities/dateFormatter';

const B2CUserHistoryHeader = ({ data }) => {
  return (
    <div className="row ">
      <div className="col-lg-3 d-flex align-items-center justify-content-center">
        <img
          src={data?.userImageUrl || customerImg}
          alt=""
          height={'120'}
          width={'120'}
          className="rounded-circle"
          style={{ objectFit: 'cover' }}
        />
      </div>
      <div className="col-lg-9">
        <div>
          <div className="d-flex aligns-items-center justify-content-between mb-2">
            <h3 className="m-0">
              {data?.firstName} {data?.lastName}
            </h3>
          </div>
          <Table responsive className="primary-table-bordered  table-container">
            <thead className="table-light">
              <tr>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Email
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Primary Phone
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Secondary Phone
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Customer ID
                </th>
                <th scope="col" className="fs-6 text-uppercase py-1">
                  Account created on
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="">{data?.email ?? 'N/A'}</td>
                <td className="">
                  {data?.phone ? (
                    <>
                      {data?.phoneCountryCode} {data?.phone}
                    </>
                  ) : (
                    'N/A'
                  )}
                </td>
                <td className="">{data.secondaryPhone ?? 'N/A'}</td>
                <td className="">{data?.customerId ?? 'N/A'}</td>
                <td className="">
                  {data?.createDate ? (
                    <>
                      {dateFormatter(data?.createDate)} <span> - </span>
                      {timeFormatter(data?.createDate)}
                    </>
                  ) : (
                    'N/A'
                  )}
                </td>
              </tr>
            </tbody>
          </Table>
        </div>
      </div>
    </div>
  );
};

export default B2CUserHistoryHeader;
