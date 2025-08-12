import { Fragment, useCallback, useMemo, useState } from 'react';

//import components
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import CreateOrUpdateSubsidiaryGL from '../../components/centralconfiguration/subsidiary-gl/CreateOrUpdateSubsidiaryGL';
import UpdateByModalSubGl from '../../components/centralconfiguration/subsidiary-gl/UpdateByModalSubGl';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonModal from '../../components/common/CommonModal';
import CustomTreeTable from '../../components/common/CustomTreeTable';
import TreeTableActions from '../../components/common/TreeTableActions';

//API endpoint
import { API } from '../../api/endpoints';

// hooks
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import useDelete from '../../hooks/use-delete';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import accountingAxiosInstance from '../../utils/accountingAxiosInstance';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { searchValueInColumn } from '../../utils/commonFunc';
import { exportToExcel } from '../../utils/exportToExcel';

const { CONFIG_TITLE_TXT, SUBGL_TXT, SUBGL_LIST_TXT, SUBGL_CREATE_TXT } =
  BREADCRUMB_TEXT.glModule;

function SubsidiaryGL() {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [includeHeadOffice, setIncludeHeadOffice] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  // const [page, setPage] = useState(1);
  // const [size, setSize] = useState(10);
  const [editData, setEditData] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [filteredData, setFilteredData] = useState([]);

  const handleHeadOffice = () => {
    setIncludeHeadOffice((prev) => !prev);
  };

  const handleFilteredDataChange = useCallback((data) => {
    setFilteredData(data);
    // console.log('Filtered Data:', data);
  }, []);

  // Get All Parent GL data
  const {
    data,
    isLoading: subLoading,
    refetch
  } = useGET(API.GetChartOfAccount_subGL, null, hasViewPermission);

  const filterByColumn = useCallback((row, _columnId, filterValue) => {
    return searchValueInColumn(row?.original, _columnId, filterValue);
  }, []);

  const commonColumns = [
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
      header: 'Is Recon GL',
      accessorKey: 'isReconGL',
      enableColumnFilter: true,
      cell: (info) => {
        let value = info.getValue();
        if (value) {
          return 'Yes';
        } else {
          return 'No';
        }
      },
      filterFn: filterByColumn
    },
    {
      header: 'Recon GL For',
      accessorKey: 'reconGLFor',
      enableColumnFilter: true,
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
          // showAction={row?.original?.isParent === 'C'}
          disabled={!row?.original?.accParent}
          actionIcons={actionIcons}
          data={row?.original}
        />
      )
    }
  ];

  const headOfficeColumn = {
    header: 'Branch',
    accessorKey: 'branchName',
    enableColumnFilter: true,
    filterFn: filterByColumn
  };

  const columns = useMemo(() => {
    let columnsToReturn = [...commonColumns];
    if (includeHeadOffice) {
      columnsToReturn.splice(5, 0, headOfficeColumn);
    }
    return columnsToReturn;
  }, [includeHeadOffice]);

  const apiListData = data?.data ?? [];

  const tableData = useMemo(() => {
    let dataToReturn = [...apiListData];
    if (!includeHeadOffice) {
      dataToReturn = dataToReturn.filter(
        (item) => item?.branchCode.toString() !== '000'
      );
    }
    return dataToReturn;
  }, [includeHeadOffice, apiListData]);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  // delete api call
  const { mutate: deleteChartOfAccount, isLoading: Loading } = useDelete(
    API.DeleteChartofAccount,
    onSuccess
  );

  // All Functionality

  const handleExport = () => {
    const transformProperties = (obj) => {
      return {
        // AccountNo: obj?.accNo,
        'GL Name': obj?.accName,
        'GL Code': obj?.accountNo,
        'GL Type': obj?.accTypeName,
        Currency: obj?.currencyCode,
        ...(includeHeadOffice && { Branch: obj?.branchName }),
        'Parent GL Code': obj?.accParent,
        'Is Recon GL': obj?.isReconGL === true ? 'Yes' : 'No',
        'Recon GL For': obj?.reconGLFor,
        Status: obj?.accStatus === true ? 'Active' : 'Inactive'
      };
    };
    exportToExcel(
      filteredData,
      'General Ledger',
      setIsLoading,
      transformProperties,
      true
    );
  };

  const handleAddBtn = () => {
    setAddBtn(true);
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setEditData({});
  };

  const handleCloseModal = () => {
    setEditData({});
    setShowModal(false);
  };

  const handleEdit = (item) => {
    if (!hasUpdatePermission) return;
    fetchEditData(item?.id);
    setShowModal((old) => !old);
    setAddBtn(false);
  };

  const handleDelete = (item) => {
    if (item?.id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          deleteChartOfAccount(item?.id);
        }
      });
    }
  };

  const fetchEditData = async (id) => {
    const parentGlIdEndpoint = `${API.GetChartOfAccountById}/${id}`;
    try {
      const response = await accountingAxiosInstance.get(parentGlIdEndpoint);
      // console.log(response?.data?.data);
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
              title={addBtn ? SUBGL_CREATE_TXT : SUBGL_LIST_TXT}
              addbtn={addBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              handleExport={handleExport}
              excelIsLoading={isLoading}
              disabledAdd={!hasAddPermission}
              disabledFilter={!hasViewPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && hasAddPermission && (
              <CreateOrUpdateSubsidiaryGL
                closeBtn={handleCloseBtn}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <>
                  {' '}
                  <div
                    className="d-flex pe-3 align-items-center justify-content-end"
                    // style={{ border: '1px solid red' }}
                  >
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id="val-includeHeadOffice"
                      name="val-includeHeadOffice"
                      checked={includeHeadOffice}
                      onChange={handleHeadOffice}
                    />
                    <label
                      className="col-form-label ps-3"
                      htmlFor="val-includeHeadOffice">
                      Include Head Office
                    </label>
                  </div>
                  <CustomTreeTable
                    columns={columns}
                    data={tableData}
                    showColumnFilters={searchLayout}
                    isTree={false}
                    isLoading={subLoading}
                    onFilteredDataChange={handleFilteredDataChange}
                  />
                </>
              ) : (
                <UnauthorizedError />
              )}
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

