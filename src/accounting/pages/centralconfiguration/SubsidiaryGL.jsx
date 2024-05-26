import { Fragment, useCallback, useMemo, useState } from 'react';

//import components
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import CreateOrUpdateSubsidiaryGL from '../../components/centralconfiguration/subsidiary-gl/CreateOrUpdateSubsidiaryGL';
import UpdateByModalSubGl from '../../components/centralconfiguration/subsidiary-gl/UpdateByModalSubGl';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonModal from '../../components/common/CommonModal';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import TreeTableActions from '../../components/common/TreeTableActions';

//notification

//axios instance

//delete

//API endpoint
import { API } from '../../api/endpoints';

// hooks
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { searchValueInColumn } from '../../utils/commonFunc';
import { exportToExcel } from '../../utils/exportToExcel';

const { CONFIG_TITLE_TXT, SUBGL_TXT, SUBGL_LIST_TXT, SUBGL_CREATE_TXT } = BREADCRUMB_TEXT.config;

function SubsidiaryGL() {
  // All Use State .......
  const [isLoading, setIsLoading] = useState(false);
  const [searchlayout, setSearchLayout] = useState(false);
  const [addbtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [editData, setEditData] = useState();
  const [showModal, setShowModal] = useState(false);

  // Get All Parent GL data
  const {
    data,
    isLoading: subLoading,
    isError,
    error,
    refetch
  } = useGET(API.GetChartOfAccountTree);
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
            showAction={row?.original?.isParent === 'C'}
            disabled={!row?.original?.accParent}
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
  const { mutate: deleteChartofAccount, isLoading: Loading } = useDelete(
    API.DeleteChartofAccount,
    onSuccess
  );

  // All Functionality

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
    exportToExcel(
      data?.data,
      'Subsidiary Ledger',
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
  const handleCloseModal = () => {
    setEditData();
    setShowModal(false);
  };

  const handleEdit = (item) => {
    fetchEditData(item?.id);
    setShowModal((old) => !old);
  };

  const handleDelete = (item) => {
    if (item?.id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteChartofAccount(item?.id);
        }
      });
    }
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetChartOfAccountById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      setEditData(response?.data?.data);
    } catch (error) {
      throw new Error('Error fetching data from API');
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
        activeMenu={SUBGL_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={SUBGL_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addbtn ? SUBGL_CREATE_TXT : SUBGL_LIST_TXT}
              addbtn={addbtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchlayout}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              enableExport
              handleExport={handleExport}
              excelIsLoading={isLoading}
            />
            {addbtn === true ? (
              <CreateOrUpdateSubsidiaryGL
                closebtn={handleCloseBtn}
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
      <CommonModal show={showModal} onClose={handleCloseModal} size={'xl'}>
        <UpdateByModalSubGl
          refetch={refetch}
          editData={editData}
          onClose={handleCloseModal}
        />
      </CommonModal>
    </Fragment>
  );
}

export default SubsidiaryGL;
