import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import PageTitle from '../../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../../utils/breadcrumbText';
import CommonCardHeader from '../../common/CommonCardHeader';
import CommonFilterFields from '../../common/CommonFilterFields';
import CommonTable from '../../common/CommonTable';
import UnauthorizedError from '../../../../common/pages/Error/UnauthorizedError';
import useAccessPermission from '../../../hooks/useAccessPermission';
import CommonTooltip from '../../common/CommonTooltip';
import { formatDatewithMonth } from '../../../../utilities/dateFormatter';
import useIsSearching from '../../../hooks/useIsSearching';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import { deleteConfirmation } from '../../../../flight/helpers/swalConfirmations';
import { MdDelete, MdModeEditOutline } from 'react-icons/md';
import { AccountingComponentCode } from '../../../../constants/PermissionComponentCode';
import useDelete from '../../../hooks/use-delete';
import CommonInputFields, {
  CustomCheckbox
} from '../../common/CommonInputFields';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { FORM_TEXTS } from '../../../utils/formText';
import usePost from '../../../hooks/use-post.hook';
import usePut from '../../../hooks/use-put.hook';
import { CRUD_ACTION_TYPE } from '../../../utils/crudActionTypes';
import formatDate from '../../../utils/formatDate';

const { CONFIG_TITLE_TXT, PERIOD_TXT, PERIOD_LIST_TXT, PERIOD_CREATE_TXT } =
  BREADCRUMB_TEXT.config;

const PeriodValidationSchema = yup
  .object({
    financialYearId: yup.string().trim().required('Financial Year is required'),
    name: yup
      .string()
      .trim()
      .required('Name is required')
      .matches(/^\d+$/, 'Name must be an integer number'),
    fromDate: yup.string().trim().required('Start Date is required'),
    toDate: yup.string().trim().required('End Date is required')
  })
  .required();

const PeriodForm = ({ closeBtn, currentItem, title, refetch, options }) => {
  const {
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(PeriodValidationSchema),
    defaultValues: {
      financialYearId: '',
      name: '',
      fromDate: '',
      toDate: '',
      isActive: true
    },
    values: {
      financialYearId: currentItem?.financialYearId || '',
      name: currentItem?.name || '',
      fromDate: currentItem?.fromDate || '',
      toDate: currentItem?.toDate || '',
      isActive: currentItem?.isActive ?? true
    }
  });

  const fields = [
    {
      label: 'Financial Year',
      name: 'financialYearId',
      type: 'searchableDropdown',
      placeholder: 'Select Financial Year',
      isRequired: true,
      options: options,
      dataLabel: 'name',
      dataValue: 'id'
    },
    {
      label: 'Period name',
      name: 'name',
      type: 'text',
      placeholder: 'Enter period name',
      isRequired: true
    },
    {
      label: 'Start Date',
      name: 'fromDate',
      type: 'datePicker',
      placeholder: 'Enter start date',
      isRequired: true
    },
    {
      label: 'End Date',
      name: 'toDate',
      type: 'datePicker',
      placeholder: 'Enter end date',
      isRequired: true
    },
    {
      // label: 'Active',
      name: 'isActive',
      type: 'status'
    }
  ];

  const handleReset = () => reset();

  const onSuccess = (message) => {
    notifySuccess(message);
    closeBtn();
    refetch();
    handleReset();
  };

  //Create Period
  const { mutate } = usePost(API.AddPeriod, onSuccess);

  //Update Period
  const { mutate: PeriodUpdate } = usePut(API.updatePeriod, onSuccess);

  const onSubmit = (data) => {
    const formData = {
      ...data,
      financialYearId: parseInt(data?.financialYearId),
      fromDate: formatDate(data.fromDate),
      toDate: formatDate(data.toDate)
    };

    if (title !== CRUD_ACTION_TYPE.UPDATE) {
      mutate(formData);
    } else {
      formData.id = currentItem?.id;
      PeriodUpdate(formData);
    }
  };

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDatePickerChange = (date, name) => {
    setValue(name, formatDate(date), { shouldDirty: true });
  };

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate, { shouldDirty: true });
    }
  }, [fromDate, toDate, setValue]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  return (
    <div className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="row px-5 pt-3">
            {fields.map((item) => (
              <div className="col-6" key={item?.name}>
                <CommonInputFields
                  label={item?.label}
                  name={item?.name}
                  placeholder={item?.placeholder}
                  required={item?.isRequired}
                  type={item?.type}
                  control={control}
                  errors={errors}
                  {...(item?.type === 'searchableDropdown' && {
                    dataLabel: item?.dataLabel,
                    dataValue: item?.dataValue,
                    options: item?.options
                    // getSelectedValue: getSelectedValue
                  })}
                  {...(item?.type === 'datePicker' && {
                    canEdit: true,
                    min: item?.name === 'toDate' ? new Date(fromDate) : '',
                    onDateSelect: (e) => handleDatePickerChange(e, item?.name)
                  })}
                />
              </div>
            ))}

            <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
              <button
                type="reset"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={!isDirty}>
                {FORM_TEXTS.CLEAR}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={!isDirty}>
                {title === CRUD_ACTION_TYPE.UPDATE
                  ? FORM_TEXTS.UPDATE
                  : FORM_TEXTS.SUBMIT}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

const CreateOrUpdatePeriod = () => {
  const [searchLayout, setSearchLayout] = useState(false);
  const [addBtn, setAddBtn] = useState();
  const [searchValues, setSearchValues] = useState({});
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(20);
  const [editItem, setEditItem] = useState();
  const [title, setTitle] = useState();

  const {
    hasViewPermission,
    hasAddPermission,
    // hasDownloadPermission,
    hasUpdatePermission
  } = useAccessPermission();

  //table heading
  const headings = [
    { label: 'Financial Year', className: 'w-50', key: 'financialYearName' },
    { label: 'Name', className: '', key: 'name' },
    {
      label: 'Start Date',
      className: 'w-25',
      key: 'fromDate',
      render: (value) => formatDatewithMonth(value)
    },
    {
      label: 'End Date',
      className: 'w-25',
      key: 'toDate',
      render: (value) => formatDatewithMonth(value)
    },
    {
      label: 'Status',
      className: 'text-center',
      key: 'isActive',
      render: (value) => {
        if (value === false) {
          return <CommonTooltip text={'Inactive'}>❌</CommonTooltip>;
        } else {
          return <CommonTooltip text={'Active'}>✔️</CommonTooltip>;
        }
      }
    }
  ];

  const handleAddBtn = () => {
    setAddBtn(true);
    setTitle('');
    setEditItem('');
  };

  const handleCloseBtn = () => {
    setAddBtn(false);
    setTitle('');
    setEditItem('');
  };

  const handleCloseForm = () => {
    setAddBtn(false);
  };

  // check is in searching mode or not
  const isSearching = useIsSearching(searchValues);

  // Get fetch all
  const { data, isLoading, isError, error, refetch } = useGET(
    API.getAllPeriod + `PageNumber=${isSearching ? 1 : page}&PageSize=${size}`,
    searchValues,
    hasViewPermission
  );

  const onSuccess = (message) => {
    notifySuccess(message);
    // reset();
    refetch();
    // closeBtn()
  };

  // edit period
  const handleEdit = (item) => {
    setSearchLayout(false);

    if (item?.baseCurrYn === true) {
      setAddBtn(false);
      setEditItem(null);
    } else {
      setAddBtn(true);
      setEditItem(item);
      setTitle(CRUD_ACTION_TYPE.UPDATE);
    }
  };

  //delete period
  const { mutate, isLoading: Loading } = useDelete(API.deletePeriod, onSuccess);

  const handleDelete = (item) => {
    if (item?.baseCurrYn === true) {
      let id = null;
    } else {
      let id = item?.id;
      if (id) {
        deleteConfirmation().then((result) => {
          if (result.isConfirmed) {
            mutate(id);
          }
        });
      }
    }
  };

  //get financial dropdown
  const { data: financialYearData, isLoading: financialYearLoading } = useGET(
    API.fiscaldropdownyear + (addBtn ? '?isActive=true' : '')
  );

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

  const searchFields = [
    {
      label: 'Start Date',
      name: 'FromDate',
      type: 'date',
      placeholder: 'Enter Start Date'
    },
    {
      label: 'Financial Year',
      name: 'FinancialYearId',
      type: 'dropdown',
      options: financialYearData?.data,
      isSearchable: true,
      dataLabel: 'name',
      dataValue: 'id',
      placeholder: 'Select Financial Year'
    },
    {
      label: 'End Date',
      name: 'ToDate',
      type: 'date',
      placeholder: 'Enter End Date'
    },
    {
      label: 'Status',
      name: 'IsActive',
      type: 'status',
      placeholder: 'Select Status'
    }
  ];

  return (
    <Fragment>
      <PageTitle
        activeMenu={PERIOD_TXT}
        motherMenu={CONFIG_TITLE_TXT}
        pageContent={PERIOD_TXT}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={addBtn ? PERIOD_CREATE_TXT : PERIOD_LIST_TXT}
              handleAdd={handleAddBtn}
              handleClose={handleCloseBtn}
              setSearchLayout={setSearchLayout}
              searchlayout={searchLayout}
              disabledFilter={!hasViewPermission}
              addbtn={addBtn}
              disabledAdd={!hasAddPermission}
              //   handleExport={handleExport}
              //   enableExport={hasDownloadPermission}
              //   excelIsLoading={excelLoading}
            />

            {addBtn && (hasAddPermission || hasUpdatePermission) && (
              <PeriodForm
                closeBtn={handleCloseForm}
                currentItem={editItem}
                title={title}
                refetch={refetch}
                options={
                  financialYearData?.data?.length > 0
                    ? financialYearData?.data
                    : []
                }
              />
            )}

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
                  // actionIcons={actionIcons}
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
    </Fragment>
  );
};

export default CreateOrUpdatePeriod;

