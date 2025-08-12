import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { useDeleteMutation, usePostMutation } from '../../api/Mutations';
import deleteConfirmation from '../../utils/swal/delete-confirmation';
import ActionButton from '../button/ActionButton';
import { defaultConfirmation } from '../../utils/swal';
import { HttpStatusCode } from 'axios';

export const EditAction = ({ onCLick }) => {
  return <ActionButton type="edit" onCLick={onCLick} />;
};
export const CancelAction = ({ onCLick }) => {
  return <ActionButton type="cancel" onCLick={onCLick} />;
};
export const UpdateAction = ({ onCLick }) => {
  return <ActionButton type="update" onCLick={onCLick} />;
};
export const PurchaseAction = ({ onCLick }) => {
  return <ActionButton type="purchase" onCLick={onCLick} />;
};
export const ResponseAction = ({ onCLick }) => {
  return <ActionButton type="response" onCLick={onCLick} />;
};
export const MailAction = ({ onCLick }) => {
  return <ActionButton type="mail" onCLick={onCLick} />;
};
export const BookingAction = ({ onCLick }) => {
  return <ActionButton type="booking" onCLick={onCLick} />;
};
export const DeclineAction = ({ onCLick }) => {
  return <ActionButton type="decline" label="Decline" onCLick={onCLick} />;
};

export const DefaultAction = ({ onCLick }) => {
  return <ActionButton type="action" label="Actions" onCLick={onCLick} />;
};
export const ViewAction = ({ onCLick, label, disabled }) => {
  return (
    <ActionButton
      type="view"
      label={label}
      onCLick={onCLick}
      disabled={disabled}
    />
  );
};

export const RefundAction = ({ onCLick, label, disabled }) => {
  return (
    <ActionButton
      type="refund"
      label={label}
      onCLick={onCLick}
      disabled={disabled}
    />
  );
};

export const VoidAction = ({ onCLick, label, disabled }) => {
  return (
    <ActionButton
      type="void"
      label={label}
      onCLick={onCLick}
      disabled={disabled}
    />
  );
};

export const DownloadAction = ({ onCLick, label, disabled }) => {
  return (
    <ActionButton
      type="download"
      label={label}
      onCLick={onCLick}
      disabled={disabled}
    />
  );
};

export const ViewBookingCycleAction = ({ onCLick, label, disabled }) => {
  return (
    <ActionButton
      type="view-booking-cycle"
      label={label}
      onCLick={onCLick}
      disabled={disabled}
    />
  );
};

export const FetchAction = ({ onCLick, label, disabled }) => {
  return (
    <ActionButton
      type="fetch"
      label={label}
      onCLick={onCLick}
      disabled={disabled}
    />
  );
};

export const ReTrySalesTransactionAction = ({ apiEndpoint, onRefetch }) => {
  if (!apiEndpoint) return null;

  const { mutate: reTryMutate, isLoading } = usePostMutation(apiEndpoint, {
    onSuccess: (response) => {
      Swal.fire(
        'Success!',
        response?.data?.message || `Sales transaction successfully posted.`,
        'success'
      );

      if (onRefetch) {
        onRefetch();
      }
    },
    onError: (response) => {
      Swal.fire('Error!', response?.response?.data?.message, 'error');

      // Trigger refetch if response status is 409 (Conflict) and onRefetch is provided
      if (onRefetch && response?.response?.status === HttpStatusCode.Conflict) {
        onRefetch();
      }
    },
    isDisableToaster: true
  });

  const reTryHandler = () => {
    defaultConfirmation({
      text: 'This action will submit the sales transaction to the accounting service for processing.'
    }).then((result) => {
      if (result.isConfirmed) {
        reTryMutate();
      }
    });
  };

  return (
    <div className="d-flex gap-1 justify-content-center ">
      <ActionButton
        disabled={isLoading}
        type="retry-sales-transaction"
        onCLick={reTryHandler}
      />
    </div>
  );
};

export const DeleteAction = ({ apiEndpoint, refetch, title, id }) => {
  const { mutate: deleteMutate, isLoading: deleteLoading } = useDeleteMutation(
    apiEndpoint,
    {
      onSuccess: () => {
        Swal.fire('Deleted!', `${title} Deleted Successfully`, 'success');
        !!refetch && refetch();
      },
      onError: (response) => {
        Swal.fire('Error', response.response.data.message, 'error');
      }
    }
  );

  const deleteHandler = (id) => {
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteMutate(id);
        }
      });
    }
  };

  return (
    <div
      className="d-flex gap-1 justify-content-center "
      onClick={() => deleteHandler(id)}>
      {/* <OverlayTrigger
        placement="top"
        overlay={
          <Tooltip placement="top" className="in" id="tooltip-top">
            Delete
          </Tooltip>
        }>
        <button className="btn btn-danger shadow btn-xs sharp">
          <i className="fa fa-trash"></i>
        </button>
      </OverlayTrigger> */}

      <ActionButton
        type="delete"
        label={'Delete'}
        onCLick={() => deleteHandler(id)}
      />
    </div>
  );
};

export const ActiveInactive = ({ props, active, inactive }) => {
  //if active inactive passed it will show them or defaults to 'Active'/'Inactive'
  return (
    <>
      {props.getValue() ? (
        <div className="d-flex align-items-center justify-content-center">
          <i className="fa fa-circle text-success me-1"></i>{' '}
          {active ? active : 'Active'}
        </div>
      ) : (
        <div className="d-flex align-items-center justify-content-center">
          <i className="fa fa-circle text-danger me-1"></i>{' '}
          {inactive ? inactive : 'Inactive'}
        </div>
      )}
    </>
  );
};

export const CustomCell = ({ props }) => {
  return (
    <>
      <div
        className="d-inline-block text-truncate"
        style={{ maxWidth: '150px' }}>
        {props.getValue()}
      </div>
    </>
  );
};

export const CreateOrBackToList = ({
  path,
  type = 'create',
  refetch = () => {}
}) => {
  const navigate = useNavigate();

  return (
    <div className="d-flex justify-content-end mb-3">
      <button
        className="btn btn-secondary"
        // style={
        //   type === 'create'
        //     ? { backgroundColor: '#362465', color: 'white' }
        //     : { backgroundColor: '#EAE0FF', color: 'black' }
        // }
        onClick={() => {
          navigate(path);
          refetch && refetch();
        }}>
        {type === 'create' ? 'Create' : 'Back To List'}
      </button>
    </div>
  );
};

export const TableCellLargeText = ({ cellValue }) => {
  return (
    <>
      {cellValue?.length > 20 ? (
        <OverlayTrigger
          placement="top"
          overlay={
            <Tooltip placement="top" id="tooltip-top">
              {cellValue}
            </Tooltip>
          }>
          <span
            className="d-inline-block text-truncate"
            style={{
              maxWidth: '150px'
            }}>
            {cellValue}
          </span>
        </OverlayTrigger>
      ) : (
        <span
          style={{
            maxWidth: '150px'
          }}>
          {cellValue}
        </span>
      )}
    </>
  );
};

export const NestedCell = ({ props, type }) => {
  return (
    <>
      {props.getValue()?.map((policyMethod, idx) => (
        <div
          className={`d-flex py-2 gap-2 align-items-center justify-content-center ${
            idx === props.getValue()?.length - 1 ? `` : ` border-bottom`
          }`}
          key={idx + 1}>
          {policyMethod[`${type}`]}
        </div>
      ))}
    </>
  );
};

export const CustomCellLargeText = ({ text }) => {
  return (
    <OverlayTrigger
      placement="top"
      overlay={
        <Tooltip placement="top" className="in" id="tooltip-top">
          {text}
        </Tooltip>
      }>
      <span
        style={{ maxWidth: '10rem' }}
        className="d-inline-block text-truncate">
        {text}
      </span>
    </OverlayTrigger>
  );
};

export const WithToolTip = ({ text, children }) => {
  return (
    <OverlayTrigger
      placement="top"
      overlay={
        <Tooltip placement="top" className="in" id="tooltip-top">
          {text}
        </Tooltip>
      }>
      {children}
    </OverlayTrigger>
  );
};

