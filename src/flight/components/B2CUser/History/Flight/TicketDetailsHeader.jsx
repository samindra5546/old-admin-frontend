import React from 'react';

const TicketDetailsHeader = ({ text }) => {
  return (
    <div className="my-1 mt-4 passenger-info-header">
      <p className="m-0">{text}</p>
    </div>
  );
};

export default TicketDetailsHeader;
