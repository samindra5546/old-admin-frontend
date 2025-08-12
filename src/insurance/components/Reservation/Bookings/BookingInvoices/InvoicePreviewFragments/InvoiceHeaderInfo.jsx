import moment from 'moment';
import React from 'react';
import {
  FaDiceD20,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt
} from 'react-icons/fa';
import BrandLogo from '../../../../../../images/logo/logo-full.svg';

const InvoiceHeaderInfo = ({ invoiceData = {} }) => {
  return (
    <div className="row">
      <div className="col-md-4 px-4">
        <div className="pb-1">
          <img src={BrandLogo} alt="brand-logo" />
        </div>
        <div className="mt-3 header-left-text">
          <p className="mb-0">
            <b>
              Request Date
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            </b>{' '}
            {moment(invoiceData?.generatedOn).format('ddd, DD MMM, YYYY')}
          </p>
          <p className="mb-0">
            <b>
              Last updated
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            </b>{' '}
            {moment(invoiceData?.generatedOn).format('ddd, DD MMM, YYYY')}
          </p>
        </div>
      </div>
      <div className="col-md-4">
        <h2 className="text-center mt-3 text-accent">Service Details</h2>
      </div>
      <div className="col-md-4 header-right-text">
        <p className="fw-bold margin-bottom">
          <FaDiceD20 /> &nbsp;&nbsp;FirstTrip Ltd
        </p>
        <p className="fw-bold margin-bottom">
          <FaMapMarkerAlt />
          &nbsp;&nbsp;Sharif Plaza (Level-3), 39 Kemal Ataturk Avenue, Banani,
          Dhaka 1213
        </p>
        <p className="fw-bold margin-bottom">
          <FaPhoneAlt /> 01777707577
        </p>
        <p className="fw-bold margin-bottom">
          <FaEnvelope /> &nbsp;&nbsp;reservation@firsttrip.com
        </p>
        <p className="mt-3 mb-0 fw-bold">
          <b>
            Request ID:
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
          </b>{' '}
          INVFLA2307070068
        </p>
      </div>
    </div>
  );
};

export default InvoiceHeaderInfo;
