import { yupResolver } from '@hookform/resolvers/yup';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { API } from '../../../api/endpoints';
import CommonInputFields from '../../../components/common/CommonInputFields';
import useGET from '../../../hooks/use-get.hook';
import { isEmptyObject } from '../../../utils/commonFunc';
import formatDate from '../../../utils/formatDate';

const GeneralFilters = ({ sections, setFields }) => {
  const [showModal, setShowModal] = useState(false);

  const generateValidationSchema = (sections) => {
    const schemaFields = {};

    sections.forEach((section) => {
      section?.fields?.forEach((field) => {
        if (field?.required) {
          switch (field.type) {
            case 'text':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'searchableDropdown':
              schemaFields[field.name] = yup
                .string()
                .required(`${field.label} is required`);
              break;
            case 'datePicker':
              schemaFields[field.name] = yup
                .date()
                .required(`${field.label} is required`);
              break;

            default:
              schemaFields[field.name] = yup.mixed();
          }
        } else {
          schemaFields[field.name] = yup.mixed();
        }
      });
    });

    return yup.object().shape(schemaFields);
  };

  const validationSchema = generateValidationSchema(sections);

  const initialDate = new Date(new Date().setHours(0, 0, 0, 0));

  const initialValues = useMemo(() => ({
    accName: '',
    accNumber: '',
    accountNumber: '',
    branchId: '',
    bankAccountId: '',
    customerName: '',
    customerId: '',
    documentTypeId: '',
    fromDate: initialDate,
    isSPGL: 'yes',
    supplierId: '',
    supplierName: '',
    toDate: initialDate,
  }), []);

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    // getValues,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: initialValues,
    values: initialValues
  });

  const fromDate = watch('fromDate');
  const toDate = watch('toDate');

  const handleDateChange = useCallback(() => {
    if (new Date(fromDate) > new Date(toDate)) {
      setValue('toDate', fromDate, { shouldDirty: true });
      clearErrors('toDate');
    }
  }, [fromDate, toDate, setValue, clearErrors]);

  useEffect(() => {
    handleDateChange();
  }, [fromDate, handleDateChange]);

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleFormReset = () => {
    reset();
  };

  const convertStringToBoolean = (val) => {
    switch (val) {
      case 'yes':
        return true;
      case 'no':
        return false;

      default:
        return null;
    }
  };

  const submitForm = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      isSPGL: convertStringToBoolean(data?.isSPGL)
    };
    // console.log(filterFields);
    setFields(filterFields);
  };

  const handleSearchableDropdown = (data, field) => {
    if (isEmptyObject(data)) {
      if (field?.name === 'customerId') {
        setValue('customerName', '', { shouldDirty: true });
        setValue('customerId', '', { shouldDirty: true });
        setValue('accountNumber', '', { shouldDirty: true });
      }

      if (field?.name === 'supplierId') {
        setValue('supplierName', '', { shouldDirty: true });
        setValue('supplierId', '', { shouldDirty: true });
        setValue('accountNumber', '', { shouldDirty: true });
      }
      
      if (field?.name === 'bankId') {
        setValue('bankAccountId', '', { shouldDirty: true });
        setValue('branchId', '', { shouldDirty: true });
      }
      
      if (field?.name === 'branchId') {
        setValue('bankAccountId', '', { shouldDirty: true });
      }
      
      if (field?.name === 'bankAccountId') {
        setValue('accName', '', { shouldDirty: true });
        setValue('accNumber', '', { shouldDirty: true });
      }

      if (field?.name === 'documentTypeId') {
        setValue('documentTypeId', '', { shouldDirty: true });
      }

      return;
    }

    if (field?.name === 'customerId') {
      setValue('customerName', data?.name || '', { shouldDirty: true });
      setValue('accountNumber', data?.number || '', { shouldDirty: true });
      clearErrors('customerName');
    }

    if (field?.name === 'supplierId') {
      setValue('supplierName', data?.name || '', { shouldDirty: true });
      setValue('accountNumber', data?.number || '', { shouldDirty: true });
      clearErrors('supplierName');
    }

    if (field?.name === 'bankId') {
      setValue('branchId', '', { shouldDirty: true });
      setValue('bankAccountId', '', { shouldDirty: true });
    }
    if (field?.name === 'branchId') {
      setValue('bankAccountId', '', { shouldDirty: true });
    }
    if (field?.name === 'bankAccountId') {
      setValue('accName', data?.bankAccountName || '', { shouldDirty: true });
      setValue('accNumber', data?.number || '', { shouldDirty: true });
    }
  };

  const { data: BankDropDown } = useGET(API.DROPDOWN_BANK);
  const { data: BranchDropDown } = useGET(
    `${API.DROPDOWN_BANK_BRANCH}/?bankId=${watch('bankId') ?? ''}`,
    null,
    !!watch('bankId')
  );
  const { data: AccountDropDown } = useGET(
    `${API.DROPDOWN_ACCOUNT}/?branchId=${watch('branchId') ?? ''}`,
    null,
    !!watch('branchId')
  );
  const BranchWiseAccountList =
    AccountDropDown?.data?.length > 0
      ? AccountDropDown?.data?.map((acc) => ({
          name: `${acc.code} (${acc.name})`,
          id: acc.id,
          bankAccountName: acc.name,
          number: acc.code
        }))
      : [];

  const optionsDecider = (fieldName) => {
    switch (fieldName) {
      case 'bankId':
        return BankDropDown?.data;
      case 'branchId':
        return BranchDropDown?.data;
      case 'bankAccountId':
        return BranchWiseAccountList;

      default:
        return [];
    }
  };

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitForm)}>
        {sections
          ?.map((section) => (
            <fieldset
              key={section?.name}
              className="border rounded"
              style={{
                padding: '0.825rem',
                marginBottom: '0.825rem'
              }}>
              {section?.showLegend && (
                <legend className="float-none w-auto fs-4 fw-bold">
                  {section?.title}
                </legend>
              )}
              <Row>
                {section?.fields
                  ?.map((field) => (
                    <Col
                      key={field?.name}
                      xs={12}
                      sm={12}
                      lg={6}
                      xl={6}
                      xxl={4}>
                      {/* <div className="position-relative"> */}
                      <CommonInputFields
                        errors={errors}
                        control={control}
                        type={field?.type}
                        name={field?.name}
                        label={field?.label}
                        placeholder={field?.placeholder}
                        disabled={field?.disabled}
                        required={field?.required}
                        floatingLabel={field?.floatingLabel}
                        noBottomMargin={field?.noBottomMargin}
                        {...(field?.type === 'datePicker' && {
                          readOnly: field?.disabled,
                          canEdit: true,
                          min:
                            field?.name === 'toDate' ? new Date(fromDate) : ''
                        })}
                        {...(field?.type === 'checkbox' && {
                          text: field?.text
                        })}
                        {...(field?.type === 'dropdown' && {
                          dataLabel: field?.dataLabel,
                          dataValue: field?.dataValue,
                          options: field?.options,
                          getSelectedValue: (data) => {
                            setValue('isSPGL', data?.id?.toString()?.toLowerCase() || '', { shouldDirty: true })}
                          
                        })}
                        {...(field?.type === 'searchableDropdown' && {
                          isClearable: field?.isClearable,
                          labelKey: field?.dataLabel,
                          valueKey: field?.dataValue,
                          options:
                            field?.options?.length > 0
                              ? field?.options
                              : optionsDecider(field?.name),
                          onChangeHandler: (data) =>
                            handleSearchableDropdown(data, field)
                        })}
                      />
                    </Col>
                  ))}
              </Row>
            </fieldset>
          ))}

        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <button
            type="reset"
            className="btn btn-danger mt-2"
            onClick={handleFormReset}
            disabled={!isDirty}
          >
            Clear
          </button>

          <Button
            type="submit"
            variant="primary"
            className="mt-2"
            disabled={!isDirty}
          >
            Preview
          </Button>
        </div>
      </form>
    </div>
  );
};

export default GeneralFilters;
