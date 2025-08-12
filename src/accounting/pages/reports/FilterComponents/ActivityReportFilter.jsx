import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import formatDate from '../../../utils/formatDate';
import CommonInputFields from '../../../components/common/CommonInputFields';
import { Button, Col, Row } from 'react-bootstrap';
import { API } from '../../../api/endpoints';
import useGET from '../../../hooks/use-get.hook';
import { postingKeyTypes } from '../../../utils/constants';
import { isEmptyObject } from '../../../utils/commonFunc';

const ActivityReportFilter = ({
  setFields,
  filteringParams,
  isSupplier = true,
  TransactionTypeDropDown = []
}) => {
  const [selectedGroup, setSelectedGroup] = useState(null);

  //--------------- only for Supplier ---------------
  //#region
  const { data: GrDropDown } = useGET(API.SUPPLIER_GROUPS_DD, null, isSupplier);
  const GroupsDropDown =
    GrDropDown?.data?.length > 0
      ? GrDropDown?.data?.map((gr) => ({
          name: `${gr.name}`,
          id: gr.id
        }))
      : [];

  const supplierListURL = selectedGroup
    ? `${API.SUPPLIER_DD}?groupIds=${selectedGroup}`
    : `${API.SUPPLIER_DD}`;

  const { data: SuppliersList } = useGET(supplierListURL, null, isSupplier);
  const SuppliersDropDown = useMemo(() => {
    return (
      SuppliersList?.data?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [SuppliersList]);
  //#endregion
  //--------------- only for Supplier ---------------

  //   --------------- only for Customer ---------------
  //#region
  const { data: CustomersList } = useGET(API.CUSTOMER_DD, null, !isSupplier);
  const CustomersDropDown = useMemo(() => {
    return (
      CustomersList?.data?.map((item) => ({
        //   CustomersList?.data?.slice(0, 10)?.map((item) => ({
        label: `${item?.name} (${item?.code})`,
        value: item?.id
      })) ?? []
    );
  }, [CustomersList]);
  //#endregion
  //--------------- only for Customer ---------------

  const sections = [
    {
      id: 1,
      name: 'generalInfo',
      title: 'General Selection',
      showLegend: true,
      fields: [
        {
          type: 'searchableMultiselectDropdown',
          name: 'reconGlIds',
          label: 'Recon GL',
          required: true,
          options: TransactionTypeDropDown,
          floatingLabel: true
        },
        ...(isSupplier
          ? [
              {
                type: 'searchableDropdown',
                name: 'groupId',
                label: 'Group',
                //   required: true,
                options: GroupsDropDown,
                floatingLabel: true,
                isClearable: true
              },
              {
                type: 'searchableMultiselectDropdown',
                name: 'accountIds',
                label: 'Suppliers',
                options: SuppliersDropDown,
                required: true,
                floatingLabel: true
              }
            ]
          : [
              {
                type: 'searchableMultiselectDropdown',
                name: 'accountIds',
                label: 'Customers',
                options: CustomersDropDown,
                required: true,
                floatingLabel: true
              }
            ]),
        {
          type: 'checkbox',
          name: 'isIgnoreZero',
          text: 'Ignore Zero Balance'
          // required: true,
          // floatingLabel: true
        }
      ]
    },
    {
      id: 3,
      name: 'generalInfo3',
      title: 'Date Range',
      showLegend: true,
      fields: [
        {
          label: 'From Date',
          name: 'fromDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
        },
        {
          label: 'To Date',
          name: 'toDate',
          type: 'datePicker',
          required: true,
          floatingLabel: true
        }
      ]
    }
  ];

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
  const initialValues = { isIgnoreZero: true };

  const {
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    getValues,
    clearErrors,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: initialValues
  });

  useEffect(() => {
    const multiSelectDropdownFields = sections
      ?.flatMap((section) => section?.fields)
      ?.filter((field) => field?.type === 'searchableMultiselectDropdown');

    if (!isEmptyObject(filteringParams)) {
      const commonSPGL = TransactionTypeDropDown?.filter((item) =>
        filteringParams?.reconGlIds?.includes(item?.value)
      );
      setValue('reconGlIds', commonSPGL);
      let commonAccountIds = [];

      if (isSupplier) {
        commonAccountIds = SuppliersDropDown?.filter((item) =>
          filteringParams?.accountIds?.includes(item?.value)
        );
      } else {
        commonAccountIds = CustomersDropDown?.filter((item) =>
          filteringParams?.accountIds?.includes(item?.value)
        );
      }
      setValue('accountIds', commonAccountIds);
      setValue('isIgnoreZero', filteringParams?.isIgnoreZero);
      setValue('fromDate', filteringParams?.fromDate);
      setValue('toDate', filteringParams?.toDate);
    } else {
      for (let i = 0; i < multiSelectDropdownFields?.length; i++) {
        setValue(
          multiSelectDropdownFields[i]?.name,
          multiSelectDropdownFields[i]?.options
        );
        clearErrors(multiSelectDropdownFields[i]?.name);
      }
    }
  }, [SuppliersDropDown, TransactionTypeDropDown, CustomersDropDown]);

  const handleFormReset = () => {
    reset({ ...initialValues });
  };

  const submitForm = (data) => {
    const filterFields = {
      ...data,
      fromDate: formatDate(data?.fromDate),
      toDate: formatDate(data?.toDate)
    };
    setFields(filterFields);
  };

  const handleSearchableDropdown = (data, field) => {
    setSelectedGroup(data?.id);
  };

  // const handleSearchableMultiselectDropdown = (data, field) => {
  //   console.log(data);
  //   // console.log(field);
  // };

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
                      {...(field?.type === 'checkbox' && {
                        text: field?.text
                      })}
                      {...(field?.type === 'searchableDropdown' && {
                        isClearable: field?.isClearable,
                        labelKey: field?.dataLabel,
                        valueKey: field?.dataValue,
                        optionMaxWidth: '400px',
                        options:
                          field?.options?.length > 0 ? field?.options : [],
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

        <div className="d-flex align-items-center justify-content-center gap-3 mt-3">
          <Button type="button" variant="danger" onClick={handleFormReset}>
            Clear
          </Button>

          <Button type="submit" variant="primary">
            Preview
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ActivityReportFilter;

