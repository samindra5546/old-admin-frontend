import React, { useEffect, useState } from 'react';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { useLocation, useNavigate } from 'react-router-dom';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import {
  CHEQUE_MODIFY_CREATE,
  CHEQUE_MODIFY_UPDATE
} from '../../utilities/pathName';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

//CRUD HOOKS
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';

const BankAccountList = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const { BANK_ACC_LIST, MOTHER_MENU, BANK_ACC } =
    BREADCRUMB_TEXT.chequeManagement;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const navigate = useNavigate();
  const location = useLocation();
  const externalFilter = location.state?.filtering;
  const callbackRoute = location.state?.route;
  // console.log(externalFilter);

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [selectedBankId, setSelectedBankId] = useState(null);

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  useEffect(() => {
    setSearchValues(externalFilter ? { ...externalFilter } : {});
    setSearchLayout(externalFilter ? true : false);
  }, [externalFilter]);

  const handleAddBtn = () => {
    setIsAdd(true);
    navigate(`${CHEQUE_MODIFY_CREATE}`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const handleCloseBtn = () => {
    setIsAdd(false);
  };

  const handleEdit = (data) => {
    navigate(`${CHEQUE_MODIFY_UPDATE}`, { state: { data, mode: 'update' } });
  };

  //Delete Account
  const branchDeleteEndpoint = API.DEL_BANK_ACCOUNT;
  const { mutate: DeleteAccount, isLoading: Loading } = useDelete(
    branchDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteAccount(id);
        }
      });
    }
  };

  const handleExport = () => {
    const fileName = 'Bank Account';
    downloadExcel(API.EXCEL_ACCOUNT, searchValues, fileName);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all account list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.BANK_ACCOUNT_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all bank dropdown list
  const { data: bankDropdown } = useGET(API.DROPDOWN_BANK);
  // Get all bank branch dropdown list
  const { data: bankBranchDropdown } = useGET(API.DROPDOWN_BANK_BRANCH, {
    bankId: selectedBankId
  });

  const getSelectedValue = (data) => {
    if (data?.id) {
      setSelectedBankId(data?.id);
    } else {
      setSelectedBankId(null);
    }
  };

  const headings = [
    { label: 'Bank Name', className: '', key: 'bankName' },
    { label: 'Branch Name', className: '', key: 'bankBranchName' },
    { label: 'Account Type', className: '', key: 'bankAccountTypeName' },
    { label: 'Account Name', className: '', key: 'bankAccountName' },
    { label: 'Account Number', className: '', key: 'bankAccountNo' },
    { label: 'Recon GL Code', className: '', key: 'accountNo' },
    { label: 'GL Name', className: '', key: 'chartofAccountName' }
    // { label: 'COA Account', className: '', key: 'chartofAccountName' },
    // { label: 'COA Acc No', className: '', key: 'accountNo' }
  ];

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

  const searchFields = [
    {
      label: 'Account Name',
      name: 'bankAccountName',
      type: 'text',
      placeholder: 'Enter Account Name'
    },
    {
      label: 'Account Number',
      name: 'bankAccountNo',
      type: 'text',
      placeholder: 'Enter Account Number'
    },
    {
      label: 'Bank Name',
      placeholder: 'Choose a Bank',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'bankId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: bankDropdown?.data,
      isSearchable: true,
      onChangeHandler: getSelectedValue
    },
    {
      label: 'Branch Name',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'bankBranchId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK_BRANCH,
      options: bankBranchDropdown?.data,
      isSearchable: true
    }
  ];

  return (
    <>
      <PageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={BANK_ACC}
        isBack={!!callbackRoute}
        isBackCallback={
          !!callbackRoute ? () => navigate(`/${callbackRoute}`) : null
        }
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_ACC_LIST}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              addbtn={isAdd}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Filter Component  ......................*/}
            {searchLayout && hasViewPermission && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              {hasViewPermission ? (
                <CommonTable
                  headings={headings}
                  data={data?.data}
                  isLoading={isLoading}
                  actionIcons={actionIcons}
                  page={page}
                  setPage={setPage}
                  size={size}
                  setSize={setSize}
                  refetch={refetch}
                  isActionSticky
                />
              ) : (
                <UnauthorizedError />
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankAccountList;
