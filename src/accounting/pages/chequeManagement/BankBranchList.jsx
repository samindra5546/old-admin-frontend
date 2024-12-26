import React, { useState } from 'react';
import { FaList } from 'react-icons/fa';
import {
  MdDelete,
  MdModeEditOutline,
  MdOutlineRemoveRedEye
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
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
import { Col, Modal, Row } from 'react-bootstrap';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import { convertToTitleCase } from '../../../utilities/helperUtils';
import { API } from '../../api/endpoints';
import CommonModal from '../../components/common/CommonModal';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import useAccessPermission from '../../hooks/useAccessPermission';
import useIsSearching from '../../hooks/useIsSearching';
import { allowOnlyIntegerNumber } from '../../utils/commonFunc';

const BankBranchList = () => {
  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission
    // hasUpdatePermission
  } = useAccessPermission();

  const { BANK_BRANCH_LIST, MOTHER_MENU, BANK_BRANCH } =
    BREADCRUMB_TEXT.chequeManagement;

  const [isAdd, setIsAdd] = useState(false);
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [bankBranchId, setBankBranchId] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const navigate = useNavigate();

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const handleClose = () => setShowViewModal(false);

  const handleAddBtn = () => {
    setIsAdd(true);
    navigate(`${CHEQUE_MODIFY_CREATE}`, {
      state: { data: {}, mode: 'create' }
    });
  };

  const navigateWithFilter = (item) => {
    navigate('/cheque-bank-acc', {
      state: {
        filtering: {
          bankId: item?.bankId,
          bankBranchId: item?.id
        },
        route: 'cheque-bank-branch'
      }
    });
  };

  const {
    data: { data: bankBranchInfo } = {},
    isLoading: isBankBranchInfoLoading,
    refetch: isBankBranchInfoRefech
  } = useGET(`${API.BANK_BRANCH_ID}/${bankBranchId}`, {}, !!bankBranchId);

  const handleCloseBtn = () => {
    setIsAdd(false);
  };

  const handleView = ({ id } = {}) => {
    if (!id) return;

    setBankBranchId(id);
    setShowViewModal(true);
  };

  const handleEdit = (data) => {
    navigate(`${CHEQUE_MODIFY_UPDATE}`, { state: { data, mode: 'update' } });
  };

  const onSuccess = (message) => {
    notifySuccess(message);
    refetch();
  };

  //Delete Bank
  const branchDeleteEndpoint = API.DEL_BANK_BRANCH;
  const { mutate: DeleteBranch, isLoading: Loading } = useDelete(
    branchDeleteEndpoint,
    onSuccess
  );

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          DeleteBranch(id);
        }
      });
    }
  };

  const handleExport = () => {
    const fileName = 'Bank Branch';
    downloadExcel(API.EXCEL_BRANCH, searchValues, fileName);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all branch list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.BANK_BRANCH_LIST +
      `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  // Get all bank dropdown list
  const { data: bankDropdown } = useGET(API.DROPDOWN_BANK);

  const headings = [
    { label: 'Bank Name', className: '', key: 'bankName' },
    { label: 'Branch Name', className: '', key: 'branchName' },
    { label: 'Routing Number', className: '', key: 'routingNumber' },
    // { label: 'Mobile', className: '', key: 'mobileNo' },
    { label: 'Land Phone', className: '', key: 'landPhoneNo' },
    { label: 'Email', className: '', key: 'email' }
    // { label: 'Fax', className: '', key: 'fax' },
    // { label: 'Website', className: '', key: 'website' },
    // { label: 'Postal Code', className: '', key: 'postalCode' },
    // { label: 'Address', className: '', key: 'address' }
  ];

  const actionIcons = [
    {
      icon: <MdOutlineRemoveRedEye color="white" size={16} />, // Edit icon
      handler: handleView,
      bgColor: 'btn-primary',
      tooltip: 'View',
      componentCode: AccountingComponentCode.View
    },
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
    },
    {
      icon: <FaList color="white" size={14} />, // Delete icon
      handler: navigateWithFilter,
      bgColor: 'btn-primary',
      tooltip: 'Details'
    }
  ];

  const searchFields = [
    {
      label: 'Bank Name',
      // name: 'bankName',
      placeholder: 'Choose a Bank',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'bankId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: bankDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Bank Branch Name',
      name: 'branchName',
      type: 'text',
      placeholder: 'Enter Branch Name'
    },
    {
      label: 'Postal Code',
      name: 'postalCode',
      type: 'text',
      placeholder: 'Enter Postal Code'
    },
    {
      label: 'Routing Number',
      name: 'routingNumber',
      type: 'text',
      placeholder: 'Enter Bank Routing Number',
      onKeyPress: allowOnlyIntegerNumber
    }
  ];

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={BANK_BRANCH} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_BRANCH_LIST}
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

            <CommonModal onClose={handleClose} size={'xl'} show={showViewModal}>
              <Modal.Header closeButton>
                <Modal.Title>Bank Branch Details</Modal.Title>
              </Modal.Header>
              <Modal.Body>
                <Row>
                  {Object.entries(bankBranchInfo || {})
                    ?.filter(([key]) => key !== 'id' && key !== 'bankId')
                    ?.map(([key, value]) => (
                      <Col
                        key={key}
                        lg={6}
                        className="border rounded py-2 px-3">
                        <p className="fs-5 mb-0 text-dark">
                          <span className="font-w600">
                            {convertToTitleCase(key)}:{' '}
                          </span>
                          <span>{value || ''}</span>
                        </p>
                      </Col>
                    ))}
                </Row>
              </Modal.Body>
            </CommonModal>
          </div>
        </div>
      </div>
    </>
  );
};

export default BankBranchList;
