import { Fragment, useCallback, useMemo, useState } from 'react';

import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';

import CreateOrUpdateParentGL from '../../components/centralconfiguration/parent-gl/create-or-update-parent-gl.component';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import TreeTableActions from '../../components/common/TreeTableActions';

//import hooks
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { scrollToTopOnAction } from '../../../utilities/helperUtils';
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { searchValueInColumn } from '../../utils/commonFunc';
import { exportToExcel } from '../../utils/exportToExcel';

const { CONFIG_TITLE_TXT, PARENT_TXT, PARENT_LIST_TXT, PARENT_CREATE_TXT } =
  BREADCRUMB_TEXT.glModule;

function ParentGL() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [editData, setEditData] = useState();
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState(null);

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const {
    data,
    isLoading: ParentLoading,
    refetch
  } = useGET(API.GetChartOfParentAccountTree, null, hasViewPermission);

  const handleFilteredDataChange = useCallback((data, filters) => {
    setFilteredData(data);
    setFilters(filters);
  }, []);

  const handleExport = () => {
    // console.log(filters);
    // console.log(filterTree(filteredData, filters));

    const transformProperties = (obj) => {
      return {
        'GL Name': obj?.accName,
        'GL Code': obj?.accountNo,
        'Acc Type Name': obj?.accTypeName,
        Currency: obj?.currencyCode,
        'Parent GL Code': obj?.accParent,
        // 'Allow Auto Transaction':
        //   obj?.allowAutoTransaction === true ? 'Active ' : 'Inactive',
        // 'Allow Manual Transaction':
        //   obj?.allowManualTransaction === true ? 'Active' : 'Inactive',
        Status: obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filterTree(filteredData, filters),
      'Parent GL',
      setIsLoading,
      transformProperties
    );
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditData(null);
  };

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  const columns = useMemo(
    () => [
      {
        header: '',
        accessorKey: 'accNameNav'
      },
      {
        header: 'GL Name',
        accessorKey: 'accName',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        header: 'GL Code',
        accessorKey: 'accountNo',
        filterFn: filterByColumn
      },
      {
        header: 'GL Type',
        accessorKey: 'accTypeName',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        header: 'Currency',
        accessorKey: 'currencyCode',
        enableColumnFilter: true,
        filterFn: filterByColumn
      },
      {
        header: 'Parent GL Code',
        accessorKey: 'accParent',
        filterFn: filterByColumn
      },
      {
        accessorKey: 'accStatus',
        enableColumnFilter: true,
        filterFn: filterByColumn,
        header: 'Status',
        cell: (info) => {
          let value = info.getValue();
          if (value) {
            return '🟢 Active';
          } else {
            return '🔴 In Active';
          }
        }
      },
      {
        header: 'Action',
        cell: ({ row }) => (
          <TreeTableActions
            showAction={row?.original?.accParent}
            actionIcons={actionIcons}
            data={row?.original}
          />
        )
      }
    ],
    []
  );

  const tableData = useMemo(() => data?.data, [data?.data]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // delete api call
  const { mutate: deleteChartOfParentAccount, isLoading: Loading } = useDelete(
    API.DeleteChartOfParentAccount,
    onSuccess
  );

  // All Functionality
  const handleCloseForm = () => {
    setAddBtn(false);
    setEditData(null);
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetParentGlById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      //  console.log("Response---",response?.data.data);
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    fetchEditData(item?.id);
    scrollToTopOnAction();
  };

  const handleDelete = (item) => {
    if (item?.id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteChartOfParentAccount(item?.id);
        }
      });
    }
  };

  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />,
      handler: handleEdit,
      bgColor: 'btn-primary',
      tooltip: 'Edit',
      componentCode: AccountingComponentCode.Update
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete',
      componentCode: AccountingComponentCode.Delete
    }
  ];

  function filterTree(data, filters) {
    function matchesFilter(item, filters) {
      return filters.every((filter) => {
        const itemValue = item[filter.id];
        const filterValue = filter.value;

        // Handle boolean comparison
        if (typeof itemValue === 'boolean') {
          return itemValue.toString() === filterValue.toLowerCase();
        }

        // Handle case-insensitive string matching
        if (typeof itemValue === 'string') {
          return itemValue.toLowerCase().includes(filterValue.toLowerCase());
        }

        // Handle other types (e.g., numbers)
        return itemValue == filterValue;
      });
    }

    function filterNode(node, filters) {
      const matchedChildren = (node.chartOfAccountTrees || [])
        .map((child) => filterNode(child, filters))
        .filter((child) => child !== null);

      // If the node itself matches or any of its children match, include it
      if (matchesFilter(node, filters) || matchedChildren.length > 0) {
        return {
          ...node,
          chartOfAccountTrees:
            matchedChildren.length > 0 ? matchedChildren : null
        };
      }

      // If no match, return null
      return null;
    }

    return data
      .map((node) => filterNode(node, filters))
      .filter((node) => node !== null);
  }

  return (
    <Fragment>
      <PageTitle
        activeMenu={PARENT_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={PARENT_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? PARENT_CREATE_TXT : PARENT_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              setEdititem={setEditData}
              addbtn={addBtn}
              disabledAdd={!hasAddPermission}
              disabledFilter={!hasViewPermission}
              enableExport={hasDownloadPermission}
              handleExport={handleExport}
              excelIsLoading={isLoading}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdateParentGL
                closebtn={handleCloseForm}
                editItem={editData}
                setEditFn={setEditData}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CustomTreeTable
                  columns={columns}
                  data={tableData}
                  showColumnFilters={searchLayout}
                  isLoading={ParentLoading}
                  onFilteredDataChange={handleFilteredDataChange}
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ParentGL;

