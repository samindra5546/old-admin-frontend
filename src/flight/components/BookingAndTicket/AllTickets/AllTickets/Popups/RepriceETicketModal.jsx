import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { AiFillEdit } from 'react-icons/ai';
import { useNavigate, useParams } from 'react-router-dom';
import * as yup from 'yup';
import FormInputLabel from '../../../../../../common/components/FormComponents/FormInputLabel';
import flightAPI from '../../../../../helpers/flightAPI';
import { handleNumberInput } from '../../../../../helpers/utilities';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const RepriceETicketModal = ({
  open = false,
  handleClose = console.log,
  bookingId = ''
}) => {
  const [isUpdate, setIsUpdate] = useState(false);
  const [modifiedPaxPrices, setModifiedPaxPrices] = useState([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState({});
  const navigate = useNavigate();
  const { parentMenu = '' } = useParams();

  const {
    data: { data: { data: repriceETicketData = {} } = {} } = {},
    isLoading: isRepriceETicketLoading,
    isError,
    error
  } = useQuery({
    queryKey: ['repriceETicket', bookingId, modifiedPaxPrices],
    queryFn: () =>
      flightAPI.post(`/api/AllTicket/GetRepriceInfoFromSupplierGateway`, {
        bookingId: bookingId,
        modifiedPaxPrices: modifiedPaxPrices
      }),
    enabled: !!bookingId,
    onSuccess: ({ data }) => {
      data?.data?.paxTypeWisePrices?.sort(
        (a, b) => a.passengerTypeId - b.passengerTypeId
      );
      const paxTypeWisePricesData = data?.data?.paxTypeWisePrices;
      resetFormValue(paxTypeWisePricesData);
    }
  });

  const {
    mutate: repriceUpdateMutate,
    isLoading: isRepriceUpdateMutationLoading
  } = useFlightUpdate({
    endpoint: '/api/AllTicket/UpdateBookingPricesAfterReprice',
    onSuccess: () => {
      navigate(`/${parentMenu}`);
    }
  });

  const {
    data: { data: paymentMethodsData = [] } = {},
    isLoading: isPaymentMethodLoading
  } = useQuery([`/api/CommonDropdown/DropdownForOfflinePaymentMethods`]);

  const schema = yup.object({
    modifiedPaxPrices: yup.array().of(
      yup.object({
        basePurchasePrice: yup
          .number()
          .min(1, 'Greater than 0')
          .typeError('Base price must be a number')
          .required('Base price is required'),
        taxPurchasePrice: yup
          .number()
          .min(1, 'Greater than 0')
          .typeError('Tax must be a number')
          .required('Tax is required'),
        exemptAITTax: yup
          .number()
          .min(0)
          .typeError('AIT must be a number')
          .required('AIT tax is required')
      })
    )
  });

  const handlePaymentMethodSelection = (selectedId) => {
    const selected = paymentMethodsData?.find((pm) => pm.id == selectedId);
    if (selected?.id) {
      setSelectedPaymentMethod(selected);
    }
  };

  const convenienceFee = selectedPaymentMethod?.id
    ? Math.ceil(
        repriceETicketData?.grandTotalWithoutConvenience *
          (selectedPaymentMethod?.convenienceChargeRate / 100)
      )
    : 0;
  const grandTotal = selectedPaymentMethod?.id
    ? convenienceFee + repriceETicketData?.grandTotalWithoutConvenience
    : 0;

  // hook form
  const {
    handleSubmit,
    formState: { errors },
    register,
    setValue,
    clearErrors
  } = useForm({
    mode: 'onChange',
    resolver: yupResolver(schema)
  });

  const handleOnSubmit = (data) => {
    const bId = parseInt(bookingId);
    let payload = {
      ...data,
      bookingId: bId
    };

    if (isUpdate) {
      setModifiedPaxPrices(data?.modifiedPaxPrices);
      setIsUpdate(false);
    } else {
      (payload.paymentMethodId = selectedPaymentMethod?.id),
        (payload.grandTotalAmount = grandTotal);
      repriceUpdateMutate(payload);
    }
  };

  const resetFormValue = (data = []) => {
    if (data?.length > 0) {
      for (let index = 0; index < data.length; index++) {
        const reprice = data[index];

        setValue(
          `modifiedPaxPrices.${index}.basePurchasePrice`,
          reprice?.basePurchasePrice
        );
        setValue(
          `modifiedPaxPrices.${index}.taxPurchasePrice`,
          reprice?.taxPurchasePrice
        );
        setValue(
          `modifiedPaxPrices.${index}.exemptAITTax`,
          reprice?.exemptAITTax
        );
        setValue(
          `modifiedPaxPrices.${index}.passengerTypeId`,
          reprice?.passengerTypeId
        );
      }
      clearErrors();
    }
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="reprice-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton>
        <Modal.Title
          id="edit-eticker-preview-modal"
          className="d-flex justify-content-between w-100 align-items-center me-5 gap-3">
          <span>Fare Details (Pax Type Wise)</span>
          {!isRepriceETicketLoading && !isError && (
            <button
              className={`btn btn-sm ${!isUpdate ? 'btn-secondary' : 'btn-dark'}`}
              type="button"
              disabled={isUpdate}
              onClick={() => {
                setIsUpdate(true);
              }}>
              Modify Purchase
              <AiFillEdit className="fs-20 ms-2" />
            </button>
          )}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body className="m-0 p-0 passenger-info-edit">
        {isRepriceETicketLoading ? (
          <CustomLoading />
        ) : isError ? (
          <RepriceErrorMessage message={error?.response?.data?.message} />
        ) : (
          <Fragment>
            <form onSubmit={handleSubmit(handleOnSubmit)}>
              <div className="py-2 px-3">
                <div className=" table-responsive">
                  {!repriceETicketData?.isRepriceSuccess &&
                    repriceETicketData?.repriceSupplierMessage && (
                      <div className="alert w-500 alert-warning text-black fs-14">
                        <span>
                          Supplier Message:{' '}
                          {repriceETicketData?.repriceSupplierMessage}
                        </span>
                      </div>
                    )}

                  {repriceETicketData?.isPriceChanged && (
                    <div className="alert w-500 alert-primary text-primary fs-16">
                      Price has been changed.
                    </div>
                  )}
                  <table className="table table-borderless table-information">
                    <tbody>
                      <tr className="title">
                        <td>SL</td>
                        <td>Type</td>
                        <td>Person</td>
                        <td className="text-end" style={{ width: '110px' }}>
                          Purchase Base
                        </td>
                        <td className="text-end" style={{ width: '110px' }}>
                          Purchase Tax
                        </td>
                        <td className="text-end" style={{ width: '110px' }}>
                          Exempt Tax
                        </td>
                        <td className="text-end">Base Fare</td>
                        <td className="text-end">Tax</td>
                        <td className="text-end">AIT &nbsp;</td>
                        <td className="text-end" colSpan={2}>
                          Total
                        </td>
                      </tr>

                      {repriceETicketData?.paxTypeWisePrices?.map(
                        (reprice, index) => {
                          return (
                            <tr className="" key={index + 1}>
                              <td>{index + 1}</td>
                              <td>{reprice?.passengerTypeDetailed}</td>
                              <td>{reprice?.passengerCount || 1}</td>
                              <td className="text-end ">
                                {!isUpdate &&
                                  (reprice?.basePurchasePrice?.toLocaleString(
                                    'en-IN'
                                  ) ||
                                    0)}
                                {isUpdate && (
                                  <input
                                    type="text"
                                    onKeyDown={handleNumberInput}
                                    className="form-control text-end sm-table-cell-h px-1"
                                    placeholder={'Enter Purchase Base Price'}
                                    {...register(
                                      `modifiedPaxPrices.${index}.basePurchasePrice`,
                                      {
                                        valueAsNumber: true
                                      }
                                    )}
                                  />
                                )}
                              </td>
                              <td className="text-end">
                                {!isUpdate &&
                                  (reprice?.taxPurchasePrice?.toLocaleString(
                                    'en-IN'
                                  ) ||
                                    0)}
                                {isUpdate && (
                                  <input
                                    name="taxPurchasePrice"
                                    type="text"
                                    onKeyDown={handleNumberInput}
                                    className="form-control text-end sm-table-cell-h px-1"
                                    placeholder={'Enter Purchase Base Price'}
                                    {...register(
                                      `modifiedPaxPrices.${index}.taxPurchasePrice`,
                                      {
                                        valueAsNumber: true,
                                        required: 'This field is required.'
                                      }
                                    )}
                                  />
                                )}
                              </td>

                              <td className="text-end">
                                {!isUpdate &&
                                  (reprice?.exemptAITTax?.toLocaleString(
                                    'en-IN'
                                  ) ||
                                    0)}
                                {isUpdate && (
                                  <input
                                    name="exemptAITTax"
                                    type="text"
                                    onKeyDown={handleNumberInput}
                                    className="form-control text-end sm-table-cell-h px-1"
                                    placeholder={'Enter Purchase Base Price'}
                                    {...register(
                                      `modifiedPaxPrices.${index}.exemptAITTax`,
                                      {
                                        valueAsNumber: true
                                      }
                                    )}
                                  />
                                )}
                              </td>
                              <td className="text-end">
                                {reprice?.baseSellingPrice?.toLocaleString(
                                  'en-IN'
                                ) || 0}
                              </td>
                              <td className="text-end">
                                {reprice?.taxSellingPrice?.toLocaleString(
                                  'en-IN'
                                ) || 0}
                              </td>
                              <td className="text-end">
                                {reprice?.aitSellingPrice?.toLocaleString(
                                  'en-IN'
                                ) || 0}{' '}
                                &nbsp;
                              </td>
                              <td className="text-end" colSpan={2}>
                                {reprice?.totalGrossSellingPrice?.toLocaleString(
                                  'en-IN'
                                ) || 0}
                              </td>
                            </tr>
                          );
                        }
                      )}

                      {/* error messages */}
                      {isUpdate && (
                        <tr>
                          <td colSpan={11}>
                            {errors?.modifiedPaxPrices &&
                              errors?.modifiedPaxPrices?.map((er, index) => (
                                <Fragment key={index}>
                                  <div className="text-danger d-flex flex-column">
                                    <span>
                                      {er?.basePurchasePrice &&
                                        `* ${er?.basePurchasePrice?.message} . (${index + 1})`}
                                    </span>

                                    <span>
                                      {er?.taxPurchasePrice &&
                                        `* ${er?.taxPurchasePrice?.message} . (${index + 1})`}
                                    </span>

                                    <span>
                                      {er?.exemptAITTax &&
                                        `* ${er?.exemptAITTax?.message} . (${index + 1})`}
                                    </span>
                                  </div>
                                  <hr />
                                </Fragment>
                              ))}
                          </td>
                        </tr>
                      )}

                      <tr className="">
                        <td colSpan={9}></td>
                        <td className="title">Air Fare</td>
                        <td className="title text-end">
                          {repriceETicketData?.airFareSubTotal?.toLocaleString(
                            'en-IN'
                          ) || 0}
                        </td>
                      </tr>

                      <tr className="">
                        <td colSpan={9}></td>
                        <td>Discount (-)</td>
                        <td className="text-end">
                          {repriceETicketData?.totalAllDiscountAmount?.toLocaleString(
                            'en-IN'
                          ) || 0}
                        </td>
                      </tr>
                      <tr className="">
                        <td colSpan={9}></td>
                        <td>Addons Charge</td>
                        <td className="text-end">
                          {repriceETicketData?.totalAddonsAmount?.toLocaleString(
                            'en-IN'
                          ) || 0}
                        </td>
                      </tr>
                      <tr className="">
                        <td colSpan={9}></td>
                        <td>Ancillary Charge</td>
                        <td className="text-end">
                          {repriceETicketData?.totalAncillaryAmount?.toLocaleString(
                            'en-IN'
                          ) || 0}
                        </td>
                      </tr>
                      <tr className="">
                        <td colSpan={9}></td>
                        <td>Insurance</td>
                        <td className="text-end">
                          {repriceETicketData?.totalInsuranceAmount?.toLocaleString(
                            'en-IN'
                          ) || 0}
                        </td>
                      </tr>

                      <tr className="">
                        <td colSpan={5}>
                          <div className="d-flex w-auto gap-3 sm-table-cell-h align-items-center">
                            <FormInputLabel
                              inputName="paymentMethodId"
                              label="Payment Method:"
                              required={!isUpdate}
                            />
                            <select
                              disabled={
                                isPaymentMethodLoading ||
                                isRepriceUpdateMutationLoading ||
                                isUpdate
                              }
                              onChange={(e) =>
                                handlePaymentMethodSelection(e?.target?.value)
                              }
                              className="form-select sm-table-cell-h">
                              <option value="" hidden>
                                -- Select --
                              </option>
                              {paymentMethodsData?.map((pm) => (
                                <option key={pm?.id} value={pm?.id}>
                                  {pm?.name} - {pm?.convenienceChargeRate}%
                                </option>
                              ))}
                            </select>
                          </div>
                        </td>
                        <td colSpan={4}></td>
                        <td>Convenience Fees</td>
                        <td className="text-end">
                          {convenienceFee?.toLocaleString('en-IN') ?? 0}
                        </td>
                      </tr>
                      <tr className="">
                        <td colSpan={9}></td>
                        <td className="title my-0 py-0">Grand Total</td>
                        <td className="title text-end">
                          {grandTotal?.toLocaleString('en-IN') ?? 0}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="d-flex gap-2 text-end w-100 justify-content-end mb-2">
                    <div className="d-flex gap-2">
                      {isUpdate && (
                        <button
                          type="button"
                          className="btn btn-info btn-sm"
                          onClick={() => {
                            resetFormValue(
                              repriceETicketData?.paxTypeWisePrices
                            );
                          }}>
                          Reset
                        </button>
                      )}
                      {isUpdate && (
                        <button
                          disabled={!isUpdate}
                          type="button"
                          onClick={() => setIsUpdate(false)}
                          className="btn btn-danger btn-sm">
                          Cancel
                        </button>
                      )}

                      <button
                        disabled={
                          (!isUpdate && !selectedPaymentMethod?.id) ||
                          isRepriceUpdateMutationLoading
                        }
                        type="submit"
                        className="btn btn-primary btn-sm">
                        {!isUpdate ? 'Save' : 'Update Calculated Price'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </Fragment>
        )}
      </Modal.Body>
    </Modal>
  );
};

function RepriceErrorMessage({ message }) {
  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: '250px' }}>
      <h4 className="text-danger text-center m-3">
        {message?.length > 0 ? (
          message
        ) : (
          <span>
            We&apos;re unable to process your request because we didn&apos;t
            receive a response from backend service.
            <br />
            Please contact the help desk.
          </span>
        )}
      </h4>
    </div>
  );
}

export default RepriceETicketModal;
