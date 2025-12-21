import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { RxDragHandleHorizontal } from 'react-icons/rx';
import PermissionWrapper from '../../../common/components/AuthorizationComponents/PermissionWrapper';
import { AdminComponentCode } from '../../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../../utilities/helperUtils';

const HotDealsDraggableItem = ({
  i,
  hotDeal,
  hotDealUpdateHandler,
  hotDealDeleteHandler,
  hotDealIdFromParent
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
    id: hotDeal?.id,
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
        {hotDeal?.name}
      </td>
      <td {...attributes} {...listeners}>
        {convertToTitleCase(hotDeal?.serviceCodeName)}
      </td>
      <td {...attributes} {...listeners}>
        {hotDeal?.platformTypeName}
      </td>
      <td {...attributes} {...listeners}>
        {hotDeal?.otherPlatformTypeName}
      </td>
      <td {...attributes} {...listeners} title={hotDeal?.description || 'N/A'}>
        {hotDeal?.description
          ?.replace(/<[^>]*>|&[a-z0-9#]+;/gi, ' ')
          .slice(0, 15) + '...' || 'N/A'}
      </td>
      <td {...attributes} {...listeners}>
        <div className="">
          <img
            src={hotDeal?.imageUrl ?? 'https://via.placeholder.com/150x40'}
            alt=""
            className="rounded d-block table-image-view"
            width={'100px'}
            height={'40px'}
          />
        </div>
      </td>
      <td {...attributes} {...listeners}>
        {hotDeal?.webUrl ? (
          <a
            href={hotDeal?.webUrl}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        )}
      </td>
      <td {...attributes} {...listeners}>
        {hotDeal?.externalLink ? (
          <a
            href={hotDeal?.externalLink}
            target="_blank"
            className="d-flex gap-2 align-items-center"
            rel="noreferrer">
            Go to link<i className="fa-solid fa-arrow-up-right-from-square"></i>
          </a>
        ) : (
          'N/A'
        )}
      </td>
      <td {...attributes} {...listeners}>
        {hotDeal?.isTrending ? (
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
        {hotDeal?.isBusinessClassAllowed ? (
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
        {hotDeal?.priority}
      </td>
      <td {...attributes} {...listeners}>
        {hotDeal?.isActive ? (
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
        <div className="d-flex gap-1 justify-content-center">
          <PermissionWrapper componentCode={AdminComponentCode.Update}>
            <button
              onClick={() => hotDealUpdateHandler(hotDeal?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              disabled={hotDealIdFromParent === hotDeal?.id}>
              <i className="fas fa-edit"></i>
            </button>
          </PermissionWrapper>
          <PermissionWrapper componentCode={AdminComponentCode.Delete}>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              onClick={() => {
                hotDealDeleteHandler(hotDeal?.id);
              }}>
              <i className="fa fa-trash"></i>
            </button>
          </PermissionWrapper>
        </div>
      </td>
    </tr>
  );
};

export default HotDealsDraggableItem;
