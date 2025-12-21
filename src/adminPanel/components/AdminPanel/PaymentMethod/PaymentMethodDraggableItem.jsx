import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import PermissionWrapper from '../../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../../constants/PermissionComponentCode';

const PaymentMethodDraggableItem = ({
  i,
  paymentMethod,
  paymentMethodUpdateHandler,
  paymentMethodDeleteHandler,
  paymentMethodIdFromParent
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver
  } = useSortable({
    id: paymentMethod?.id,
    transition: {
      duration: 150, // milliseconds
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    }
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    transition,
    color: isOver ? 'blue' : undefined
  };

  return (
    <tr style={style} ref={setNodeRef}>
      <td className="text-center" {...attributes} {...listeners}>
        <RxDragHandleHorizontal className="d-block mx-auto fs-2" />
      </td>
      <td className="text-center" {...attributes} {...listeners}>
        {++i}
      </td>
      <td className="text-center" {...attributes} {...listeners}>
        {paymentMethod?.name}
      </td>

      <td {...attributes} {...listeners}>
        <div className="d-flex justify-content-center align-items-center">
          <img
            src={paymentMethod?.logoUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            height={'40px'}
          />
        </div>
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.gatewayChannelName}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.gatewayCardTypeName}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.gatewayChargeRate}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.gatewayChargeRateForOtherBank}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.convenienceChargeRate}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.usdSellingRate}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.priority}
      </td>

      <td {...attributes} {...listeners}>
        {paymentMethod?.isApplicableForB2CUser ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.isCash ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.isBank ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.isDefaultPaymentGateway ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.usdSellingRate ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Yes
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> No
          </div>
        )}
      </td>
      <td {...attributes} {...listeners}>
        {paymentMethod?.isActive ? (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-success me-1"></i> Active
          </div>
        ) : (
          <div className="d-flex align-items-center">
            <i className="fa fa-circle text-danger me-1"></i> Inactive
          </div>
        )}
      </td>
      <td className="text-center sticky-col-right">
        <div className="d-flex gap-1 justify-content-center ">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => paymentMethodUpdateHandler(paymentMethod?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={paymentMethodIdFromParent === paymentMethod?.id}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                paymentMethodDeleteHandler(paymentMethod?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      </td>
    </tr>
  );
};

export default PaymentMethodDraggableItem;
