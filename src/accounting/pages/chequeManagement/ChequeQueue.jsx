import React, { useState } from 'react';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import { MdModeEditOutline, MdClose, MdBackHand } from 'react-icons/md';
import CommonModal from '../../components/common/CommonModal';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import { Tabs, Tab } from 'react-bootstrap';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonTable from '../../components/common/CommonTable';
import chequeMgmtChequeAddSchema, {
  chequeUpdateSchema
} from '../../components/centralconfiguration/validation/chequeMgmtChequeAddSchema';
import { formatDatewithMonth } from '../../../utilities/dateFormatter';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import styles from './common.module.css';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useExcelDownload from '../../hooks/use-download-excel';
import useIsSearching from '../../hooks/useIsSearching';
import useGET from '../../hooks/use-get.hook';
import usePut from '../../hooks/use-put.hook';

import ChequeQueueUpdate from './ChequeQueueUpdate';

const ChequeQueue = () => {
  const { CHEQUE_LIST, MOTHER_MENU, CHEQUE } = BREADCRUMB_TEXT.chequeManagement;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAction, setIsAction] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);

  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [key, setKey] = useState('receive');

  const handleAction = (data) => {
    setIsAction(true);
    setEditableItem(data);
  };

  const handleUpdate = (data) => {
    setIsUpdate(true);
    setEditableItem(data);
    // console.log(data);
  };

  const modalClose = () => {
    setIsAction(false);
    setIsUpdate(false);
    setEditableItem({});
  };

  const handleExport = () => {
    const fileName = 'Cheques';
    downloadExcel('endpoint', searchValues, fileName);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all cheque list
  const { data, isLoading, isError, error, refetch } = useGET(
    API.CHEQUE_LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues
  );

  // Get all bank dropdown list
  const { data: bankDropdown } = useGET(API.DROPDOWN_BANK, null, searchLayout);

  // Get all bank branch dropdown list
  const { data: bankBranchDropdown } = useGET(
    API.DROPDOWN_BANK_BRANCH,
    null,
    searchLayout
  );

  // Get all bank account dropdown list
  const { data: bankAccDropdown } = useGET(
    API.DROPDOWN_ACCOUNT,
    null,
    searchLayout
  );

  const {
    register: regForAction,
    handleSubmit: submitForAction,
    reset: resetForAction,
    // control,
    setValue: setValueForAction,
    // clearErrors,
    formState: { errors: regErrors }
  } = useForm({
    resolver: yupResolver(chequeMgmtChequeAddSchema),
    // defaultValues: {
    //   isActive: true
    // },
    values: {
      status: editableItem?.status,
      remarks: editableItem?.remarks
    }
  });

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Update Cheque status
  const bankUpdateEndpoint = API.UPDATE_CHEQUE_STATUS;
  const { mutate: UpdateChequeStatus, isLoading: updateChequeInProgress } =
    usePut(bankUpdateEndpoint, onSuccess);

  const handleUpdateStatus = (data) => {
    // console.log(data);
    if (isAction) {
      data.id = editableItem?.id;
      UpdateChequeStatus(data);
    }
    // else {
    //   AddBank(data);
    // }
  };

  // clear form data
  const fnClear = () => {
    if (isAction) {
      setValueForAction('status', editableItem?.status);
      setValueForAction('remarks', editableItem?.remarks);
    } else {
      resetForAction();
    }
  };

  const headings = [
    {
      label: 'Action Date',
      className: 'w-20',
      key: 'actionDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    { label: 'Bank Name', className: '', key: 'bankName' },
    { label: 'Branch Name', className: '', key: 'bankBranchName' },
    { label: 'Account Number', className: '', key: 'bankAccountNo' },
    { label: 'Transaction Number', className: '', key: 'transactionNo' },
    { label: 'Cheque Number', className: '', key: 'chequeNo' },
    // { label: 'Cheque Type', className: '', key: 'chequeType' },
    { label: 'Status', className: '', key: 'statusName' },
    { label: 'Amount', className: '', key: 'chequeAmount' },
    {
      label: 'Pass Date',
      className: '',
      key: 'passDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    {
      label: 'Expired Date',
      className: '',
      key: 'expireDate',
      render: (value) => {
        if (value) {
          return formatDatewithMonth(value);
        }
      }
    },
    { label: 'Party', className: '', key: 'party' },
    { label: 'Remarks', className: '', key: 'remarks' }
  ];

  const searchFields = [
    {
      label: 'Bank Name',
      placeholder: 'Choose a Bank',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BankId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK,
      options: bankDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Branch Name',
      placeholder: 'Choose a Branch',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BankBranchId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_BANK_BRANCH,
      options: bankBranchDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Account Name',
      placeholder: 'Choose an Account',
      dataLabel: 'name',
      dataValue: 'id',
      name: 'BanKAccountId',
      type: 'dropdown',
      // asyncOptionsUrl: API.DROPDOWN_ACCOUNT,
      options: bankAccDropdown?.data,
      isSearchable: true
    },
    {
      label: 'Transaction No.',
      name: 'TransactionNo',
      type: 'text',
      placeholder: 'Enter Transaction Number '
    },
    {
      label: 'Cheque Number',
      name: 'ChequeNo',
      type: 'text',
      placeholder: 'Enter Cheque Number '
    },
    {
      label: 'Pass Date',
      name: 'PassDate',
      type: 'date',
      placeholder: 'Enter Transaction Date'
    },
    {
      label: 'Expiry Date',
      name: 'ExpireDate',
      type: 'date',
      placeholder: 'Enter Transaction Date'
    },
    {
      label: 'Action Date',
      name: 'ActionDate',
      type: 'date',
      placeholder: 'Enter Transaction Date'
    },
    {
      label: 'Party Name',
      name: 'Party',
      type: 'text',
      placeholder: 'Enter Party Name'
    },
    {
      label: 'Cheque Type',
      name: 'ChequeType',
      type: 'text',
      placeholder: 'Enter Cheque Type'
    }
  ];

  // Get all cheque statuses
  const { data: chequeStatus } = useGET(API.DROPDOWN_CHEQUE_STATUS);

  //actions
  const actionIcons = [
    {
      icon: <MdModeEditOutline color="white" size={16} />, // Edit icon
      handler: handleUpdate,
      bgColor: 'btn-primary',
      tooltip: 'Edit'
    },
    {
      icon: <MdBackHand color="white" size={16} />, // Action icon
      handler: handleAction,
      bgColor: 'btn-danger',
      tooltip: 'Action'
    }
  ];

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={CHEQUE} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={CHEQUE_LIST}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              handleExport={handleExport}
              enableExport
              excelIsLoading={excelLoading}
              refetch={refetch}
              disabledAdd
            />
            {/*...................... Modal Form For Action ......................*/}
            {/* {isAction && ( */}
            <CommonModal show={isAction}>
              <div>
                <div className="d-flex justify-content-between">
                  <div>
                    <h3>Action</h3>
                    <p className="fs-4">
                      (
                      {editableItem?.transactionNo
                        ? `Transaction: ${editableItem.transactionNo}`
                        : ''}
                      )
                    </p>
                  </div>
                  <div
                    onClick={modalClose}
                    className={styles.hoverEffectPointer}>
                    <MdClose size={16} />
                  </div>
                </div>

                <form onSubmit={submitForAction(handleUpdateStatus)}>
                  <>
                    <div className="form-group mb-3 row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-status">
                        Action Name
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-12">
                        <select
                          className="form-select"
                          id="val-status"
                          name="val-status"
                          {...regForAction('status')}>
                          <option value={''} hidden>
                            Please Select Account Type
                          </option>
                          {chequeStatus?.data?.map(({ name, id }) => (
                            <option value={id} key={id}>
                              {name}
                            </option>
                          ))}
                        </select>
                        {regErrors && (
                          <p className="text-danger m-0">
                            {regErrors.status?.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="form-group row">
                      <label
                        className="col-lg-12 col-form-label"
                        htmlFor="val-remarks">
                        Remarks
                        <span className="text-danger">&nbsp;*</span>
                      </label>
                      <div className="col-lg-12">
                        <textarea
                          type="text"
                          className="form-control"
                          id="val-remarks"
                          name="val-remarks"
                          placeholder="Enter Bank Short Name"
                          {...regForAction('remarks')}
                          // onChange={handleKeyPress}
                        />
                        {regErrors && (
                          <p className="text-danger m-0">
                            {regErrors.remarks?.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="d-flex justify-content-end gap-3 mt-4">
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={fnClear}
                        disabled={updateChequeInProgress}>
                        Reset
                      </button>

                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={updateChequeInProgress}>
                        Save
                      </button>
                    </div>
                  </>{' '}
                </form>
              </div>
            </CommonModal>

            <CommonModal show={isUpdate} size={'lg'}>
              <div>
                <div className="d-flex justify-content-between">
                  <div>
                    <h3>Update </h3>
                    <p className="fs-4">
                      (
                      {editableItem?.transactionNo
                        ? `Transaction: ${editableItem.transactionNo}`
                        : ''}
                      )
                    </p>
                  </div>
                  <div
                    onClick={modalClose}
                    className={styles.hoverEffectPointer}>
                    <MdClose size={16} />
                  </div>
                </div>

                <ChequeQueueUpdate
                  data={editableItem}
                  modalClose={modalClose}
                  refresh={refetch}
                />
              </div>
            </CommonModal>

            {/*...................... Filter Component  ......................*/}
            {searchLayout && (
              <CommonFilterFields
                fields={searchFields}
                getSearchFieldsValue={setSearchValues}
                searchValues={searchValues}
                refetch={refetch}
              />
            )}

            <div className="card-body">
              <Tabs
                defaultActiveKey="receive"
                id="uncontrolled-tab-example"
                className="mb-3"
                style={{ fontWeight: 'bold', fontSize: '15px' }}
                onSelect={(key) => {
                  setKey(key);
                  // setVoucherInfo({});
                  // setVoucherDetails([]);
                  // setIsView(false);
                }}>
                <Tab eventKey="receive" title="Receive Queue">
                  <CommonTable
                    headings={headings}
                    data={
                      data?.data?.data?.length > 0
                        ? data?.data?.data?.filter(
                            (item) => item.chequeType === 1
                          )
                        : []
                    }
                    isLoading={isLoading}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetch}
                    isActionSticky
                  />
                </Tab>
                <Tab eventKey="payment" title="Payment Queue">
                  <CommonTable
                    headings={headings}
                    data={
                      data?.data?.data?.length > 0
                        ? data?.data?.data?.filter(
                            (item) => item.chequeType === 2
                          )
                        : []
                    }
                    isLoading={isLoading}
                    actionIcons={actionIcons}
                    page={page}
                    setPage={setPage}
                    size={size}
                    setSize={setSize}
                    refetch={refetch}
                    isActionSticky
                  />
                </Tab>
              </Tabs>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChequeQueue;

