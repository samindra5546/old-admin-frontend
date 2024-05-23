import { useQuery } from '@tanstack/react-query';
import Tree from 'rc-tree';
import React, { useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import CustomLoading from '../../../SharedLayouts/CustomLoading';
import TicketHistoryDetailsPopup from './TicketHistoryDetailsPopup';

// convert Data to tree node for rc tree
const convertToTreeNode = (data = [], parentKey = 0) => {
  return data?.map((item) => {
    const key = `${parentKey}-${item.parentId}-${item.bookingId}`;
    const node = {
      key,
      title: item.bookingInfo,
      isLeaf: item.bookingHistoryChild.length > 0 ? false : true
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

const TicketHistoryTreeView = ({ bookingId }) => {
  const [pageX, setPageX] = useState(0);
  const [pageY, setPageY] = useState(0);
  const [menuNode, setMenuNode] = useState({});

  // ticket history details popup all state and handler
  const [ticketBookingId, setTicketBookingId] = useState('');
  const [show, setShow] = useState(false);
  const handleClose = () => {
    setTicketBookingId('');
    setShow(false);
  };
  const handleShow = () => setShow(true);

  // getting Ticket histoy data
  const { data: { data: ticketHistoryData = [] } = {}, isLoading } = useQuery(
    [`/api/Booking/BookingTreeViewHistory/${bookingId}`],
    {
      enabled: !!bookingId
    }
  );

  // tree data function invoke
  const treeDataNodes = convertToTreeNode(
    ticketHistoryData?.bookingHistoryChild
  );
  // rc-tree context menu handler
  const handleContextMenu = ({ event, node }) => {
    setPageX(event.clientX);
    setPageY(event.clientY);
    setMenuNode(node);
  };
  // rootnode create
  const rootNode = [
    {
      key: `0-${ticketHistoryData?.bookingId}`,
      title: ticketHistoryData?.bookingInfo,
      isLeaf: false,
      expanded: true,
      children: treeDataNodes,
      icon: <i className="fa-solid fa-folder-tree"></i>
    }
  ];
  // context action here
  const contextActions = [
    {
      title: 'Details',
      action: (node) => {
        node['action'] = 'details';
        const splitTicketId = node.key.split('-');
        setTicketBookingId(splitTicketId[splitTicketId.length - 1]);
      }
    }
  ];

  return (
    <>
      {isLoading ? (
        <CustomLoading fullscreen={false} />
      ) : (
        <div className="tree-view">
          <Tree
            showLine={true}
            selectable={true}
            defaultExpandedKeys={[`0-${ticketHistoryData?.bookingId}`]}
            defaultExpandAll={true}
            expandAction="click"
            treeData={rootNode}
            onRightClick={handleContextMenu}
            selectedKeys={[menuNode?.key]}
          />

          {!!contextActions?.length && (
            <Dropdown
              show={!!menuNode?.key}
              onToggle={() => setMenuNode({})}
              placement="bottom-end"
              className="tree-view__menu">
              <Dropdown.Menu
                as="ul"
                style={{
                  top: pageY,
                  left: pageX
                  //
                }}>
                {contextActions?.map(
                  ({
                    title = '',
                    action = () => null,
                    hideCheck = () => null
                  }) => {
                    return (
                      <Dropdown.Item
                        as="li"
                        key={title}
                        onClick={() => {
                          action(menuNode);
                          handleShow();
                        }}
                        className={`${hideCheck(menuNode) ? 'd-none' : ''}`}>
                        {title}
                      </Dropdown.Item>
                    );
                  }
                )}
              </Dropdown.Menu>
            </Dropdown>
          )}
        </div>
      )}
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

