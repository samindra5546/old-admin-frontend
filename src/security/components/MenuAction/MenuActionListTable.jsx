import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';
import CustomTable from '../../../flight/components/Common/TableComponents/CustomTable';
import MenuActionAddUpdateModal from './MenuActionAddUpdateModal';

const MenuActionListTable = ({ menu = {} }) => {
  const [menuActionIdForModal, setMenuActionIdForModal] = useState(null);

  const menuActionColumns = [
    {
      field: 'id',
      headerName: 'SL',
      headerClasses: 'w-5 text-center sticky-col-left',
      bodyClasses: 'text-center fw-bold sticky-col-left',
      renderCell: ({ index }) => index + 1
    },
    {
      field: 'name',
      headerName: 'Menu Action Name'
    },
    {
      field: 'apiPath',
      headerName: 'Menu Action API Path'
    },
    {
      field: 'actions',
      headerClasses: 'text-center sticky-col-right w-5',
      bodyClasses: 'text-center sticky-col-right',
      renderCell: ({ row }) => {
        return (
          <div className="d-flex gap-1 justify-content-center">
            <button
              onClick={() => setMenuActionIdForModal(row?.id)}
              className="btn btn-primary shadow btn-xs sharp me-1"
              title="Edit">
              <i className="fas fa-edit"></i>
            </button>
            <button
              className="btn btn-danger shadow btn-xs sharp"
              title="Delete">
              <i className="fas fa-trash"></i>
            </button>
          </div>
        );
      }
    }
  ];

  const {
    data: { data: menuActionList = [] } = {},
    isLoading: menuActionListLoading,
    refetch: refetchMenuActionList
  } = useQuery([`/api/MenuAction/GetMenuActionList/${menu?.id}`], {
    enabled: !!menu?.id
  });

  return (
    <div className="menu-action-list-container">
      <div className="add-new-menu-button">
        <button
          className="btn btn-primary"
          onClick={() => setMenuActionIdForModal(0)}>
          Add Action
        </button>
      </div>

      <CustomTable
        data={menuActionList}
        columns={menuActionColumns}
        tableLoading={menuActionListLoading}
        tableLoadingRows={3}
      />

      {menuActionIdForModal !== null && (
        <MenuActionAddUpdateModal
          show={true}
          menuActionId={menuActionIdForModal}
          menuId={menu?.id}
          handleClose={() => setMenuActionIdForModal(null)}
          refetch={refetchMenuActionList}
        />
      )}
    </div>
  );
};

export default MenuActionListTable;
