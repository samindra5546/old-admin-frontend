import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaList } from 'react-icons/fa';
import { MdClose, MdDelete, MdModeEditOutline } from 'react-icons/md';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../flight/helpers/swalConfirmations';
import chequeMgmtBankAddSchema from '../../components/centralconfiguration/validation/chequeMgmtBankAdd';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import CommonFilterFields from '../../components/common/CommonFilterFields';
import CommonModal from '../../components/common/CommonModal';
import CommonTable from '../../components/common/CommonTable';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';

//CRUD HOOKS
import { API } from '../../api/endpoints';
import useDelete from '../../hooks/use-delete';
import useExcelDownload from '../../hooks/use-download-excel';
import useGET from '../../hooks/use-get.hook';
import usePost from '../../hooks/use-post.hook';
import usePut from '../../hooks/use-put.hook';
import useIsSearching from '../../hooks/useIsSearching';

import { useNavigate } from 'react-router-dom';
import UnauthorizedError from '../../../common/pages/Error/UnauthorizedError';
import { AccountingComponentCode } from '../../../constants/PermissionComponentCode';
import CommonInputFields from '../../components/common/CommonInputFields';
import useAccessPermission from '../../hooks/useAccessPermission';
import detectFormChange from '../../utils/detectFormChange';
import styles from './common.module.css';

const BankList = () => {
  const { BANK_LIST, MOTHER_MENU, BANK_INFO } =
    BREADCRUMB_TEXT.chequeManagement;

  const { downloadExcel, isLoading: excelLoading } = useExcelDownload();

  const [isAdd, setIsAdd] = useState(false);
  const [editableItem, setEditableItem] = useState({});
  const [searchLayout, setSearchLayout] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);

  const navigate = useNavigate();

  const {
    hasViewPermission,
    hasAddPermission,
    hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  const headings = [
    { label: 'Bank Name', className: '', key: 'bankName' },
    { label: 'Bank Short Name', className: '', key: 'bankShortName' },
    { label: 'Swift Code', className: '', key: 'swiftCode' }
    // { label: 'Created Info', className: '', key: 'createdAt' }
  ];

  const handleEdit = (data) => {
    setIsAdd(true);
    setIsUpdating(true);
    setEditableItem(data);
  };

  const handleAddBtn = () => {
    setIsAdd(true);
  };

  const modalClose = () => {
    setIsAdd(false);
    setIsUpdating(false);
    setEditableItem({});
    reset();
  };

  const handleExport = () => {
    const fileName = 'Bank Info';
    downloadExcel(API.EXCEL_BANK, searchValues, fileName);
  };

  const {
    handleSubmit,
    reset,
    control,
    setValue,
    // clearErrors,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(chequeMgmtBankAddSchema),
    values: {
      bankName: editableItem?.bankName,
      bankShortName: editableItem?.bankShortName,
      swiftCode: editableItem?.swiftCode,
    }
  });

  const watchedValues = watch();
  const [isFormChanged, setIsFormChanged] = useState(false);

  useEffect(() => {
    const { id, ...rest } = editableItem;
    const isValueChanged = detectFormChange(watchedValues, rest);
    setIsFormChanged(isValueChanged);
  }, [watchedValues, editableItem]);

  const onSuccess = (message) => {
    notifySuccess(message);
    modalClose();
    refetch();
    fnClear();
  };

  //Create Bank
  const addBankEndPint = API.ADD_BANK;
  const { mutate: AddBank, isLoading: addBankInProgress } = usePost(
    addBankEndPint,
    onSuccess
  );

  //Update Bank
  const bankUpdateEndpoint = API.UPDATE_BANK;
  const { mutate: UpdateBank, isLoading: updateBankInProgress } = usePut(
    bankUpdateEndpoint,
    onSuccess
  );

  //Delete Bank
  const bankDeleteEndpoint = API.DEL_BANK;
  const { mutate } = useDelete(bankDeleteEndpoint, onSuccess);

  const handleDelete = (item) => {
    let id = item?.id;
    if (id) {
      deleteConfirmation().then((result) => {
        if (result.isConfirmed) {
          mutate(id);
        }
      });
    }
  };

  const onSubmit = (data) => {
    if (isUpdating) {
      data.id = editableItem?.id;
      UpdateBank(data);
    } else {
      AddBank(data);
    }
  };

  // clear form data
  const fnClear = () => {
    if (isUpdating) {
      setValue('bankName', editableItem?.bankName);
      setValue('bankShortName', editableItem?.bankShortName);
    } else {
      reset();
    }
  };

  // const handleKeyPress = (event) => {
  //   const inputChar = String.fromCharCode(event.charCode);
  //   const regex = /^[A-Za-z\s]+$/; // Allow letters (A-Z, a-z) and space

  //   if (!regex.test(inputChar)) {
  //     event.preventDefault(); // Prevent input of other characters
  //   }
  // };

  const navigateWithFilter = (item) => {
    navigate('/cheque-bank-acc', {
      state: {
        filtering: {
          bankId: item?.id
        },
        route: 'cheque-bank-info'
      }
    });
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
    },
    {
      icon: <FaList color="white" size={14} />, // Delete icon
      handler: navigateWithFilter,
      bgColor: 'btn-primary',
      tooltip: 'Details'
    }
  ];

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get all bank list
  const { data, isLoading, refetch } = useGET(
    API.BANK_LIST + `?PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  return (
    <>
      <PageTitle motherMenu={MOTHER_MENU} activeMenu={BANK_INFO} />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={BANK_LIST}
              handleAdd={handleAddBtn}
              handleClose={modalClose}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              // addbtn={addbtn}
              handleExport={handleExport}
              excelIsLoading={excelLoading}
              refetch={refetch}
              disabledFilter={!hasViewPermission}
              disabledAdd={!hasAddPermission}
              enableExport={hasDownloadPermission}
            />

            {/*...................... Modal Form ......................*/}
            {isAdd && (hasAddPermission || hasUpdatePermission) && (
              <CommonModal show={true} size={'lg'}>
                <div>
                  <div className="d-flex justify-content-between">
                    <h3>{isUpdating ? `Update` : `Add`} Bank Info</h3>
                    <div
                      onClick={modalClose}
                      className={styles.hoverEffectPointer}>
                      <MdClose size={16} />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)}>
                    <>
                      {fields.map((field, index) => (
                        <CommonInputFields
                          key={index}
                          label={field.label}
                          name={field.name}
                          control={control}
                          type={'text'}
                          errors={errors}
                          placeholder={field.placeholder}
                          required
                        />
                      ))}
                      <div className="d-flex justify-content-end gap-3 mt-4">
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={fnClear}
                          disabled={
                            !isFormChanged ||
                            addBankInProgress ||
                            updateBankInProgress
                          }>
                          Reset
                        </button>

                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={
                            !isFormChanged ||
                            addBankInProgress ||
                            updateBankInProgress
                          }>
                          {isUpdating ? `Update` : `Submit`}
                        </button>
                      </div>
                    </>
                  </form>
                </div>
              </CommonModal>
            )}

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

export default BankList;

const fields = [
  {
    name: 'bankName',
    label: 'Bank Name',
    placeholder: 'Enter Bank Name'
  },
  {
    name: 'bankShortName',
    label: 'Short Name',
    placeholder: 'Enter Bank Short Name'
  },
  {
    name: 'swiftCode',
    label: 'Swift Code',
    placeholder: 'Enter Swift Code'
  }
];

const searchFields = [
  {
    label: 'Bank Name',
    name: 'bankName',
    type: 'text',
    placeholder: 'Enter Bank Name'
  },
  {
    label: 'Bank Short Name',
    name: 'bankShortName',
    type: 'text',
    placeholder: 'Enter Bank Short Name'
  },
  {
    label: 'Swift Code',
    name: 'SwiftCode',
    type: 'text',
    placeholder: 'Enter Swift Code'
  }
];

