import { Fragment, useEffect, useState, useTransition } from 'react';
import 'react-datepicker/dist/react-datepicker.css';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';

import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';

// import { RiCheckboxCircleFill, RiCloseCircleFill } from 'react-icons/ri';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import { API } from '../../api/endpoints';
import { CreateOrUpdateCashFlow } from '../../components/centralconfiguration/cashFlowStatement/create-or-update-cashFlow.component';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import CommonTooltip from '../../components/common/CommonTooltip';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { CRUD_ACTION_TYPE } from '../../utils/crudActionTypes';

const {
  CONFIG_TITLE_TXT,
  CASHFLOW_TXT,
  CASHFLOW_LIST_TXT,
  CASHFLOW_CREATE_TXT
} = BREADCRUMB_TEXT.config;

function CashFlowStatement() {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const [editData, setEditData] = useState(null);
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState(false);
  const [page, setPage] = useState(1);
  const [searchPage, setSearchPage] = useState(1);
  const [size, setSize] = useState(20);
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [searchValues, setSearchValues] = useState({ isActive: true });

  //heading table
  const headings = [
    { label: 'Code', className: 'w-25', key: 'code' },
    { label: 'Caption', className: 'w-25', key: 'caption' },
    { label: 'Level', className: 'w-25', key: 'level' },
    { label: 'Parent', className: 'w-25', key: 'parentCaption' },
    { label: 'Order', className: 'w-25', key: 'order' },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return (
            <CommonTooltip text="Inactive" placement="top">
              ❌
            </CommonTooltip>
          );
        } else {
          return (
            <CommonTooltip text="Active" placement="top">
              ✔️
            </CommonTooltip>
          );
        }
      }
    }
  ];

  // All Functionality
  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();
  const cashflow = API.CashFlowExport;
  const handleExport = () => {
    const fileName = 'CashFLowData';
    downloadExcel(cashflow, searchValues, fileName);
  };

  const handleCloseForm = () => {
    setAddBtn(false);
    setEditData(null);
    setTitle('');
  };

  // All Functionality
  const handleAddBtn = () => {
    startTransition(() => {
      setAddBtn(true);
    });
  };

  // const handleCloseBtn = () => {
  //   setAddBtn(false);
  // };

  // check is searching or not
  const isSearching = useIsSearching(searchValues);

  // fetch all CSF
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetAllCaptions +
      `?PageNumber=${isSearching ? searchPage : page}&PageSize=${size}`,
    { ...searchValues },
    hasViewPermission
  );

  // Get Valid Caption Parent
  const captionParent = API.GetCaptionParent;
  const { data: parentData } = useGET(`${captionParent}`);

  const handleEdit = (item) => {
    // fetchEditData(item?.id);
    setEditData(item);
    setAddBtn(true);
    setTitle(CRUD_ACTION_TYPE.UPDATE);
    setSearchLayout(false);

    // let id = item?.id
    // mutate(id)
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
    // closeBtn()
  };

  // delete Parent Details
  const DeleteCaptionEndPoint = API.DeleteCaptions;
  const { mutate: DeleteCaption, isLoading: Loading } = useDelete(
    DeleteCaptionEndPoint,
    onSuccess
  );

  // delete Parent Detail
  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteCaption(id);
        }
      });
    }
  };

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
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

  useEffect(() => {
    isSearching ? setPage(1) : setSearchPage(1);
  }, [isSearching, searchValues]);

  const searchFields = [
    {
      label: 'Code',
      name: 'code',
      type: 'text',
      placeholder: 'Enter Code',
      isRequired: true
    },
    {
      label: 'Caption',
      name: 'caption',
      type: 'text',
      placeholder: 'Enter Caption',
      isRequired: true
    },
    {
      label: 'Level',
      name: 'level',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true
    },
    {
      label: 'Parent',
      name: 'parentId',
      type: 'dropdown',
      placeholder: 'Select one',
      isRequired: false,
      dataLabel: 'name',
      dataValue: 'id',
      options: parentData?.data ?? []
    },
    {
      label: 'Order',
      name: 'order',
      type: 'number',
      placeholder: 'Eg: 1 or 2 or 3',
      isRequired: true
    },
    {
      label: 'Status',
      name: 'isActive',
      placeholder: 'Status',
      type: 'status',
      isRequired: true
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={CASHFLOW_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={CASHFLOW_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? CASHFLOW_CREATE_TXT : CASHFLOW_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseForm}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={addBtn}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <CreateOrUpdateCashFlow
                closeBtn={handleCloseForm}
                editItem={editData}
                title={title}
                refetch={refetch}
              />
            )}

            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields
                  .filter(({ name }) => name !== 'order' && name !== 'level')
                  .map(({ isRequired, ...rest }) => ({ ...rest }))}
                getSearchFieldsValue={setSearchValues}
                refetch={refetch}
                searchValues={searchValues}
                setSearchPage={setSearchPage}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={isSearching ? searchPage : page}
                  setPage={isSearching ? setSearchPage : setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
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

export default CashFlowStatement;
