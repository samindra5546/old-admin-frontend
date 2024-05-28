import React, { useEffect, useMemo } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const ACTION_BTN_INIT_DATA = {
  edit: {
    label: 'Edit',
    iconClass: 'fas fa-pencil-alt',
    btnClass: 'btn-primary'
  },
  cancel: {
    label: 'Cancel',
    iconClass: 'fa-solid fa-xmark',
    btnClass: 'btn-danger'
  },
  update: {
    label: 'Status Update',
    iconClass: 'fas fa-sliders',
    btnClass: 'btn-info'
  },
  response: {
    label: 'Response',
    iconClass: 'fa-solid fa-reply',
    btnClass: 'btn-info'
  },
  mail: {
    label: 'Mail',
    iconClass: 'fas fa-envelope',
    btnClass: 'btn-info'
  },
  booking: {
    label: 'Booking',
    iconClass: 'fa-solid fa-ticket',
    btnClass: 'btn-success'
  },
  delete: {
    label: 'Delete',
    iconClass: 'fa-solid fa-phone-slash',
    btnClass: 'btn-danger'
  },
  decline: {
    label: 'Delete',
    iconClass: 'fa-solid fa-phone-slash',
    btnClass: 'btn-danger'
  }
};

const ActionButton = ({
  type,
  onCLick,
  label = '',
  iconClass = '',
  btnClass = ''
}) => {
  if (!type) return <button className="btn btn-primary">Select type</button>;
  const btnData = new Map(Object.entries(ACTION_BTN_INIT_DATA));

  const data = useMemo(() => btnData.get(type), [btnData, type]);

  useEffect(() => {
    if (!btnData.has(type)) {
      btnData.set(type, {
        label,
        iconClass
      });
    }
  }, []);
  return (
    <div className="d-flex gap-1 justify-content-center " onClick={onCLick}>
      <OverlayTrigger
        placement="top"
        overlay={
          <Tooltip placement="top" className="in" id="tooltip-top">
            {label || data?.label}
          </Tooltip>
        }>
        <button
          className={`btn light shadow btn-xs sharp me-1 ${
            btnClass || data?.btnClass
          }`}>
          <i className={iconClass || data?.iconClass}></i>
        </button>
      </OverlayTrigger>
    </div>
  );
};

export default ActionButton;

