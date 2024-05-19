import { Fragment, useCallback, useMemo, useState } from 'react';

import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import CreateOrUpdateParentGL from '../../components/centralconfiguration/parent-gl/create-or-update-parent-gl.component';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import TreeTableActions from '../../components/common/TreeTableActions';

//import hooks
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { searchValueInColumn } from '../../utils/commonFunc';
import { exportToExcel } from '../../utils/exportToExcel';

const { CONFIG_TITLE_TXT, PARENT_TXT, PARENT_LIST_TXT, PARENT_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

function ParentGL() {
  const [isLoading, setIsLoading] = useState(false);
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [editData, setEditData] = useState();

  const {
    data,
    isLoading: ParentLoading,
    refetch
  } = useGET(API.GetChartOfParentAccountTree);

  const handleExport = () => {
    const transformProperties = (obj) => {
      return {
        // AccountNo: obj?.accNo,
        'Account Parent': obj?.accParent,
        'Account Name': obj?.accName,
        'Currency Code': obj?.currencyCode,
        'Allow Auto Transaction':
          obj?.allowAutoTransaction === true ? 'Active ' : 'Inactive',
        'Allow Manual Transaction':
          obj?.allowManualTransaction === true ? 'Active' : 'Inactive',
        'Acc Type Name': obj?.accTypeName,
        'Acc Status': obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(data?.data, 'Parent GL', setIsLoading, transformProperties);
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
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
    }
  };

  const handleEdit = (item) => {
    setAddBtn(true);
    fetchEditData(item?.id);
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
      tooltip: 'Edit'
    },
    {
      icon: <MdDelete color="white" size={16} />, // Delete icon
      handler: handleDelete,
      bgColor: 'btn-danger',
      tooltip: 'Delete'
    }
  ];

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
              title={addbtn ? PARENT_CREATE_TXT : PARENT_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              setEdititem={setEditData}
              addbtn={addbtn}
              enableExport
              handleExport={handleExport}
              excelIsLoading={isLoading}
            />
            {addbtn === true ? (
              <CreateOrUpdateParentGL
                closebtn={handleCloseForm}
                editItem={editData}
                setEditFn={setEditData}
                refetch={refetch}
              />
            ) : (
              ''
            )}
            <div className="card-body">
              <CustomTreeTable
                columns={columns}
                data={tableData}
                showColumnFilters={searchlayout}
              />
            </div>
          </div>
        </div>
      </div>
    </Fragment>
  );
}

export default ParentGL;

