import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import usePost from '../../../hooks/use-post.hook';

import { MdRemoveCircle } from 'react-icons/md';

import { format } from 'date-fns';
import { Button, Table } from 'react-bootstrap';
import { BiSearch } from 'react-icons/bi';
// import { useUserContext } from '../../../../context/UserProvider';
import { toast } from 'react-toastify';
import { notifySuccess } from '../../../../flight/components/SharedLayouts/Toaster';
import accountingAxiosInstance from '../../../utils/accountingAxiosInstance';
import { ErrorResponseHandler } from '../../../utils/error-handler';
import { FORM_TEXTS } from '../../../utils/formText';
import CommonInputFields, {
  AutoComplete,
  CustomBooleanRadio,
  CustomCheckbox
} from '../../common/CommonInputFields';
import SearchModal from '../../common/SearchModal';
import TableNoDataFound from '../../common/TableNoDataFound';
import BranchWiseGlValidationSchema from '../validation/branchWise-GL-validation-schema';

export const CreateorUpdateGlMapping = () =>
  // { refetch }
  {
    //STATES
    const [tableData, setTableData] = useState([]);
    const [addSameData, setAddSameData] = useState(false);
    const [showModal, setShowModal] = useState(false);
    // const { userData } = useUserContext();
    const [glCodeId, setGLCodeId] = useState('');

    const {
      handleSubmit,
      setValue,
      watch,
      reset,
      control,
      formState: { errors, isDirty }
    } = useForm({
      resolver: yupResolver(BranchWiseGlValidationSchema),
      defaultValues: {
        glCode: '',
        glName: '',
        virtualAccountId: '',
        virtualAccountNo: '',
        branchName: '',
        branchValue: '',
        accStatus: true,
        accLevel: '',
        accCurrCode: '',
        allowAutoTransaction: true,
        allowManualTransaction: true
      }
    });

    // custom drop-down-label maker
    const fnCustomLabel = (label) => {
      const fLabel = `${label.name} - ${label.code}`;
      return fLabel;
    };

    // form-text
    const { CLEAR, ADD, SAVE } = FORM_TEXTS;

    //success response
    const onSuccess = (message) => {
      notifySuccess(message);
      reset();
      setTableData([]);
      setGLCodeId('');
    };

    //post GlCodeMapping
    const AddGlCodeMapping = API.AddGlCodeMapping;
    const { mutate, isLoading } = usePost(AddGlCodeMapping, onSuccess);

    const onSubmit = async (data) => {
      const cTableData = JSON.parse(localStorage.getItem('tableData')) ?? [];

      if (
        cTableData &&
        cTableData.some(
          (submittedData) =>
            submittedData?.virtualAccountNo === data?.virtualAccountNo &&
            submittedData?.branchValue?.id === data?.branchValue?.id
        )
      ) {
        setAddSameData(true);
      } else {
        if (data?.glCode?.length !== 0 && data?.branchValue?.id) {
          const _accNo = data?.virtualAccountNo;
          const _branchCode = data?.branchValue?.code;

          const _actualGLCode = await getActualAccountNo(_accNo, _branchCode);

          const _data = {
            ...data,
            actualGLCode: _actualGLCode
          };

          const newTableData = [...cTableData, _data];

          localStorage.setItem('tableData', JSON.stringify(newTableData));
          const fTableData = JSON.parse(localStorage.getItem('tableData'));
          setTableData(fTableData);
          setAddSameData(false);
        }
      }
    };

    //checking if empty field is trying to push into the table
    const isFieldEmpty = watch('virtualAccountNo') && watch('branchValue');

    const submitToServer = () => {
      const preparedData = tableData.map(
        ({
          accLevel,
          accStatus,
          allowAutoTransaction,
          allowManualTransaction,
          branchValue,
          virtualAccountId,
          virtualAccountNo
        }) => ({
          accLevel,
          accStatus,
          allowAutoTransaction,
          allowManualTransaction,
          branchCode: branchValue.code,
          branchId: branchValue.id,
          virtualAccountId,
          virtualAccountNo
        })
      );

      mutate(preparedData);
      localStorage.removeItem('tableData');
      setTableData([]);
      setAddSameData(false);
    };

    const handleAutoCompleteChange = (selectedOption, selectedValue) => {
      // console.log(selectedOption);
      const selectedGLName = selectedOption ? selectedOption['accName'] : '';
      const selectedVirtualAccountId = selectedOption
        ? selectedOption['id']
        : '';
      const selectedVirtualAccountNo = selectedOption
        ? selectedOption['accountNo']
        : '';
      const selectedAccLevel = selectedOption ? selectedOption['accLevel'] : '';
      const selectedAccCurrCode = selectedOption
        ? selectedOption['accCurrCode']
        : '';

      // Set the value of the input field
      setValue('glName', selectedGLName, { shouldDirty: true });
      setValue('virtualAccountId', selectedVirtualAccountId, {
        shouldDirty: true
      });
      setValue('virtualAccountNo', selectedVirtualAccountNo, {
        shouldDirty: true
      });
      setValue('accLevel', selectedAccLevel, { shouldDirty: true });
      setValue('accCurrCode', selectedAccCurrCode, { shouldDirty: true });

      const selectedGLCodeID = selectedOption?.id ?? '';
      setGLCodeId(selectedGLCodeID);
    };

    // Close Modal ...
    const handleCloseModal = () => {
      setShowModal(false);
    };

    const getItemFromParentGlTable = (item) => {
      setValue('glCode', item?.accountNo, { shouldDirty: true });
      setValue('virtualAccountNo', item?.accountNo, { shouldDirty: true });
      setValue('virtualAccountId', item?.id, { shouldDirty: true });
      setValue('glName', item?.accName, { shouldDirty: true });
      setValue('accCurrCode', item?.currencyCode, { shouldDirty: true });
      setValue('accLevel', item?.accLevel, { shouldDirty: true });
      setValue('accStatus', item?.accStatus, { shouldDirty: true });
      setValue('allowManualTransaction', item?.allowManualTransaction, {
        shouldDirty: true
      });
      setValue('allowAutoTransaction', item?.allowAutoTransaction, {
        shouldDirty: true
      });

      const selectedGLCodeID = item?.id ?? '';
      setGLCodeId(selectedGLCodeID);
    };

    // Function to check if a date is weekend
    const isWeekend = (date, weekend) => {
      const abbreviatedDayName = format(date, 'EEE');
      return !weekend.includes(abbreviatedDayName);
    };

    const { data: branchList } = useGET(
      `${API.GetBranchesByGLId}?glId=${glCodeId}`,
      {},
      glCodeId ? true : false
    );

    const getSelectedValue = (obj) => {
      setValue('branchValue', obj, { shouldDirty: true });
      setAddSameData(false);
    };

    function branchPlaceholder(glCodeId, branchList) {
      if (!glCodeId || (glCodeId && branchList?.data?.length > 0))
        return 'Select Branch';
      return 'All available branches are mapped';
    }

    // get actual GL Code
    async function getActualAccountNo(accountNo, branchCode) {
      // console.log(accountNo);
      if (accountNo?.length !== 9) return 'Invalid GL-Code';
      try {
        const glCodeForApiParam = accountNo?.substring(0, 8);

        const actualGLCodeResponse = await accountingAxiosInstance.get(
          `${API.GetActualSubGLCode}${branchCode}${glCodeForApiParam}`
        );

        const actualGLCode = actualGLCodeResponse?.data ?? '';

        if (actualGLCode) return actualGLCode;
        return 'Invalid GL-Code';
      } catch (error) {
        toast.error(ErrorResponseHandler(error));
        return 'Invalid GL-Code';
      }
    }

    // side-effects
    useEffect(() => {
      const cTableData = JSON.parse(localStorage.getItem('tableData')) ?? [];

      setTableData(cTableData);
    }, []);

    return (
      <div className="card">
        <h4 className="card-title p-4">Add Branch Wise GL Mapping</h4>
        <div className="card-body">
          <div className="form-validation">
            <form
              className="form-valide"
              action="#"
              method="post"
              onSubmit={handleSubmit(onSubmit)}>
              <div className="row">
                <div className="col-xl-6">
                  {/* ----------- GL Code ----------- */}
                  <div className="form-group mb-3 row">
                    <label className="col-lg-4 col-form-label" htmlFor="glCode">
                      GL Code
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-8">
                      <div className="position-relative">
                        <AutoComplete
                          name="glCode"
                          type="autocomplete"
                          label="GL Code"
                          placeholder="Enter GL Code"
                          control={control}
                          asyncOptionsUrl={
                            API.GetByGLCodeForGLMapping +
                            '?isActive=true&glCode='
                          }
                          dataLabel="accountNo"
                          dataValue="accountNo"
                          required={true}
                          getSelectedValue={handleAutoCompleteChange}
                          // onPasteAutoFill={true}
                        />
                        <Button
                          className="position-absolute top-0 p-2"
                          variant="outline-primary"
                          style={{ right: 0 }}>
                          <BiSearch
                            size={25}
                            onClick={() => {
                              setShowModal(true);
                            }}
                          />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* ----------- GL Name ----------- */}
                  <div className="form-group mb-3 row">
                    <label className="col-lg-4 col-form-label" htmlFor="glName">
                      GL Name
                    </label>
                    <div className="col-lg-8">
                      <CommonInputFields
                        type="text"
                        name="glName"
                        placeholder="GL Name"
                        control={control}
                        disabled
                      />
                    </div>
                  </div>

                  {/* ----------- Auto Transaction ----------- */}
                  <div className="form-group row">
                    <div className="d-flex align-items-baseline gap-2">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="allowAutoTransaction">
                        Auto Transaction
                      </label>

                      <CustomBooleanRadio
                        control={control}
                        name={'allowAutoTransaction'}
                      />
                    </div>
                  </div>

                  {/* ----------- Manual Transaction ----------- */}
                  <div className="form-group row">
                    <div className="d-flex align-items-baseline  gap-2">
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="allowManualTransaction">
                        Manual Transaction
                      </label>
                      <CustomBooleanRadio
                        control={control}
                        name={'allowManualTransaction'}
                      />
                    </div>
                  </div>
                </div>

                <div className="col-xl-6">
                  {/* ----------- Branch ----------- */}
                  <div className="form-group row">
                    <CommonInputFields
                      label={'Branch'}
                      errors={errors}
                      type={'dropdown'}
                      name={'branchName'}
                      disabled={
                        glCodeId && branchList?.data?.length > 0 ? false : true
                      }
                      control={control}
                      required={true}
                      options={branchList?.data ?? []}
                      getSelectedValue={getSelectedValue}
                      dataLabel="code"
                      dataValue="code"
                      fnCustomLabel={fnCustomLabel}
                      placeholder={branchPlaceholder(glCodeId, branchList)}
                    />
                  </div>

                  {/* ----------- GL Level ----------- */}
                  <div className="form-group row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="accLevel">
                      GL Level
                    </label>
                    <div className="col-lg-8">
                      <CommonInputFields
                        type="text"
                        name="accLevel"
                        placeholder="GL Level"
                        control={control}
                        disabled
                      />
                    </div>
                  </div>

                  {/* ----------- Currency ----------- */}
                  <div className="form-group row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="accCurrCode">
                      CUR
                    </label>
                    <div className="col-lg-8">
                      <CommonInputFields
                        type="text"
                        name="accCurrCode"
                        placeholder="Currency Code"
                        control={control}
                        disabled
                      />
                    </div>
                  </div>

                  {/* ----------- Status ----------- */}
                  <div className="form-group row">
                    <label
                      className="col-lg-4 col-form-label"
                      htmlFor="accStatus">
                      Status
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-8 d-flex align-items-center gap-2">
                      <CustomCheckbox name={'accStatus'} control={control} />
                      <label
                        className="col-lg-4 col-form-label"
                        htmlFor="accStatus">
                        Active
                      </label>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                  <button
                    type="reset"
                    className="btn btn-danger mt-2"
                    onClick={() => {
                      setAddSameData(false);
                      reset();
                      localStorage.removeItem('tableData');
                      setTableData([]);
                      setGLCodeId(null);
                    }}
                    disabled={!isDirty}>
                    {CLEAR}
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary mt-2"
                    disabled={!isFieldEmpty || !isDirty}>
                    {ADD}
                  </button>
                </div>

                {addSameData && (
                  <p
                    style={{
                      color: 'red',
                      display: 'flex',
                      justifyContent: 'center',
                      marginTop: '2rem'
                    }}>
                    Data is already in the table
                  </p>
                )}
              </div>
            </form>
            <div className="card-body">
              <div className="row">
                <Table
                  responsive
                  className="primary-table-bordered table-bordered">
                  <thead className="thead-primary">
                    <tr>
                      <th>Actual GL Code</th>
                      <th>GL Name</th>
                      <th>Currency</th>
                      <th>Branch Code</th>
                      <th>Branch Name</th>
                      <th>Remove</th>
                    </tr>
                  </thead>

                  <tbody>
                    {!(tableData?.length > 0) && (
                      <TableNoDataFound
                        colSpan={7}
                        title="No data added yet"
                        messageType="primary"
                      />
                    )}

                    {tableData?.map((item, index) => (
                      <tr key={Math.random()}>
                        <td>{item?.actualGLCode}</td>
                        <td> {item?.glName}</td>
                        <td> {item?.accCurrCode}</td>
                        <td> {item?.branchValue?.code}</td>
                        <td> {item?.branchValue?.name}</td>
                        <td>
                          <div
                            onClick={() => {
                              tableData.length !== 1 &&
                                setTableData((prevFormData) =>
                                  prevFormData.filter((_, i) => i !== index)
                                );

                              tableData.length !== 1 &&
                                localStorage.setItem(
                                  'tableData',
                                  JSON.stringify(
                                    tableData.filter((_, i) => i !== index)
                                  )
                                );
                            }}
                            style={{
                              justifyContent: 'center',
                              alignItems: 'center',
                              display: 'flex',
                              color: tableData.length === 1 ? 'gray' : 'red',
                              cursor:
                                tableData.length === 1 ? 'default' : 'pointer'
                            }}>
                            <MdRemoveCircle
                              style={{
                                width: '30px',
                                height: '30px',
                                color: tableData.length === 1 ? 'gray' : 'red'
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {tableData.length > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <Button style={{ width: '20%' }} onClick={submitToServer}>
                      {SAVE}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <SearchModal
            show={showModal}
            onClose={handleCloseModal}
            size={'lg'}
            criteria={'c'}
            showHeadOffice={true}
            getItemFromParentGlTable={getItemFromParentGlTable}
            status={true}
          />
        </div>
      </div>
    );
  };
