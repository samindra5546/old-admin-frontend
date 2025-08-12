import React, { useEffect, useRef } from 'react';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { BiSearch } from 'react-icons/bi';
import {
  Accordion,
  AccordionBody,
  AccordionHeader,
  AccordionItem,
  Button
} from 'react-bootstrap';
import CommonInputFields from '../common/CommonInputFields';
import { API } from '../../api/endpoints';
import { levelStyle } from './ReportBuilder';

const ReportBuilderTableColForm = ({
  item,
  index,
  control,
  watch,
  setValue,
  isParentGl = false,
  deletedRows = [],
  setDeletedRows = () => null,
  ...rest
}) => {
  const rowFieldName = `rows.${index}.${item.id}`;

  const appendField = () => {
    const current = watch(rowFieldName) || [];
    setValue(rowFieldName, [
      ...current,
      {
        financialReportCaptionId: item.id,
        mapWith: null,
        arithmeticOperation: null,
        mappedFinancialReportCaptionId: null,
        chartOfAccountId: null
      }
    ]);
  };

  const removeField = (fieldIndex) => {
    const current = watch(rowFieldName);
    const updated = current.filter((_, i) => i !== fieldIndex);
    setValue(rowFieldName, updated);
  };

  const handleDeleteArr = (item) => {
    const deletedData = {
      id: item?.id,
      financialReportCaptionId: item?.captionId,
      mappedFinancialReportCaptionId:
        item?.mappedCaptionId > 0 ? item?.captionInfo?.id : null,
      mapWith: item?.mapWith ?? null,
      chartOfAccountId: item?.chartOfAccountId ?? null,
      arithmeticOperation: item?.arithmeticOperation ?? null
    };
    setDeletedRows((prev) => [...prev, ...[{ ...deletedData }]]);
  };

  return (
    <div className="report-builder-accordion">
      <Accordion>
        <AccordionItem>
          <AccordionHeader
            className="rounded"
            style={{
              backgroundColor: levelStyle[item.level]?.backgroundColor,
              color: levelStyle[item.level]?.color
            }}>
            {`${item?.caption} (${item?.code})`}
          </AccordionHeader>
          <AccordionBody
          // style={{
          //   backgroundColor: levelStyle[item.level]?.backgroundColor,
          //   color: levelStyle[item.level]?.color,
          //   borderRadius: '0 0 0.625rem 0.625rem'
          // }}
          >
            <span className="fw-bold">{`${item?.caption} (${item?.code})`}</span>

            <Button
              type="button"
              style={{
                padding: 0
              }}
              variant="none"
              onClick={appendField}>
              <MdAddCircle
                style={{
                  fontSize: '25px',
                  color: 'green'
                }}
              />
            </Button>

            {/*------------------------- old Maps -------------------------*/}
            {item?.captionMaps?.length > 0 &&
              item?.captionMaps
                ?.filter((filterDeletedRow) => {
                  return !deletedRows?.some(
                    (deletedItem) => filterDeletedRow.id === deletedItem.id
                  );
                })
                ?.map((colItem, index) => {
                  const {
                    mapWithName,
                    arithmeticOperationName,
                    mappedCaptionId,
                    captionInfo,
                    chartOfAccountId,
                    chartOfAccount
                  } = colItem ?? {};

                  return (
                    <div key={colItem?.id} className="d-flex gap-1 mt-2">
                      <DataField
                        name={'mapWithName'}
                        val={mapWithName}
                        maxW={'220px'}
                      />
                      <DataField
                        name={'arithmeticOperationName'}
                        val={arithmeticOperationName}
                        maxW={'100px'}
                      />

                      {mappedCaptionId && (
                        <DataField
                          name={'captionName'}
                          val={`${captionInfo?.captionName} (${captionInfo?.code})`}
                        />
                      )}

                      {chartOfAccountId && (
                        <DataField
                          name={'accountNo'}
                          val={chartOfAccount?.accountNo}
                          maxW={'100px'}
                        />
                      )}

                      {chartOfAccountId && (
                        <DataField
                          name={'accName'}
                          val={chartOfAccount?.accName}
                        />
                      )}

                      <Button
                        onClick={() => handleDeleteArr(colItem)}
                        style={{ padding: 0 }}
                        variant="none">
                        <MdRemoveCircle
                          style={{ fontSize: '25px', color: 'red' }}
                        />
                      </Button>
                    </div>
                  );
                })}

            {/*------------------------- new Maps -------------------------*/}
            {(watch(rowFieldName) || []).map((field, fieldIndex) => {
              const newField = `${rowFieldName}.${fieldIndex}`;
              return (
                <div
                  className="d-flex gap-1 mt-2 p-2"
                  key={fieldIndex}
                  // style={{
                  //   border: '1px solid red',
                  //   borderRadius: '0.625rem'
                  // }}
                >
                  <div>
                    <CommonInputFields
                      label={'Map With'}
                      floatingLabel={true}
                      type={'searchableDropdown'}
                      options={rest?.availableForMapWithOptions}
                      name={`${newField}.mapWith`}
                      control={control}
                      noBottomMargin
                      onChangeHandler={(data) => {
                        setValue(
                          `${newField}.financialReportCaptionId`,
                          item?.id
                        );
                        setValue(`${newField}.code`, data?.code);
                        setValue(`${newField}.arithmeticOperation`, null);
                        setValue(
                          `${newField}.mappedFinancialReportCaptionId`,
                          null
                        );
                        setValue(`${newField}.accParent`, null);
                        setValue(`${newField}.accName`, null);
                        setValue(`${newField}.chartOfParentAccountId`, null);
                        setValue(`${newField}.chartOfAccountId`, null);
                      }}
                    />
                  </div>

                  <div>
                    <CommonInputFields
                      label={'Operation'}
                      floatingLabel={true}
                      type={'searchableDropdown'}
                      options={rest?.availableOperations}
                      name={`${newField}.arithmeticOperation`}
                      control={control}
                      noBottomMargin
                    />
                  </div>

                  {watch(`${newField}.code`) === 'COA' ? (
                    <>
                      <div className="position-relative">
                        <CommonInputFields
                          label={'COA'}
                          floatingLabel={true}
                          type={'autocomplete'}
                          placeholder={
                            isParentGl
                              ? 'Enter GL Code'
                              : 'Enter Sub Ledger Code'
                          }
                          name={`${newField}.accParent`}
                          control={control}
                          asyncOptionsUrl={
                            (isParentGl
                              ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                              : API.GlCode) + `?isActive=true&glCode=`
                          }
                          getSelectedValue={(data) => {
                            if (isParentGl) {
                              setValue(`${newField}.accName`, data?.accName);
                              setValue(
                                `${newField}.chartOfParentAccountId`,
                                data?.id
                              );
                            } else {
                              setValue(
                                `${newField}.accParent`,
                                data?.accountNo
                              );
                              setValue(`${newField}.accName`, data?.accName);
                              setValue(
                                `${newField}.chartOfAccountId`,
                                data?.id
                              );
                              // setValue(
                              //   `${newField}.financialReportCaptionId`,
                              //   item?.id
                              // );
                            }
                          }}
                          inputDisable={true}
                          dataLabel={'accountNo'}
                          dataValue={'accountNo'}
                          noBottomMargin
                        />

                        <Button
                          className="position-absolute p-2"
                          variant="outline-primary"
                          style={{ right: 0, top: '2rem' }}
                          onClick={() => {
                            rest?.setShowModal(true);
                            rest?.setCurCaption(item);
                            rest?.setCurParentGLCodeName(
                              `${newField}.accParent`
                            );
                          }}>
                          <BiSearch size={25} />
                        </Button>
                      </div>

                      <div>
                        <CommonInputFields
                          label={'Account'}
                          floatingLabel={true}
                          type={'text'}
                          name={`${newField}.accName`}
                          control={control}
                          placeholder={
                            isParentGl ? 'GL Name' : 'Sub Ledger Name'
                          }
                          disabled
                          noBottomMargin
                        />
                      </div>
                    </>
                  ) : (
                    <div style={{ minWidth: '400px' }}>
                      <CommonInputFields
                        label={'Caption'}
                        floatingLabel={true}
                        type={'searchableDropdown'}
                        options={rest?.availableCaptionsOptions}
                        name={`${newField}.mappedFinancialReportCaptionId`}
                        control={control}
                        noBottomMargin
                        optionMaxWidth="400px"
                      />
                    </div>
                  )}

                  <div className="align-self-end">
                    <Button
                      onClick={() => removeField(fieldIndex)}
                      style={{ padding: 0 }}
                      variant="none">
                      <MdRemoveCircle
                        style={{ fontSize: '25px', color: 'red' }}
                      />
                    </Button>
                  </div>
                </div>
              );
            })}
          </AccordionBody>
        </AccordionItem>
      </Accordion>
    </div>
  );
};

export default ReportBuilderTableColForm;

const DataField = ({ name = null, val = '', maxW = null }) => (
  <input
    type="text"
    className="form-control"
    style={{ maxWidth: maxW }}
    id={`val-${name}`}
    name={`val-${name}`}
    // autoComplete={`val-${name}`}
    disabled
    defaultValue={val}
  />
);

