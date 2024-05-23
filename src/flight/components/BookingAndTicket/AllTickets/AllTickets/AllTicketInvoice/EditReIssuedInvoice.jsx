import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const reissueInvoiceSchema = yup
  .object({
    adjustmentPrice: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(1)
      .max(999999999999999),
    airlineCharge: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0)
      .max(999999999999999),
    serviceCharge: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0)
      .max(999999999999999),
    otherCharge: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0)
      .max(999999999999999),
    remarks: yup.string()
  })
  .required();

const EditReIssuedInvoice = ({
  modalClose,
  bookingInvoiceId,
  setInvoiceId,
  refetchAllInvoices
}) => {
  const { bookingId = '' } = useParams();

  //   react hook form
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(reissueInvoiceSchema)
  });

  const {
    data: {
      data: {
        basePurchasePrice = 0,
        taxPurchasePrice = 0,
        websitePrice = 0,
        supplierPrice = 0,
        bookingCode = '',
        invoiceCode = 0,
        invoiceId = 0
      } = {}
    } = {},
    isLoading: invoiceDataLoading
  } = useQuery(
    [
      `/api/AllTicket/GetInvoiceInformationForUpdate/${bookingInvoiceId}`,
      bookingInvoiceId
    ],
    {
      enabled: !!bookingInvoiceId,
      cacheTime: 0,
      onSuccess: ({ data }) => {
        setValue('adjustmentPrice', data?.adjustmentPrice);
        setValue('airlineCharge', data?.airlineCharge);
        setValue('serviceCharge', data?.serviceCharge);
        setValue('otherCharge', data?.otherCharge);
        setValue('remarks', data?.remarks);
      }
    }
  );

  //   grand total
  const grandTotal =
    parseInt(watch('airlineCharge') || 0) +
    parseInt(watch('serviceCharge') || 0) +
    parseInt(watch('adjustmentPrice') || 0) +
    parseInt(watch('otherCharge') || 0);

  // PUT mutation
  const {
    mutate: reIssuedInvoiceAddMutate,
    isLoading: isLoadingReIssuedInvoiceMutate
  } = useFlightUpdate({
    endpoint: '/api/AllTicket/UpdateInvoiceForReIssue',
    idempotencyKey: bookingId,
    onSuccess: () => {
      refetchAllInvoices();
      setInvoiceId(null);
      modalClose();
    }
  });

  const handleFormSubmit = (data) => {
    reIssuedInvoiceAddMutate({ ...data, invoiceId });
  };

  return (
    <>
      <Modal
        show={open}
        onHide={modalClose}
        aria-labelledby="invoice-edit"
        centered
        backdrop="static"
        size="xl">
        <Modal.Header closeButton className="px-4">
          <Modal.Title className="fs-5" id="invoice-edit">
            <span className="text-primary">Re-issued: </span>
            Invoice no. {invoiceCode ?? ''}
          </Modal.Title>
        </Modal.Header>

        {invoiceDataLoading ? (
          <CustomLoading fullscreen={false} />
        ) : (
          <Modal.Body className="px-4 py-3">
            <form
              className="table-responsive"
              onSubmit={handleSubmit(handleFormSubmit)}>
              <table className="table table-information table-borderless">
                <tbody className="title">
                  <tr className="text-center">
                    <td>Item</td>
                    <td>Description</td>
                    <td>Base Fare (BDT)</td>
                    <td>Tax (BDT)</td>
                    <td>Supplier Price (BDT)</td>
                    <td>Website Price (BDT)</td>
                    <td>Item Cost (BDT)</td>
                  </tr>
                </tbody>
                <tbody>
                  <tr>
                    <td>Previous Ticket Price</td>
                    <td className="text-center">
                      Booking ID <br /> {bookingCode}
                    </td>
                    <td className="text-center">
                      {basePurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-center">
                      {taxPurchasePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-center">
                      {supplierPrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td className="text-center">
                      {websitePrice?.toLocaleString('en-IN') ?? 0}
                    </td>
                    <td></td>
                  </tr>

                  <tr>
                    <td>Price Adjustment For Re-issue</td>
                    <td colSpan={5}></td>
                    <td className="text-center">
                      <Controller
                        control={control}
                        name="adjustmentPrice"
                        defaultValue={0}
                        render={({ field, fieldState: { error } }) => {
                          return (
                            <input
                              className={`form-control text-center table-input ${
                                error ? 'border-danger' : ''
                              }`}
                              type="number"
                              min={1}
                              {...field}
                            />
                          );
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td>Re-issue Penalty</td>
                    <td colSpan={5}></td>
                    <td>
                      <Controller
                        control={control}
                        name="airlineCharge"
                        defaultValue={0}
                        render={({ field, fieldState: { error } }) => {
                          return (
                            <input
                              className={`form-control text-center table-input ${
                                error ? 'border-danger' : ''
                              }`}
                              type="number"
                              min={0}
                              {...field}
                            />
                          );
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td>Service Charge</td>
                    <td colSpan={5}></td>
                    <td>
                      <Controller
                        control={control}
                        name="serviceCharge"
                        defaultValue={0}
                        render={({ field, fieldState: { error } }) => {
                          return (
                            <input
                              className={`form-control text-center table-input ${
                                error ? 'border-danger' : ''
                              }`}
                              type="number"
                              min={0}
                              {...field}
                            />
                          );
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td>Others Charge</td>
                    <td colSpan={4}>
                      <Controller
                        control={control}
                        name="remarks"
                        defaultValue={''}
                        render={({ field }) => {
                          return (
                            <input
                              className="form-control rounded-0 table-input"
                              type="text"
                              placeholder="Provide charge information"
                              {...field}
                            />
                          );
                        }}
                      />
                    </td>
                    <td></td>
                    <td>
                      <Controller
                        control={control}
                        name="otherCharge"
                        defaultValue={0}
                        render={({ field, fieldState: { error } }) => {
                          return (
                            <input
                              className={`form-control text-center table-input ${
                                error ? 'border-danger' : ''
                              }`}
                              type="number"
                              min={0}
                              {...field}
                            />
                          );
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={5}></td>
                    <td className="text-center fw-bolder">Grand Total:</td>
                    <td className="text-center fs-5">
                      {grandTotal?.toLocaleString('en-IN')}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="d-flex justify-content-between me-4">
                <div className="fs-13">
                  {!!errors &&
                    Object.keys(errors).map((key) => (
                      <span
                        key={key}
                        className="d-block text-danger text-capitalize fs-6">
                        * {errors[key].message}
                      </span>
                    ))}
                </div>
                <button className="btn btn-primary" type="submit">
                  {isLoadingReIssuedInvoiceMutate ? 'Updating...' : 'Update'}
                </button>
              </div>
            </form>
          </Modal.Body>
        )}
      </Modal>
    </>
  );
};

export default EditReIssuedInvoice;
