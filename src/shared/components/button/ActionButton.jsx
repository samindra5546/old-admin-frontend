import { useEffect, useMemo, useState } from 'react';
import { OverlayTrigger, Tooltip } from 'react-bootstrap';

const ACTION_BTN_INIT_DATA = {
  edit: {
    label: 'Edit',
    iconClass: 'fas fa-edit ',
    btnClass: 'btn btn-primary'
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
  purchase: {
    label: 'Update Purchase Amount',
    iconClass: 'fa-solid fa-dollar-sign',
    btnClass: 'btn-warning'
  },
  response: {
    label: 'Response',
    iconClass: 'fa-solid fa-reply',
    btnClass: 'btn-info'
  },
  mail: {
    label: 'Mail',
    iconClass: 'fas fa-envelope',
    btnClass: 'btn-info light'
  },
  booking: {
    label: 'Booking',
    iconClass: 'fa-solid fa-ticket',
    btnClass: 'btn-success'
  },
  delete: {
    label: 'Delete',
    iconClass: 'fa-solid fa-trash',
    btnClass: 'btn-danger'
  },
  decline: {
    label: 'Delete',
    iconClass: 'fa-solid fa-xmark',
    btnClass: 'btn-danger'
  },
  view: {
    label: 'View',
    iconClass: 'fa-solid fa-eye',
    btnClass: 'btn-primary'
  },
  download: {
    label: 'Download',
    iconClass: 'fas fa-download',
    btnClass: 'btn-primary'
  },
  refund: {
    label: 'Refund',
    iconClass: 'fas fa-retweet',
    btnClass: 'btn-info'
  },
  'retry-sales-transaction': {
    label: 'Retry Transaction',
    iconClass: 'fas fa-undo',
    btnClass: 'btn-danger'
  },
  'view-booking-cycle': {
    label: 'View Booking Cycle',
    iconClass: 'fas fa-list-alt',
    btnClass: 'btn-info'
  },
  void: {
    label: 'Void',
    iconClass: 'fas fa-crosshairs',
    btnClass: 'btn-warning text-black'
  },
  action: {
    label: 'Action(s)',
    iconClass: 'fa-solid fa-ellipsis-vertical',
    btnClass: 'btn-secondary '
  },
  fetch: {
    label: 'Fetch',
    iconClass: 'fas fa-sync',
    btnClass: 'btn-secondary'
  }
};

const ActionButton = ({
  type,
  onCLick,
  label = '',
  iconClass = '',
  btnClass = '',
  disabled = false
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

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

  const handleWheel = () => {
    if (showTooltip) setShowTooltip(false);
  };

  return (
    <div
      className="d-flex gap-1 justify-content-center"
      onClick={onCLick}
      onWheel={handleWheel}>
      <OverlayTrigger
        placement="top"
        show={showTooltip}
        onToggle={setShowTooltip}
        overlay={
          <Tooltip placement="top" className="in" id="tooltip-top">
            {label || data?.label}
          </Tooltip>
        }>
        <button
          disabled={disabled}
          className={`btn  shadow btn-xs sharp me-1 ${
            btnClass || data?.btnClass
          }`}>
          <i className={iconClass || data?.iconClass}></i>
        </button>
      </OverlayTrigger>
    </div>
  );
};

export default ActionButton;

