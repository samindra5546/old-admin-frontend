import React, { useEffect } from 'react';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button,
  Col,
  Row
} from 'react-bootstrap';
import CommonInputFields from '../../../components/common/CommonInputFields';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import formatDate from '../../../utils/formatDate';
// import { isEmptyObject } from '../../../utils/commonFunc';

const Forms = ({
  sections,
  setFields = () => null,
  currentType = null,
  initialFormValue = {}
}) => {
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
        }
        // else {
        //   schemaFields[field.name] = yup.mixed();
        // }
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

  const {
    handleSubmit,
    control,
    reset,
    setValue,
    clearErrors,
    getValues,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema)
  });

  useEffect(() => {
    if (
      // !isEmptyObject(initialFormValue) &&
      initialFormValue?.fromDate &&
      parseInt(currentType) > 0
      // parseInt(initialFormValue?.incomingType) > 0
    ) {
      const allDocumentTypes = sections
        ?.filter((sec) => sec?.name === 'generalInfo')?.[0]
        ?.fields?.filter(
          (field) => field?.name === 'documentTypeIds'
        )?.[0]?.options;

      const allIndicatorTypes = sections
        ?.filter((sec) => sec?.name === 'generalInfo')?.[0]
        ?.fields?.filter(
          (field) => field?.name === 'indicatorIds'
        )?.[0]?.options;

      const initialFormValues = {
        ...initialFormValue,
        ...(allDocumentTypes?.length > 0
          ? { documentTypeIds: allDocumentTypes }
          : {}),
        ...(allIndicatorTypes?.length > 0 &&
        !(initialFormValue?.indicatorIds?.length > 0)
          ? { indicatorIds: allIndicatorTypes }
          : {})
      };

      reset(initialFormValues);
      clearErrors();
    } else {
      if (getValues()?.fromDate) return;

      const allDocumentTypes = sections
        ?.filter((sec) => sec?.name === 'generalInfo')?.[0]
        ?.fields?.filter(
          (field) => field?.name === 'documentTypeIds'
        )?.[0]?.options;

      const allIndicatorTypes = sections
        ?.filter((sec) => sec?.name === 'generalInfo')?.[0]
        ?.fields?.filter(
          (field) => field?.name === 'indicatorIds'
        )?.[0]?.options;

      const initialFormValues = {
        ...initialFormValue,
        ...(allDocumentTypes?.length > 0
          ? { documentTypeIds: allDocumentTypes }
          : {}),
        ...(allIndicatorTypes?.length > 0
          ? { indicatorIds: allIndicatorTypes }
          : {})
      };

      reset(initialFormValues);
    }
  }, [initialFormValue]);

  const handleFormReset = () => {
    reset();
  };

  const submitForm = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate),
      // documentTypeIds: data?.documentTypeIds?.map((item) => item?.value),
      // reconGlIds: data?.reconGlIds?.map((item) => item?.value),
      filteringAccountType: currentType
    };
    setFields(filterFields);
  };

  const handleSearchableDropdown = (data, field) => {
    if (field?.name === 'chartOfAccountId') {
      setValue('chartOfAccountName', data?.name || '', { shouldDirty: true });
      setValue('chartOfAccountNumber', data?.number || '', {
        shouldDirty: true
      });
      clearErrors('chartOfAccountName');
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

    if (field?.name === 'bankAccountId') {
      setValue('accName', data?.bankAccountName || '', { shouldDirty: true });
      setValue('accNumber', data?.number || '', { shouldDirty: true });
      clearErrors('accName');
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
                      {...(field?.type === 'searchableDropdown' && {
                        isClearable: field?.isClearable,
                        labelKey: field?.dataLabel,
                        valueKey: field?.dataValue,
                        optionMaxWidth: '400px',
                        options: field?.options,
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
            onClick={handleFormReset}>
            Clear
          </button>

          <Button type="submit" variant="primary" className="mt-2">
            Preview
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Forms;

