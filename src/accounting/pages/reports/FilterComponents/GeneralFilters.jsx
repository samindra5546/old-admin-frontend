import { yupResolver } from '@hookform/resolvers/yup';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { API } from '../../../api/endpoints';
import CommonInputFields from '../../../components/common/CommonInputFields';
import useGET from '../../../hooks/use-get.hook';
import { isEmptyObject } from '../../../utils/commonFunc';
import formatDate from '../../../utils/formatDate';
import { useLocation } from 'react-router-dom';
import { postingKeyTypes } from '../../../utils/constants';

const GeneralFilters = ({
  sections,
  setFields,
  filteringParams,
  onFormValueChange,
  resetFormKeys = []
}) => {
  // const [showModal, setShowModal] = useState(false);
  const location = useLocation();
  const { pathname } = location || {};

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
                // .date()
                .string()
                .required(`${field.label} is required`);
              break;
            case 'searchableMultiselectDropdown':
              schemaFields[field.name] = yup
                .array()
                .nullable()
                .min(1, 'Select at least one option')
                .default([]);
              // .required('This field is required');
              break;
            default:
              schemaFields[field.name] = yup.mixed();
          }
        } else {
          schemaFields[field.name] = yup.mixed();
        }
      });
    });

    return yup
      .object()
      .shape(schemaFields)
      .test(
        'dateValidation',
        '"From Date" is greater than "To Date"',
        (values) => !(new Date(values.fromDate) > new Date(values.toDate))
      );
  };

  const validationSchema = generateValidationSchema(sections);

  const initialDate = '';
  // const initialDate = new Date(new Date().setHours(0, 0, 0, 0));

  const initialValues = useMemo(
    () => ({
      accName: '',
      accNumber: '',
      accountNumber: '',
      bankAccountId: '',
      customerName: '',
      customerId: '',
      documentTypeId: '',
      fromDate: initialDate,
      isSPGL: '',
      supplierId: '',
      supplierName: '',
      toDate: initialDate,
      filteringAccountType: postingKeyTypes.GL,
      isIgnoreZero: true
    }),
    []
  );

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors, isDirty }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: initialValues,
    values: initialValues
  });

  const filterSelectedOptions = (array) => {
    return array.map((field) => {
      const selectedOptions = field?.options?.filter(
        (option) => option?.isSelected === true
      );

      // If there are no selected options
      const optionsToReturn =
        selectedOptions?.length === 0 ? field.options : selectedOptions;

      return {
        ...field,
        options: optionsToReturn
      };
    });
  };

  const mapObjectToOptions = (array, obj) => {
    return array?.map((field) => {
      const selectedValues = obj[field.name] || [];

      const updatedOptions = field?.options?.map((option) => ({
        ...option,
        isSelected: selectedValues.includes(option?.value)
      }));

      return {
        ...field,
        options: updatedOptions
      };
    });
  };

  const mapOptionsToObject = (inputObj, array) => {
    return array?.reduce((result, field) => {
      const fieldName = field?.name;
      const selectedValues = inputObj[fieldName] || [];

      const updatedOptions = field?.options?.map((option) => ({
        ...option,
        isSelected: selectedValues?.includes(option.value)
      }));

      result[fieldName] = updatedOptions;

      return result;
    }, {});
  };

  const formRef = useRef(null);

  useEffect(() => {
    if (!filteringParams) return;

    const multiSelectDropdownFields = sections
      ?.flatMap((section) => section?.fields)
      ?.filter((field) => field?.type === 'searchableMultiselectDropdown');

    const preSelectedOptions = filterSelectedOptions(
      mapObjectToOptions(multiSelectDropdownFields, filteringParams)
    );

    const transformedFilteringParams = {
      ...filteringParams,
      ...mapOptionsToObject(filteringParams, preSelectedOptions)
    };

    if (filteringParams && !formRef.current) {
      reset({
        ...initialValues,
        ...transformedFilteringParams
      });
    }
  }, [filteringParams]);

  // const fromDate = watch('fromDate');
  // const toDate = watch('toDate');

  // const handleDateChange = useCallback(() => {
  //   if (new Date(fromDate) > new Date(toDate)) {
  //     setValue('toDate', fromDate, { shouldDirty: true });
  //     clearErrors('toDate');
  //   }
  // }, [fromDate, toDate, setValue, clearErrors]);

  // useEffect(() => {
  //   handleDateChange();
  // }, [fromDate, handleDateChange]);

  // const handleCloseModal = () => {
  //   setShowModal(false);
  // };

  const handleFormReset = () => {
    reset({ ...initialValues });
    formRef.current = getValues();

    if (pathname === '/general-ledger-report')
      onFormValueChange(postingKeyTypes.GL);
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
    formRef.current = getValues();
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

      if (field?.name === 'bankAccountId') {
        setValue('accName', '', { shouldDirty: true });
        setValue('accNumber', '', { shouldDirty: true });
      }

      if (field?.name === 'documentTypeId') {
        setValue('documentTypeId', '', { shouldDirty: true });
      }

      return;
    }

    //-------------for summary report in customer/supplier/bank-------------
    const isSummaryReport =
      location.pathname === '/supplier-wise-summary-report' ||
      location.pathname === '/customer-wise-summary-report' ||
      location.pathname === '/bank-account-wise-summary-report';

    if (resetFormKeys?.length > 0 && isSummaryReport) {
      onFormValueChange(data);
      resetFormKeys?.map((key) => setValue(key, []));
      if (field?.name === 'reconGlId') {
        setValue('statementType', data?.statementType);
        setValue('coaName', data?.name);
        setValue('coaNumber', data?.code)
      }
    }
    //-------------for summary report in customer/supplier/bank-------------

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

    if (field?.name === 'bankAccountId') {
      setValue('accName', data?.bankAccountName || '', { shouldDirty: true });
      setValue('accNumber', data?.number || '', { shouldDirty: true });
    }

    if (field?.name === 'chartOfAccountId') {
      setValue('chartOfAccountName', data?.name || '', { shouldDirty: true });
      setValue('chartOfAccountNumber', data?.number || '', {
        shouldDirty: true
      });
      clearErrors('chartOfAccountName');
    }
  };

  // const handleSearchableMultiselectDropdown = (data, field) => {
  //   console.log(data);
  //   // console.log(field);
  // };

  //only for path : general-ledger-report
  const handleRadioGroupChange = (data) => {
    if (pathname === '/general-ledger-report' && resetFormKeys?.length > 0) {
      onFormValueChange(data);
      resetFormKeys?.map((key) => setValue(key, []));
    }
  };

  const { data: AccountDropDown } = useGET(
    API.DROPDOWN_ACCOUNT,
    {},
    pathname === '/bank-ledger'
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
      case 'bankAccountId':
        return BranchWiseAccountList;

      default:
        return [];
    }
  };

  return (
    <div className="p-3">
      <form onSubmit={handleSubmit(submitForm)}>
        <Row>
          {sections?.map((section) => {
            const dynamicInputFields = (
              <Row>
                {section?.fields?.map((field) => (
                  <Col
                    key={field?.name}
                    xs={12}
                    sm={12}
                    lg={12}
                    xl={12}
                    xxl={12}>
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
                        canEdit: true
                        // min:
                        //   field?.name === 'toDate' ? new Date(fromDate) : ''
                      })}
                      {...(field?.type === 'checkbox' && {
                        text: field?.text
                      })}
                      {...(field?.type === 'dropdown' && {
                        dataLabel: field?.dataLabel,
                        dataValue: field?.dataValue,
                        options: field?.options,
                        getSelectedValue: (data) => {
                          setValue(
                            'isSPGL',
                            data?.id?.toString()?.toLowerCase() || '',
                            { shouldDirty: true }
                          );
                        }
                      })}
                      {...(field?.type === 'radioGroup' && {
                        dataLabel: field?.dataLabel,
                        dataValue: field?.dataValue,
                        options: field?.options,
                        onChangeCallback: handleRadioGroupChange
                      })}
                      {...(field?.type === 'searchableDropdown' && {
                        isClearable: field?.isClearable,
                        labelKey: field?.dataLabel,
                        valueKey: field?.dataValue,
                        optionMaxWidth: '400px',
                        options:
                          field?.options?.length > 0
                            ? field?.options
                            : optionsDecider(field?.name),
                        onChangeHandler: (data) =>
                          handleSearchableDropdown(data, field)
                      })}
                      {...(field?.type === 'searchableMultiselectDropdown' && {
                        options:
                          field?.options?.length > 0 ? field?.options : []
                        // : optionsDecider(field?.name),
                        // onChangeCustom: (data) =>
                        //   handleSearchableMultiselectDropdown(data, field)
                      })}
                    />
                  </Col>
                ))}
              </Row>
            );
            return (
              <Col
                key={section?.name}
                xs={section?.expand || 12}
                sm={section?.expand || 12}
                lg={section?.expand || 6}
                xl={section?.expand || 6}
                xxl={section?.expand || 4}>
                {section?.isAccordion ? (
                  <Accordion defaultActiveKey={['0']}>
                    <AccordionItem eventKey="0">
                      <AccordionHeader>
                        <span className="fs-5 fw-bold">{section?.title}</span>
                      </AccordionHeader>
                      <AccordionBody>{dynamicInputFields}</AccordionBody>
                    </AccordionItem>
                  </Accordion>
                ) : (
                  <fieldset
                    key={section?.name}
                    className={`${section?.showLegend ? 'border rounded' : null}`}
                    // option 1
                    style={
                      section?.showLegend
                        ? {
                            padding: '0.825rem',
                            marginBottom: '0.825rem'
                          }
                        : undefined
                    }>
                    {section?.showLegend && (
                      <legend className="float-none w-auto fs-4 fw-bold">
                        {section?.title}
                      </legend>
                    )}
                    {dynamicInputFields}
                  </fieldset>
                )}
              </Col>
            );
          })}
        </Row>

        {errors?.['']?.message && (
          <p className="text-danger m-0 ps-2 text-center">
            {errors?.['']?.message}
          </p>
        )}

        <div className="d-flex align-items-center justify-content-center pt-3 gap-3">
          <button
            type="reset"
            className="btn btn-danger mt-2"
            onClick={handleFormReset}
            // disabled={!isDirty}
          >
            Clear
          </button>

          <Button
            type="submit"
            variant="primary"
            className="mt-2"
            // disabled={!isDirty}
          >
            Preview
          </Button>
        </div>
      </form>
    </div>
  );
};

export default GeneralFilters;

