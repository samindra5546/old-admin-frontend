import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import RequisitionSchema from '../../validation/requisition-schema';
import CommonInputFields from '../../../accounting/components/common/CommonInputFields';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Table } from 'react-bootstrap';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { API } from '../../api/endpoints';
import Select from 'react-select';
import CustomAttachment from '../custom/CustomAttachment';
import CommonTable from '../../../accounting/components/common/CommonTable';
import { allowOnlyNumber } from './../../../accounting/utils/commonFunc';
import { notifySuccess } from '../../../flight/components/SharedLayouts/Toaster';
import requisitionAPI from '../../helpers/requisitionAPI';
// import axiosErrorHandler from '../../helpers/axiosErrorHandler';
import errorMessageHandler from '../../../accounting/hooks/errorMessageHandler';
import { useNavigate } from 'react-router-dom';
import { REQUISITION_DASHBOARD__ROUTE_PATH } from '../../utils/routePathName';
import {
  formatDateWithTime12H,
  getCurrentDateTime
} from '../../../utilities/dateFormatter';
import PreviewFiles from '../../../accounting/components/ui/PreviewFiles';
import formatDate from '../../../accounting/utils/formatDate';
import { fnFixTwoDecimal } from '../../../accounting/utils/inputNumberValidator';
import RichTextEditorController from '../../../common/components/FormComponents/RichTextEditorController';

const headings = [
  {
    label: 'Review Date',
    // className: 'w-33',
    key: 'createdDate',
    render: (value) => formatDateWithTime12H(value)
  },
  { label: 'Name', className: '', key: 'approverName' },
  { label: 'Mail', className: '', key: 'approverMail' },
  { label: 'Remarks', className: '', key: 'approverRemarks' },
  { label: 'Status', className: '', key: 'approverStatusName' }
];

// const approversHeadings = [
//   { label: 'Approver Name', className: 'w-33', key: 'approverName' },
//   { label: 'Approver Mail', className: 'w-33', key: 'approverMail' },
//   { label: 'Approval Status', className: 'w-33', key: 'approverStatusName' }
// ];

export default function RequisitionCreateOrUpdate({
  formFields,
  requisitionId,
  requisitionData,
  approversList,
  notifyByList
}) {
  const [isEditing] = useState(requisitionId ? true : false);
  const [deletedIds, setDeletedIds] = useState(['']);

  const storeDeletedIds = (newDeleteId) => {
    setDeletedIds((prevState) => {
      if (prevState?.includes(newDeleteId)) {
        return [...prevState];
      } else {
        return [...prevState, newDeleteId];
      }
    });
  };

  const _deletedIds = deletedIds?.filter((id) => id !== '');

  const createUpdateCardHeaderRef = useRef(null);
  const navigate = useNavigate();

  const [isCreateLoading, setIsCreateLoading] = useState(false);
  const [isSendForApproval, setIsSendForApproval] = useState(false);

  const gotoDashBoard = () => navigate(REQUISITION_DASHBOARD__ROUTE_PATH);

  const selectedNotifyList = requisitionData?.notifyTo?.split(',');

  const _selectedNotifyList = notifyByList?.filter((user) => {
    if (selectedNotifyList?.includes(user?.email)) {
      return user;
    }
  });

  const selectedApprovedByList = approversList?.filter((user) => {
    if (
      requisitionData?.requisitionApproverRemarks?.some(
        (ap) => ap?.approverId === user?.id
      )
    ) {
      return user;
    }
  });

  const selectedRequisitionDetails = requisitionData?.requisitionDetails.map(
    (item) => {
      return item;
    }
  );

  const _requisitionData = {
    ...requisitionData,
    id: requisitionId,
    notifyTo: _selectedNotifyList,
    approvedBy: selectedApprovedByList,
    requisitionDetails: selectedRequisitionDetails
  };

  // form hook
  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(RequisitionSchema),
    defaultValues: isEditing
      ? _requisitionData?.requisitionDetails?.length > 0
        ? _requisitionData
        : {
            ..._requisitionData,
            requisitionDetails: [
              {
                itemDescription: '',
                quantity: '',
                unitPrice: '',
                amount: '',
                currencyInformationId: 1
              }
            ]
          }
      : {
          requisitionDate: getCurrentDateTime(),
          remarks: '',
          subject: '',
          department: '',
          requisitionDetails: [
            {
              itemDescription: '',
              quantity: '',
              unitPrice: '',
              amount: '',
              currencyInformationId: 1
            }
          ],
          totalAmountCurrency: 'BDT'
        },
    values:
      isEditing && _requisitionData?.requisitionDetails?.length > 0
        ? _requisitionData
        : {
            _requisitionData,
            requisitionDetails: [
              {
                itemDescription: '',
                quantity: '',
                unitPrice: '',
                amount: '',
                currencyInformationId: 1
              }
            ]
          }

    // : {
    //     requisitionDate: getCurrentDateTime(),
    //     status: 1,
    //     requisitionDetails: [
    //       {
    //         itemDescription: '',
    //         quantity: '',
    //         unitPrice: '',
    //         amount: '',
    //         currencyInformationId: 1
    //       }
    //     ],
    //     totalAmountCurrency: 'BDT'
    //   }
  });

  // submit form
  async function onSubmit(data) {
    const notifyTo = data?.notifyTo
      ?.map((user) => {
        return `${user?.email}`;
      })
      ?.join();

    // approved by => single integer value
    const _approvedBy = data?.approvedBy?.map((a) => ({
      approverId: a.id,
      approverMail: a.email,
      approverStatus: 1
    }));

    const requisitionType = parseInt(data?.requisitionType);

    const priority = parseInt(data?.priority);

    const totalAmount = getTotalAmount();

    const successful_approval_msg = 'Successfully send for Approval';

    const requisitionDetails = data?.requisitionDetails?.filter(
      (item) => item?.itemDescription?.length !== 0 && item?.amount !== 0
    );
    const _requisitionDetails =
      requisitionDetails?.length > 0 ? requisitionDetails : null;

    if (isEditing) {
      setIsCreateLoading(true);
      // Updating
      try {
        const requisitionInputDataUpdate = {
          id: parseInt(data?.id),
          requisitionCode: data?.requisitionCode,
          requisitionDate: getCurrentDateTime(data?.requisitionDate) || null,
          requisitionType: requisitionType,
          subject: data?.subject,
          priority: priority,
          requiredDate: formatDate(data?.requiredDate),
          department: data?.department,
          remarks: data?.remarks,
          notifyTo: notifyTo,
          requisitionApproverRemarks: _approvedBy,
          totalAmount: totalAmount,
          ...(_requisitionDetails
            ? { requisitionDetails: _requisitionDetails }
            : {})
        };

        await requisitionAPI.put(
          isSendForApproval
            ? API.SEND_FOR_APPROVAL__URL
            : API.UPDATE_REQUISITION__URL,
          requisitionInputDataUpdate
        );

        notifySuccess(
          isSendForApproval
            ? successful_approval_msg
            : 'Requisition Updated Successfully: '
        );

        // setIsCreateLoading(false);

        if (data?.id) {
          // remove and create new attachment
          const formData = new FormData();

          //-- files
          for (let i = 0; i < data?.files?.length; i++) {
            formData.append('files', data?.files?.[i]);
          }

          //-- deleted id's
          for (let i = 0; i < _deletedIds?.length; i++) {
            formData.append('deletedId', String(_deletedIds[i]));
          }

          formData.append('requisitionId', parseInt(data?.id));

          if (_deletedIds?.length > 0 || data?.files?.length > 0) {
            try {
              await requisitionAPI.post(
                API.UPDATE_REQUISITION_ATTACHMENT__URL,
                formData,
                {
                  headers: {
                    'Content-Type': 'multipart/form-data'
                  }
                }
              );

              notifySuccess('Requisition Attachment Updated Successfully');

              // setIsCreateLoading(false);
              handleReset();
              gotoDashBoard();
            } catch (error) {
              errorMessageHandler(error);
            }
          } else {
            handleReset();
            gotoDashBoard();
          }
        }
        
        setIsCreateLoading(false);
        handleReset();
        gotoDashBoard();
      } catch (error) {
        setIsCreateLoading(false);
        errorMessageHandler(error);
      }
    } else {
      setIsCreateLoading(true);
      try {
        const requisitionInputData = {
          requisitionDate: getCurrentDateTime(),
          requisitionType: requisitionType,
          subject: data?.subject,
          priority: priority,
          requiredDate: formatDate(data?.requiredDate),
          department: data?.department,
          remarks: data?.remarks,
          notifyTo: notifyTo,
          requisitionApproverRemarks: _approvedBy,
          totalAmount: totalAmount,
          ...(_requisitionDetails
            ? { requisitionDetails: _requisitionDetails }
            : {})
        };

        // send for approval --
        let createRequisitionResponse;

        if (isSendForApproval) {
          createRequisitionResponse = await requisitionAPI.put(
            API.SEND_FOR_APPROVAL__URL,
            requisitionInputData
          );
        } else {
          createRequisitionResponse = await requisitionAPI.post(
            API.CREATE_REQUISITION__URL,
            requisitionInputData
          );
        }

        const requisitionData = createRequisitionResponse?.data?.data ?? {};

        notifySuccess(
          isSendForApproval
            ? successful_approval_msg
            : 'Requisition created successfully '
        );

        if (data?.files?.length === 0) {
          handleReset();
          setIsCreateLoading(false);
          gotoDashBoard();
        }

        // attachment creations --
        if (requisitionData?.id && data?.files?.length > 0) {
          try {
            const formData = new FormData();
            for (let i = 0; i < data?.files?.length; i++) {
              formData.append('files', data?.files[i]);
            }

            formData.append('requisitionId', requisitionData?.id);

            const createAttachemntResponse = await requisitionAPI.post(
              API.CREATE_REQUISITION_ATTACHMENT__URL,
              formData
            );

            notifySuccess(
              'Attachment: ',
              createAttachemntResponse?.data?.message
            );
            handleReset();

            setIsCreateLoading(false);
          } catch (error) {
            setIsCreateLoading(false);
            errorMessageHandler(error);
          }
        }
        gotoDashBoard();
      } catch (error) {
        setIsCreateLoading(false);
        errorMessageHandler(error);
      }
    }
  }

  // reset form
  function handleReset() {
    reset({
      amount: 0,
      approvedBy: '',
      notifyTo: null,
      files: null,
      totalAmountCurrency: 'BDT',
      requisitionDetails: [
        {
          itemDescription: '',
          quantity: '',
          unitPrice: '',
          amount: '',
          currencyInformationId: 1
        }
      ]
    });
  }

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'requisitionDetails'
  });

  // other functions
  const watchRequisitionDetails = watch('requisitionDetails');
  useEffect(() => {
    setValue('watchRequisitionDetails');
  }, []);
  function getTotalAmount() {
    const totalAmount = watchRequisitionDetails?.reduce(
      (amount, requisitionList) => {
        const numericValue = Number(requisitionList?.amount);
        const totalAmount = isNaN(numericValue)
          ? amount
          : amount + numericValue;
        return totalAmount;
      },
      0
    );

    return totalAmount ?? 0;
  }

  function getItemCost(index) {
    const quantity = Number(watchRequisitionDetails[index]?.quantity ?? 0);
    const unitPrice = Number(watchRequisitionDetails[index]?.unitPrice ?? 0);
    const amount = quantity * unitPrice;
    setValue(`requisitionDetails[${index}].amount`, amount ?? 0);
    return amount ?? 0;
  }

  return (
    <div ref={createUpdateCardHeaderRef} className="card-body">
      <div className="form-validation">
        <form onSubmit={handleSubmit(onSubmit)} encType={'multipart/form-data'}>
          <div className="row p-0 m-0">
            {formFields?.map((formField) => (
              <div
                key={formField?.name}
                className={
                  formField?.name === 'attachment' ||
                  formField?.name === 'subject' ||
                  formField?.name === 'remarks'
                    ? 'col-xs-12'
                    : 'col-xs-12 col-lg-6'
                }>
                <div className="">
                  {formField?.name === 'approvedBy' ||
                  formField?.name === 'notifyTo' ? (
                    <div className="form-group mb-3 row mb-3">
                      <label
                        className="col-lg-4 col-form-label mt-0 fs-5"
                        htmlFor={formField?.name}>
                        {formField?.label}

                        <span className="text-danger">&nbsp;*</span>
                      </label>

                      <div className="col-lg-8">
                        <Controller
                          className="form-control"
                          style={{
                            border: '1px solid #FFFFFF'
                          }}
                          name={formField?.name}
                          {...register(formField?.name, {
                            required: true
                          })}
                          control={control}
                          render={({ field }) => (
                            <Select
                              className="fs-5"
                              placeholder={`Select ${formField?.label}`}
                              closeMenuOnSelect={false}
                              isMulti={true}
                              options={formField?.options}
                              {...field}
                            />
                          )}
                        />
                        {errors?.[formField?.name] && (
                          <p className="text-danger m-0">Please Select User</p>
                        )}
                      </div>
                    </div>
                  ) : formField?.name === 'subject' ? (
                    <div
                      className="form-group mb-3 row mb-3"
                      style={{
                        isolation: 'isolate'
                      }}>
                      <div className="col-xl-12">
                        <div className="form-group row">
                          <label
                            className="col-lg-2 col-form-label fs-5"
                            htmlFor={formField?.name}>
                            Subject <span className="text-danger">&nbsp;*</span>
                          </label>
                          <div className="col-lg-10">
                            <input
                              type="text"
                              className="form-control"
                              id="val-subject"
                              name="val-subject"
                              placeholder="Specify Subject"
                              {...register('subject')}
                              maxLength={250}
                            />
                            {errors && (
                              <p className="text-danger m-0">
                                {errors.subject?.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : formField?.name === 'remarks' ? (
                    <div
                      className="form-group mb-3 row mb-3"
                      style={{
                        isolation: 'isolate'
                      }}>
                      <div className="col-xl-12">
                        {/* contentBody */}
                        <div className="form-group mb-3 row">
                          <label
                            className="col-lg-2 col-form-label fs-5"
                            htmlFor={formField?.name}>
                            Details
                          </label>
                          <div className="col-xl-10">
                            <RichTextEditorController
                              control={control}
                              name={formField?.name}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : formField?.name === 'attachment' ? (
                    <div
                      className="form-group mb-3 row mb-3"
                      style={{
                        isolation: 'isolate'
                      }}>
                      <label
                        className="col-lg-2 col-form-label mt-0 fs-5"
                        htmlFor={formField?.name}>
                        {formField?.label}
                      </label>

                      <div className="col-lg-10 overflow-hidden">
                        <CustomAttachment
                          control={control}
                          multiple={true}
                          lengthInfo={`(Width: 250px X Height: 250px)`}
                          aspectRatioInfo={'100/100'}
                          registerName={'files'}
                          // registerPath={(v) => setValue(`files.path`, v?.path)}
                        />

                        {/* previews_files */}
                        <PreviewFiles
                          deletedIds={deletedIds}
                          setDeletedIds={storeDeletedIds}
                          files={requisitionData?.requisitionAttachments}
                        />
                      </div>
                    </div>
                  ) : (
                    <CommonInputFields
                      control={control}
                      type={formField?.type}
                      name={formField?.name}
                      label={formField?.label}
                      placeholder={formField?.placeholder}
                      options={formField?.options}
                      disabled={formField?.disabled ?? false}
                      errors={errors}
                      {...formField}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="row mx-0 ">
            {/* ----- start requisition details table ----- */}
            <h5 className="mt-2"># Requisition Details</h5>
            <Table
              responsive
              className="table m-0 p-0 table-borderless table-responsive overflow-auto responsive">
              <thead className="thead-primary">
                <tr className="bg-primary">
                  <th>SL</th>
                  <th>Item Description</th>
                  <th style={{ width: '150px' }}>Quantity</th>
                  <th style={{ width: '180px' }}>Unit Price</th>
                  <th style={{ width: '200px' }}>Total Price</th>
                  <th style={{ width: '180px' }}>Currency</th>
                </tr>
              </thead>

              <tbody>
                {fields.map((item, index) => {
                  return (
                    <tr key={item.id}>
                      <td
                        style={{
                          maxWidth: '3rem',
                          whiteSpace: 'nowrap',
                          marginTop: '-20px',
                          transform: 'translateY(-8px)'
                        }}>
                        {index + 1}
                      </td>

                      {/* item description */}
                      <td>
                        <CommonInputFields
                          control={control}
                          type={'text'}
                          name={`requisitionDetails.${index}.itemDescription`}
                          errors={errors}
                        />

                        {errors?.requisitionDetails && (
                          <div className="text-danger">
                            {
                              errors?.requisitionDetails[index]?.itemDescription
                                ?.message
                            }
                          </div>
                        )}
                      </td>

                      {/* quantity */}
                      <td className="">
                        <CommonInputFields
                          control={control}
                          type={'number'}
                          name={`requisitionDetails.${index}.quantity`}
                          errors={errors}
                          onKeyPress={allowOnlyNumber}
                          onChangeCustom={fnFixTwoDecimal}
                        />

                        {errors?.requisitionDetails && (
                          <div className="text-danger">
                            {
                              errors?.requisitionDetails[index]?.quantity
                                ?.message
                            }
                          </div>
                        )}
                      </td>

                      {/* unit cost */}
                      <td className="">
                        <CommonInputFields
                          control={control}
                          type={'number'}
                          name={`requisitionDetails.${index}.unitPrice`}
                          errors={errors}
                          onKeyPress={allowOnlyNumber}
                          onChangeCustom={fnFixTwoDecimal}
                        />

                        {errors?.requisitionDetails && (
                          <div className="text-danger">
                            {
                              errors?.requisitionDetails[index]?.unitPrice
                                ?.message
                            }
                          </div>
                        )}
                      </td>

                      {/* amount */}
                      <td className="">
                        <CommonInputFields
                          control={control}
                          type={'number'}
                          name={`requisitionDetails.${index}.amount`}
                          errors={errors}
                          onKeyPress={allowOnlyNumber}
                          onChangeCustom={fnFixTwoDecimal}
                          disabled
                          value={getItemCost(index)}
                        />

                        {errors?.requisitionDetails && (
                          <div className="text-danger">
                            {errors?.requisitionDetails[index]?.amount?.message}
                          </div>
                        )}
                      </td>

                      {/* currency */}
                      <td style={{ width: '200px' }}>
                        <input
                          className="form-control"
                          type="text"
                          disabled
                          value={'BDT'}
                          style={{
                            transform: 'translateY(-8px)'
                          }}
                        />
                        <input
                          name={`requisitionDetails.${index}.currencyInformationId`}
                          value={1}
                          type="hidden"
                        />
                      </td>

                      <td style={{ width: '100px' }}>
                        <div
                          className={
                            'd-flex justify-content-center align-items-center gap-2'
                          }
                          style={{
                            transform: 'translateY(-10px)'
                          }}>
                          <button
                            type="button"
                            className="bg-white"
                            disabled={fields.length < 2}
                            onClick={() => remove(index)}>
                            <MdRemoveCircle
                              style={{
                                fontSize: '30px',
                                color: fields.length < 2 ? 'gray' : 'red'
                              }}
                            />
                          </button>

                          <button
                            type="button"
                            className="bg-white"
                            onClick={() => {
                              append({
                                itemDescription: '',
                                amount: '',
                                currencyInformationId: 1
                              });
                            }}>
                            <MdAddCircle
                              style={{
                                width: '30px',
                                height: '30px',
                                color: 'green'
                              }}
                            />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {/* total amount row */}
                <tr className="item-center">
                  {/* total amount title */}
                  <td colSpan={4} className="text-end">
                    <p className="fs-4 fw-medium p-1">Grand Total:</p>
                  </td>

                  {/* total amount */}
                  <td>
                    <CommonInputFields
                      errors={errors}
                      type={'number'}
                      name={`totalAmount`}
                      control={control}
                      disabled={true}
                      value={getTotalAmount()?.toFixed(2)}
                    />
                  </td>

                  {/* total amount currency */}
                  <td>
                    <input
                      className="form-control"
                      type="text"
                      disabled
                      value={'BDT'}
                      style={{
                        transform: 'translateY(-8px)'
                      }}
                    />
                  </td>
                </tr>
              </tbody>
            </Table>
            {/* ----- end requisition details table ----- */}

            {/* ----- start approver remarks ----- */}
            {isEditing &&
            requisitionData?.requisitionApproverRemarks?.length > 0 ? (
              <Fragment>
                <h5 className="mt-5"># Remarks List</h5>
                <CommonTable
                  headings={headings}
                  data={requisitionData?.requisitionApproverRemarks}
                  page={0}
                  size={0}
                />
              </Fragment>
            ) : null}
            {/* ----- end approver remarks ----- */}

            {/* {requisitionData?.requisitionApproverRemarks?.length > 0 ? (
              <Fragment>
                <h5 className="mt-5"># Requisition Approvers Details</h5>
                <CommonTable
                  headings={approversHeadings}
                  data={requisitionData?.requisitionApproverRemarks}
                  page={0}
                  size={0}
                />
              </Fragment>
            ) : null} */}

            <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
              <button
                type="button"
                className="btn btn-danger mt-2"
                onClick={handleReset}
                disabled={isCreateLoading}>
                {'Clear'}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={isCreateLoading}
                onClick={() => setIsSendForApproval(false)}>
                {isEditing ? 'Update' : 'Save'}
              </button>

              <button
                type="submit"
                className="btn btn-primary mt-2"
                disabled={isCreateLoading}
                onClick={() => setIsSendForApproval(true)}>
                {'Send For Approval'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

