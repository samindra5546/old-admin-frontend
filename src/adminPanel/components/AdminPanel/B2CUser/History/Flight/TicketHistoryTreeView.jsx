import Tree from 'rc-tree';
import { useState } from 'react';
import TicketHistoryDetailsPopup from '../../../../../../flight/components/BookingAndTicket/AllTickets/AllTickets/Popups/TicketHistoryDetailsPopup';
import { getUrlByTicketFinalStatus } from '../../../../../../flight/helpers/urlByTicketFinalStatus';
import { convertToTitleCase } from '../../../../../../utilities/helperUtils';
// convert Data to tree node for rc tree
const convertToTreeNode = (data = [], parentKey = 0) => {
  return data?.map((item) => {
    const key = `${parentKey}-${item.parentId}-${item.bookingId}`;
    const node = {
      key,
      title: item.bookingInfo,
      isActive: item?.isActive,
      bookingId: item?.bookingId,
      finalStatus: item.finalStatus,
      finalStatusName: item?.finalStatusName,
      isLeaf: item.bookingHistoryChild.length <= 0
    };

    if (item.bookingHistoryChild.length > 0) {
      node.children = convertToTreeNode(item.bookingHistoryChild);
      node.icon = <i className="fa-solid fa-folder-tree"></i>;
    } else {
      node.icon = <i className="fa-solid fa-ticket"></i>;
    }
    return node;
  });
};

const TicketHistoryTreeView = ({ bookingTree = [], bookingId }) => {
  // ticket history details popup all state and handler
  const [ticketBookingId, setTicketBookingId] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => {
    setTicketBookingId('');
    setShow(false);
  };
  const ticketHistoryData = bookingTree?.[0];

  // tree data function invoke
  const treeDataNodes = convertToTreeNode(
    ticketHistoryData?.bookingHistoryChild
  );

  const rootNode = [
    {
      key: `0-${ticketHistoryData?.bookingId}`,
      title: ticketHistoryData?.bookingInfo,
      isLeaf: false,
      isActive: ticketHistoryData?.isActive,
      bookingId: ticketHistoryData?.bookingId,
      finalStatus: ticketHistoryData?.finalStatus,
      finalStatusName: ticketHistoryData?.finalStatusName,
      expanded: true,
      children: treeDataNodes,
      icon: <i className="fa-solid fa-folder-tree"></i>
    }
  ];

  const handleSelect = (node) => {
    setShow(true);
    const splitTicketId = node[0].split('-');
    setTicketBookingId(splitTicketId[splitTicketId.length - 1]);
  };

  const titleRender = (node) => {
    return (
      <div className="d-flex align-items-center">
        <span>{node.title}</span> &nbsp;-&nbsp;
        {node.isActive ? (
          <span className="text-success">
            <b>Active</b>
          </span>
        ) : (
          <span className="text-danger">
            <b>Inactive</b>
          </span>
        )}
        &nbsp;- {convertToTitleCase(node?.finalStatusName)}
        {node.isActive && parseInt(bookingId) !== node.bookingId ? (
          <button
            className="bg-primary text-white px-2 rounded ms-2"
            onClick={(event) => handleButtonClick(event, node)}>
            Go to Ticket Details
          </button>
        ) : null}
      </div>
    );
  };

  const handleButtonClick = (e, node) => {
    e.stopPropagation(); // Prevent the tree node click event
    const splitTicketId = node.key.split('-');
    const bookingId = splitTicketId[splitTicketId.length - 1];
    const finalUrl = getUrlByTicketFinalStatus(node.finalStatus, bookingId);
    window.open(finalUrl, '_blank');
  };

  return (
    <>
      <>
        {!!ticketHistoryData?.bookingId && (
          <div className="tree-view">
            <Tree
              showLine={true}
              selectable={true}
              titleRender={titleRender}
              defaultExpandedKeys={[`0-${!ticketHistoryData?.bookingId}`]}
              defaultExpandAll={true}
              treeData={rootNode}
              onSelect={handleSelect}
              selectedKeys={false}
            />
          </div>
        )}
      </>

      {ticketBookingId && (
        <TicketHistoryDetailsPopup
          show={show}
          handleClose={handleClose}
          ticketBookingId={ticketBookingId}
          setTicketBookingId={setTicketBookingId}
        />
      )}
    </>
  );
};

export default TicketHistoryTreeView;
