import React, { Fragment, useEffect, useState } from 'react';
import PageTitle from '../../../flight/components/SharedLayouts/PageTitle';
import { BREADCRUMB_TEXT } from '../../utils/breadcrumbText';
import SearchModal from '../../components/common/SearchModal';
import { useForm } from 'react-hook-form';
import CommonInputFields from '../../components/common/CommonInputFields';
import CommonCardHeader from '../../components/common/CommonCardHeader';
// import TableNoDataFound from '../../components/common/TableNoDataFound';
import { BiSearch } from 'react-icons/bi';
import { API } from '../../api/endpoints';
import { MdAddCircle, MdRemoveCircle } from 'react-icons/md';
import { Button } from 'react-bootstrap';
import useGET from '../../hooks/use-get.hook';
import {
  notifySuccess,
  notifyWarning
} from '../../../flight/components/SharedLayouts/Toaster';
import usePost from '../../hooks/use-post.hook';

const CashFlowTable = ({
  cashFlowCaptions,
  control,
  setValue,
  isParentGl,
  setShowModal,
  setCurParentGLCodeName,
  setCurCaption,
  getValues,
  unregister,
  deletedRows,
  setDeletedRows,
  triggerClear
}) => {
  const [rows, setRows] = useState({});

  const appendField = (rowIndex, item) => {
    setRows((prev) => ({
      ...prev,
      [rowIndex]: {
        ...prev[rowIndex],
        [item?.id]: [
          ...(prev[rowIndex]?.[item?.id] || []),
          { id: 0, cashFlowCaptionId: 0, chartOfAccountId: 0 }
        ]
      }
    }));
  };

  const removeFromForm = (rowIndex, objectIndex, itemId) => {
    const values = getValues(`${rowIndex}`); // Get the array at the specified rowIndex
    // console.log(`rowIndex: ${rowIndex}`);
    // console.log(`fieldIndex: ${objectIndex}`);

    // console.log(values);
    // console.log(values[itemId][objectIndex]);

    if (values && values[itemId][objectIndex]) {
      // Unregister all fields for the specific object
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

      // // Update the form data array with the new state
      // setValue(`${rowIndex}`, updatedArray);

      // // Adjust the field names of the remaining items
      // updatedArray.forEach((item, idx) => {
      //   Object.keys(item).forEach((fieldName) => {
      //     setValue(`${rowIndex}.${idx}.${fieldName}`, item[fieldName]);
      //   });
      // });
    }
  };

  const removeField = (rowIndex, fieldIndex, itemId) => {
    // console.log(`rowIndex: ${rowIndex}`);
    // console.log(`fieldIndex: ${fieldIndex}`);
    // console.log(`itemId: ${itemId}`);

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

  const handleDeleteArr = (id, cashFlowCaptionId, chartOfAccountId) => {
    setDeletedRows((prev) => [
      ...prev,
      ...[{ id, cashFlowCaptionId, chartOfAccountId }]
    ]);
  };

  useEffect(() => {
    setRows({});
  }, [triggerClear]);

  const renderTableRows = (items) => {
    return items?.map((item, index) => (
      <Fragment key={item?.id + Math.random().toString(36).substr(2, 9)}>
        {item?.level === 1 && (
          <tr>
            <td className="p-3 text-wrap">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td></td>
            <td></td>
          </tr>
        )}

        {item?.level === 2 && (
          <tr>
            <td></td>
            <td className="py-3 text-wrap">
              <strong>{item?.caption}</strong>
            </td>
            <td></td>
            <td></td>
          </tr>
        )}

        {item?.level === 3 && (
          <tr>
            <td></td>
            <td>
              <div className="d-flex align-items-center justify-content-end gap-2">
                <span>{item?.caption}</span>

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
              {item?.captionAndChartOfAccountMaps?.length > 0 &&
                item?.captionAndChartOfAccountMaps
                  ?.filter((mapItem) => {
                    return !deletedRows?.some(
                      (deletedItem) =>
                        mapItem.id === deletedItem.id &&
                        mapItem.cashFlowCaptionId ===
                          deletedItem.cashFlowCaptionId &&
                        mapItem.chartOfAccountId ===
                          deletedItem.chartOfAccountId
                    );
                  })
                  ?.map((map, mapIndex) => (
                    <div
                      key={mapIndex + Math.random().toString(36).substr(2, 9)}
                      className="d-flex gap-3 mt-2 justify-content-evenly">
                      <div>
                        <input
                          type="text"
                          className="form-control"
                          id="val-accountNo"
                          name="val-accountNo"
                          autoComplete={'val-accountNo'}
                          disabled
                          value={map?.chartOfAccount?.accountNo}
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
                          value={map?.chartOfAccount?.accName}
                        />
                        <Button
                          onClick={() =>
                            handleDeleteArr(
                              map?.id,
                              map?.cashFlowCaptionId,
                              map?.chartOfAccountId
                            )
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
                  style={{ minWidth: '35rem' }}>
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
                            `${index}.${item.id}.${fieldIndex}.cashFlowCaptionId`,
                            item?.id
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
                        setCurCaption(item);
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

        {item?.cashFlowCaptions?.length > 0 &&
          renderTableRows(item?.cashFlowCaptions)}
      </Fragment>
    ));
  };

  return <>{renderTableRows(cashFlowCaptions)}</>;
};

const CFScoaMap = () => {
  const [showModal, setShowModal] = useState(false);
  const [clearBtnToggle, setClearBtnToggle] = useState(false);
  const [curParentGLCodeName, setCurParentGLCodeName] = useState('');
  const [curCaption, setCurCaption] = useState({});
  const [deletedRows, setDeletedRows] = useState([]);

  const { CFS_COA_MAP, INTEGRATION_TITLE_TXT } = BREADCRUMB_TEXT.otaIntegration;

  // fetch all COA-CSF Mapped Data
  const { data, isLoading, isError, error, refetch } = useGET(
    API.GetMappedCOA_CFS
  );

  const {
    // register,
    reset,
    control,
    handleSubmit,
    setValue,
    getValues,
    unregister
    // formState: { errors }
  } = useForm({
    // defaultValues: {
    //   captionCoAMaps: [{ id: 0, cashFlowCaptionId: 0, chartOfAccountId: 0 }]
    // }
  });

  const handleCloseModal = () => {
    setShowModal(false);
  };

  //success response
  const onSuccess = (message) => {
    setDeletedRows([]);
    setClearBtnToggle((prev) => !prev);
    notifySuccess(message);

    refetch();
    reset();
    // closeBtn();
  };

  //Add caption
  const AddMap = API.AddMappedCOA_CFS;
  const { mutate, isLoading: addInProgress } = usePost(AddMap, onSuccess);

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
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.chartOfAccountId`,
        data?.id
      );
      setValue(
        `${rowIndex}.${itemId}.${fieldIndex}.cashFlowCaptionId`,
        item?.id
      );
    }
  };

  // const prepareDataToSubmit = (inputData) => {
  //   const addedItems = [];

  //   Object.keys(inputData).forEach((key) => {
  //     inputData[key]?.forEach((item) => {
  //       if (item) {
  //         const { cashFlowCaptionId, chartOfAccountId } = item[0];
  //         if (cashFlowCaptionId && chartOfAccountId) {
  //           addedItems.push({
  //             cashFlowCaptionId,
  //             chartOfAccountId
  //           });
  //         }
  //       }
  //     });
  //   });

  //   return {
  //     addedItems,
  //     deletedItems: deletedRows?.length > 0 ? deletedRows : []
  //   };
  // };

  const prepareDataToSubmit = (inputData) => {
    const addedItems = [];

    Object.keys(inputData).forEach((key) => {
      inputData[key]?.forEach((item) => {
        // Ensure that the item exists and is an array with at least one element
        if (item && Array.isArray(item) && item[0]) {
          const { cashFlowCaptionId, chartOfAccountId } = item[0];

          // Only add the item if both cashFlowCaptionId and chartOfAccountId are present
          if (cashFlowCaptionId && chartOfAccountId) {
            addedItems.push({
              cashFlowCaptionId,
              chartOfAccountId
            });
          }
        }
      });
    });

    return {
      addedItems,
      deletedItems: deletedRows?.length > 0 ? deletedRows : []
    };
  };

  const onSubmit = (data) => {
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
        activeMenu={CFS_COA_MAP}
        // isBack
        // subMenus={['Create']}
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <CommonCardHeader
              title={'Cash Flow Statement - Chart of Accounts Map'}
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
                      className="table-responsive"
                      //   style={tableContainerStyle}
                      // className="position-relative"
                    >
                      <table
                        className="table table-responsive table-striped"
                        // style={tableStyle}
                      >
                        <thead className="text-center thead-primary">
                          <tr>
                            <th className="p-2 text-white">Particular</th>
                            <th className="p-2 text-white">Details</th>
                            <th className="p-2 text-white text-wrap">
                              Sub Ledger Code
                            </th>
                            <th className="p-2 text-white text-wrap">
                              Sub Ledger Name
                            </th>
                          </tr>
                        </thead>

                        <tbody
                          // style={tBodyStyle}
                          valign="middle">
                          <CashFlowTable
                            cashFlowCaptions={data?.data}
                            control={control}
                            setValue={setValue}
                            setShowModal={setShowModal}
                            setCurParentGLCodeName={setCurParentGLCodeName}
                            setCurCaption={setCurCaption}
                            getValues={getValues}
                            unregister={unregister}
                            deletedRows={deletedRows}
                            setDeletedRows={setDeletedRows}
                            triggerClear={clearBtnToggle}
                          />
                        </tbody>
                      </table>
                    </div>

                    <div className="d-flex align-items-center justify-content-center pt-5 gap-3">
                      <Button
                        type="submit"
                        variant="primary"
                        className="mt-2"
                        // disabled={isLoading}
                      >
                        Submit
                      </Button>
                      <button
                        type="button"
                        className="btn btn-danger mt-2"
                        onClick={() => {
                          reset();
                          setClearBtnToggle((prev) => !prev);
                        }}
                        // disabled={isLoading}
                      >
                        Clear
                      </button>
                    </div>
                  </form>

                  {/* modal */}
                  <SearchModal
                    show={showModal}
                    onClose={handleCloseModal}
                    size={'lg'}
                    criteria={'c'}
                    getItemFromParentGlTable={(data) =>
                      getItemFromParentGlTable(data, curCaption)
                    }
                    status={true}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CFScoaMap;

