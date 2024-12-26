import React, { Fragment, useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { useNavigate } from 'react-router-dom';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import CommonCardHeader from '../../components/common/CommonCardHeader';
import SearchModal from '../../components/common/SearchModal';
import { FORM_TEXTS } from '../../utils/formText';
import { Button } from 'react-bootstrap';
import { API } from '../../api/endpoints';
import usePost from '../../hooks/use-post.hook';
import useGET from '../../hooks/use-get.hook';
import { useForm } from 'react-hook-form';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { BiSearch } from 'react-icons/bi';
import CommonInputFields from '../../components/common/CommonInputFields';
import TableNoDataFound from '../../components/common/TableNoDataFound';
import TableDataLoader from '../../components/common/TableDataLoader';
import {
  notifySuccess,
  notifyWarning
} from '../../../flight/components/SharedLayouts/Toaster';

const TableBody = ({
  dataList,
  control,
  setValue,
  isParentGl,
  setShowModal,
  setCurParentGLCodeName,
  setCurVoucherParticular,
  getValues,
  unregister,
  deletedRows,
  setDeletedRows,
  rows,
  setRows
  //   triggerClear
}) => {
  const appendField = (rowIndex, item) => {
    console.log(item);
    console.log(rowIndex);
    console.log(rows?.[rowIndex]?.[item?.id]?.length);

    if (
      item?.chartOfAccountAndParticularMaps?.length > 0 ||
      rows?.[rowIndex]?.[item?.id]?.length
    ) {
      notifyWarning('Multiple mapping not allowed!');
      return;
    }
    setRows((prev) => ({
      ...prev,
      [rowIndex]: {
        ...prev[rowIndex],
        [item?.id]: [
          ...(prev[rowIndex]?.[item?.id] || []),
          {
            id: 0,
            voucherParticularId: item?.id,
            chartOfAccountId: 0,
            supplierId: 0,
            chartOfParentAccountId: 0,
            isDefault: null
          }
        ]
      }
    }));
  };

  const removeFromForm = (rowIndex, objectIndex, itemId) => {
    const values = getValues(`${rowIndex}`);

    if (values && values[itemId][objectIndex]) {
      const fieldsToUnregister = Object.keys(values[itemId][objectIndex]).map(
        (fieldName) => `${rowIndex}.${objectIndex}.${fieldName}`
      );

      fieldsToUnregister.forEach((field) => {
        unregister(field);
      });

      // Remove the object from the form data array
      const updatedArray = values[itemId]?.filter(
        (_, idx) => idx !== objectIndex
      );

      // If the array is empty after removal, set the value to an empty array
      if (updatedArray.length === 0) {
        setValue(`${rowIndex}.${itemId}`, []);
      } else {
        // Update the form data array with the new state
        setValue(`${rowIndex}.${itemId}`, updatedArray);

        // Adjust the field names of the remaining items
        updatedArray.forEach((item, idx) => {
          Object.keys(item).forEach((fieldName) => {
            setValue(
              `${rowIndex}.${itemId}.${idx}.${fieldName}`,
              item[fieldName]
            );
          });
        });
      }
    }
  };

  const removeField = (rowIndex, fieldIndex, itemId) => {
    // Remove the form data for the specific field
    removeFromForm(rowIndex, fieldIndex, itemId);

    // Update the UI state to reflect the removed item
    setRows((prev) => {
      // Get the array corresponding to the specific itemId
      const updatedRow = prev[rowIndex]?.[itemId]?.filter(
        (_, i) => i !== fieldIndex
      );

      // Return the updated state
      return {
        ...prev,
        [rowIndex]: {
          ...prev[rowIndex],
          [itemId]: updatedRow
        }
      };
    });
  };

  const handleDeleteArr = (id, chartOfAccountId) => {
    setDeletedRows((prev) => [...prev, ...[{ id, chartOfAccountId }]]);
  };

  //   useEffect(() => {
  //     setRows({});
  //   }, [triggerClear]);

  const renderTableRows = (items) => {
    return items?.map((item, index) => (
      <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
        {item?.name && (
          <tr>
            <td className="p-3 text-wrap " colSpan={4}>
              <strong>{item?.level === 1 && item?.name}</strong>
            </td>
          </tr>
        )}

        {item?.particularType && (
          <tr>
            <td className="text-wrap">
              <div className="d-flex align-items-center justify-content-end gap-2 p-3">
                <span>{item?.name}</span>

                <Button
                  type="button"
                  style={{
                    padding: 0
                  }}
                  variant="none"
                  onClick={() => appendField(index, item)}>
                  <MdAddCircle
                    style={{
                      fontSize: '25px',
                      color: 'green'
                    }}
                  />
                </Button>
              </div>
            </td>

            <td colSpan={2}>
              {item?.chartOfAccountAndParticularMaps?.length > 0 &&
                item?.chartOfAccountAndParticularMaps
                  ?.filter((mapItem) => {
                    return !deletedRows?.some(
                      (deletedItem) =>
                        mapItem.id === deletedItem.id &&
                        mapItem.chartOfAccountId ===
                          deletedItem.chartOfAccountId
                    );
                  })
                  // item?.chartOfAccountAndParticularMaps?
                  ?.map((map, mapIndex) => (
                    <div
                      key={mapIndex + Math.random().toString(36).substr(2, 9)}
                      className="d-flex gap-3 mt-2 justify-content-evenly"
                      // style={{ border: '1px solid red' }}
                    >
                      <div>
                        <input
                          type="text"
                          className="form-control"
                          id="val-accountNo"
                          name="val-accountNo"
                          autoComplete={'val-accountNo'}
                          disabled
                          value={map?.chartOfParentAccount?.accountNo}
                        />
                      </div>

                      <div className="ps-3 d-flex align-items-center gap-4">
                        <input
                          type="text"
                          className="form-control"
                          id="val-accName"
                          name="val-accName"
                          autoComplete={'val-accName'}
                          disabled
                          value={map?.chartOfParentAccount?.accName}
                        />

                        <Button
                          onClick={() =>
                            handleDeleteArr(map?.id, map?.chartOfAccountId)
                          }
                          style={{ padding: 0 }}
                          variant="none">
                          <MdRemoveCircle
                            style={{ fontSize: '25px', color: 'red' }}
                          />
                        </Button>
                      </div>
                    </div>
                  ))}

              {rows[index]?.[item.id]?.map((_, fieldIndex) => (
                <div
                  className="d-flex gap-3 mt-2 justify-content-evenly"
                  key={fieldIndex + Math.random().toString(36).substr(2, 9)}
                  // style={{ border: '1px solid red' }}
                >
                  <div className="position-relative">
                    <CommonInputFields
                      type={'autocomplete'}
                      placeholder={
                        isParentGl ? 'Enter GL Code' : 'Enter Sub Ledger Code'
                      }
                      name={`${index}.${item.id}.${fieldIndex}.accParent`}
                      control={control}
                      asyncOptionsUrl={
                        (isParentGl
                          ? API.ChartOfParentAccountGetByGLCodeAndTypeId
                          : API.GlCode) + `?isActive=true&glCode=`
                      }
                      getSelectedValue={(data) => {
                        if (isParentGl) {
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.accName`,
                            data?.accName
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.chartOfParentAccountId`,
                            data?.id
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.voucherParticularId`,
                            item.id
                          );
                        } else {
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.accParent`,
                            data?.accountNo
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.accName`,
                            data?.accName
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.chartOfAccountId`,
                            data?.id
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.chartOfParentAccountId`,
                            data?.accParentId
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.isDefault`,
                            'Yes'
                          );
                          setValue(
                            `${index}.${item.id}.${fieldIndex}.voucherParticularId`,
                            item.id
                          );
                        }
                      }}
                      inputDisable={true}
                      dataLabel={'accountNo'}
                      dataValue={'accountNo'}
                      style={{ marginBottom: '-12px' }}
                    />
                    <Button
                      className="position-absolute top-0 p-2"
                      variant="outline-primary"
                      style={{ right: 0 }}
                      onClick={() => {
                        setShowModal(true);
                        setCurVoucherParticular(item);
                        setCurParentGLCodeName(
                          `${index}.${item.id}.${fieldIndex}.accParent`
                        );
                      }}>
                      <BiSearch size={25} />
                    </Button>
                  </div>

                  <div className="ps-3 d-flex align-items-center gap-4">
                    <CommonInputFields
                      type={'text'}
                      name={`${index}.${item.id}.${fieldIndex}.accName`}
                      control={control}
                      placeholder={isParentGl ? 'GL Name' : 'Sub Ledger Name'}
                      disabled
                      style={{ marginBottom: '-12px' }}
                    />

                    <Button
                      onClick={() => removeField(index, fieldIndex, item?.id)}
                      style={{ padding: 0 }}
                      variant="none">
                      <MdRemoveCircle
                        style={{ fontSize: '25px', color: 'red' }}
                      />
                    </Button>
                  </div>
                </div>
              ))}
            </td>
          </tr>
        )}

        {item?.voucherParticulars?.length > 0 &&
          renderTableRows(item?.voucherParticulars)}

        {/* {item?.chartOfAccountAndParticularMaps?.length > 0 &&
          renderTableRows(item?.chartOfAccountAndParticularMaps)} */}
      </Fragment>
    ));
  };

  return <>{renderTableRows(dataList)}</>;
};

function CreateSupplierParticularWiseGLCreateAndMap() {
  //   const navigate = useNavigate();

  const [selectedSupplierID, setSelectedSupplierID] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [curVoucherParticular, setCurVoucherParticular] = useState({});
  //   const [clearBtnToggle, setClearBtnToggle] = useState(false);
  const [currentTab, setCurrentTab] = useState(SUPPLIER_TAB_NAME);
  const [currentParticularID, setCurrentParticularID] = useState(
    ParticularType.Common
  );
  const [deletedRows, setDeletedRows] = useState([]);
  const [rows, setRows] = useState([]);

  const [currentServiceId, setCurrentServiceId] = useState(
    `${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`
  );

  const { PARTICULAR_W_GL_MAP, INTEGRATION_TITLE_TXT } =
    BREADCRUMB_TEXT.otaIntegration;

  const toggleServiceIdTab = (tabId) => {
    reset();
    setSelectedSupplierID(0);
    setCurrentTab(tabId);

    switch (tabId) {
      case COMMON_TAB_NAME:
        setCurrentServiceId(`${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`);
        setCurrentParticularID(ParticularType.Common);
        break;
      case SUPPLIER_TAB_NAME:
        setCurrentServiceId(`${FLIGHT_SERVICE_ID}&${OTHER_SERVICE_ID}`);
        setCurrentParticularID(ParticularType.Supplier);
        break;
      case FLIGHT_TAB_NAME:
        setCurrentServiceId(FLIGHT_SERVICE_ID);
        setCurrentParticularID(ParticularType.Supplier);
        break;
      case OTHER_TAB_NAME:
        setCurrentServiceId(OTHER_SERVICE_ID);
        setCurrentParticularID(ParticularType.NonSupplier);
        break;
      case B2B_APP:
        setCurrentServiceId(FLIGHT_SERVICE_ID);
        setCurrentParticularID(ParticularType.NonSupplier);
        break;
      default:
        return;
    }
  };

  const tabStyle = (tabId) => {
    return {
      padding: '10px 15px',
      backgroundColor: tabId === currentTab ? '#c7ebfc' : '#fff',
      color: '#495057',
      fontWeight: 600,
      fontSize: '15px',
      border: tabId === currentTab ? '1px solid #dee2e6' : '1px solid #fff',
      borderRadius: '12px 12px 0px 0px',
      transition: 'all .3s ease-in-out',
      cursor: 'pointer'
    };
  };

  function handleCloseModal() {
    setShowModal(false);
  }

  const onSuccess = (message) => {
    notifySuccess(message);
    resetFormHandler();
    // navigate(-1);
    refetch();
  };

  const { reset, control, handleSubmit, setValue, getValues, unregister } =
    useForm();

  function resetFormHandler() {
    // setSelectedSupplierID(0);
    reset();
    setRows([]);
    setDeletedRows([]);
  }

  const addEndPint = API.ADD_PARTICULAR_WISE_GL;
  const { mutate, isLoading } = usePost(addEndPint, onSuccess);

  // get service data
  const {
    data: particularWiseGLlist,
    isLoading: particularWiseGLloading,
    refetch
  } = useGET(
    API.PARTICULAR_WISE_GL +
      `?particularTypeId=${currentParticularID}&${currentServiceId}`
  );

  const getItemFromParentGlTable = (data, item) => {
    // console.log(data);
    // console.log(curParentGLCodeName);

    const [rowIndex, itemId, fieldIndex] = curParentGLCodeName
      .split('.')
      .map(Number);

    if (data?.accountNo) {
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.accParent`,
        data?.accountNo
      );
      setValue(`${rowIndex}.${itemId}.${fieldIndex}.accName`, data?.accName);
      //   setValue(
      //     `${rowIndex}.${itemId}.${fieldIndex}.chartOfAccountId`,
      //     data?.id
      //   );
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.voucherParticularId`,
        item?.id
      );
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.chartOfParentAccountId`,
        data?.id
      );
      //   setValue(`${rowIndex}.${itemId}.${fieldIndex}.isDefault`, 'Yes');
    }
  };

  const prepareDataToSubmit = (inputData) => {
    const addedItems = [];

    Object.keys(inputData).forEach((key) => {
      inputData[key]?.forEach((itemArray) => {
        // Check if the current item is an array
        if (itemArray && Array.isArray(itemArray)) {
          itemArray.forEach((item) => {
            // Ensure that the necessary properties exist
            const {
              voucherParticularId,
              chartOfAccountId,
              chartOfParentAccountId = null,
              isDefault = 'No'
            } = item || {};

            if (voucherParticularId && chartOfParentAccountId) {
              addedItems.push({
                voucherParticularId,
                // chartOfAccountId,
                chartOfParentAccountId,
                // isDefault: isDefault === 'Yes',
                supplierId: selectedSupplierID
              });
            }
          });
        }
      });
    });

    return {
      addedItems,
      deletedItems: deletedRows?.length > 0 ? deletedRows : []
    };
  };

  const onSubmit = (data) => {
    if (!selectedSupplierID > 0) {
      notifyWarning('Select A Supplier!');
      return;
    }
    // console.log(data);
    // console.log(prepareDataToSubmit(data));

    const formData = prepareDataToSubmit(data);

    if (
      formData?.addedItems?.length === 0 &&
      formData?.deletedItems?.length === 0
    ) {
      notifyWarning('Can not submit empty data!');
      return;
    } else mutate(formData);
  };

  return (
    <>
      <PageTitle
        motherMenu={`${INTEGRATION_TITLE_TXT}`}
        activeMenu={PARTICULAR_W_GL_MAP}
        isBack
        subMenus={['Create']}
      />
      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Particular Wise GL Map'}
              disabledFilter
              disabledAdd
              enableExport={false}
            />
            <div className="row">
              <div className="card-body">
                <div className="form-validation">
                  <form
                    className="form-valide"
                    action="#"
                    method="post"
                    onSubmit={handleSubmit(onSubmit)}>
                    <div
                      //   style={tableContainerStyle}
                      className="position-relative">
                      <div style={tabContainerStyle}>
                        {tabList?.map((tab) => (
                          <div
                            key={tab.id}
                            onClick={() => toggleServiceIdTab(tab.code)}
                            style={tabStyle(tab.code)}>
                            {tab.name}
                          </div>
                        ))}
                      </div>

                      <table
                        className="table-hover table-responsive table-striped border-2 w-100"
                        // style={tableStyle}
                      >
                        <thead style={tHeadStyle}>
                          <tr>
                            <th className="table-primary p-2 text-white">
                              Particular Name
                            </th>
                            {currentTab === SUPPLIER_TAB_NAME ? (
                              <>
                                <th
                                  className="table-primary p-2 text-white"
                                  //   style={{ minWidth: '7rem' }}
                                >
                                  GL Code
                                </th>
                                <th className="table-primary p-2 text-white">
                                  GL Name
                                </th>
                              </>
                            ) : (
                              <>
                                <th className="table-primary p-2 text-white">
                                  Sub Ledger Code
                                </th>
                                <th className="table-primary p-2 text-white">
                                  Sub Ledger Name
                                </th>
                              </>
                            )}
                            {/* <th className="table-primary p-2 text-white">
                              Is Default
                            </th> */}
                          </tr>
                        </thead>

                        {/* {currentTab === OTHER_TAB_NAME && ( */}
                        <tbody
                        // style={tBodyStyle}
                        // valign="middle"
                        >
                          {particularWiseGLloading ? (
                            <TableDataLoader colSpan={4} />
                          ) : particularWiseGLlist?.data?.length > 0 ? (
                            <>
                              <tr>
                                <td colSpan={4}>
                                  <div className="p-3 form-group row d-flex justify-content-center">
                                    <label
                                      className="col-3 col-form-label fs-5"
                                      htmlFor="val-supplierId"
                                      style={{
                                        backgroundColor: 'var(--primary)',
                                        color: '#fff',
                                        borderRadius: '0.625rem'
                                      }}>
                                      Supplier
                                      <span className="text-danger">
                                        &nbsp;*
                                      </span>
                                    </label>
                                    <div className="col-3">
                                      <select
                                        className={'form-select'}
                                        name="supplierId"
                                        onChange={(e) => {
                                          const selectedValue = e.target.value;
                                          setSelectedSupplierID(
                                            parseInt(selectedValue)
                                          );
                                        }}>
                                        {MockSupplier?.map((item, index) => (
                                          <option value={item.id} key={index}>
                                            {item?.name}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                              <TableBody
                                dataList={particularWiseGLlist?.data}
                                // dataList={mockAPIdata}
                                control={control}
                                setValue={setValue}
                                setShowModal={setShowModal}
                                setCurParentGLCodeName={setCurParentGLCodeName}
                                setCurVoucherParticular={
                                  setCurVoucherParticular
                                }
                                getValues={getValues}
                                unregister={unregister}
                                deletedRows={deletedRows}
                                setDeletedRows={setDeletedRows}
                                rows={rows}
                                setRows={setRows}
                                //   triggerClear={clearBtnToggle}
                                isParentGl
                              />
                            </>
                          ) : (
                            <TableNoDataFound colSpan={4} />
                          )}
                        </tbody>
                        {/* )} */}
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        onClick={resetFormHandler}
                        disabled={isLoading}>
                        {FORM_TEXTS.CLEAR}
                      </button>
                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2"
                        disabled={isLoading}>
                        {FORM_TEXTS.SUBMIT}
                      </Button>
                    </div>
                  </form>

                  {/* modal */}
                  <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={currentTab === SUPPLIER_TAB_NAME ? 'p' : 'c'}
                    getItemFromParentGlTable={(data) =>
                      getItemFromParentGlTable(data, curVoucherParticular)
                    }
                    status={true}
                    {...(currentTab !== SUPPLIER_TAB_NAME && {
                      allowedTransaction: 'A'
                    })}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateSupplierParticularWiseGLCreateAndMap;

// tab names
const COMMON_TAB_NAME = 'tab-common';
const SUPPLIER_TAB_NAME = 'tab-supplier';
const FLIGHT_TAB_NAME = 'tab-flight';
const OTHER_TAB_NAME = 'tab-other';
const B2B_APP = 'tab-b2b';

const tabContainerStyle = {
  position: 'sticky',
  display: 'flex',
  top: 0,
  zIndex: 10,
  isolation: 'isolate',
  overflow: 'hidden',
  background: 'white',
  transform: 'translate(2px, 3px)'
};

const tHeadStyle = {
  position: 'sticky',
  top: 40,
  zIndex: 10,
  isolation: 'isolate',
  background: 'var(--primary)',
  color: 'white',
  borderRadius: '12px'
};

const tBodyStyle = {
  height: '100%',
  maxHeight: '450px',
  overflow: 'auto'
};

const tabList = [
  //   { id: 3, code: COMMON_TAB_NAME, name: 'Companies Common GL' },
  { id: 4, code: SUPPLIER_TAB_NAME, name: 'Supplier Wise Parent GL' }
  //   { id: 5, code: FLIGHT_TAB_NAME, name: 'Sub Ledger For Flight Services' },
  //   { id: 6, code: OTHER_TAB_NAME, name: 'Sub Ledger For Other Services' },
  //   { id: 7, code: B2B_APP, name: 'Sub Ledger For B2B Applications' }
];

const ParticularType = {
  Common: 1,
  Supplier: 2,
  NonSupplier: 3
};

const isDefaultOptions = [
  { name: 'Yes', value: 'Yes' },
  { name: 'No', value: 'No' }
];

const MockSupplier = [
  { name: 'Select Supplier', id: null },
  { name: 'Samindra', id: 1 },
  { name: 'Nabil', id: 2 }
];

// service id
const FLIGHT_SERVICE_ID = 'serviceIds=1';
const OTHER_SERVICE_ID =
  'serviceIds=2&serviceIds=3&serviceIds=4&serviceIds=5&serviceIds=6&serviceIds=7&serviceIds=8';

