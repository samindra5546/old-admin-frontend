import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { Modal } from 'react-bootstrap';
import { Controller, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import * as yup from 'yup';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';

const customInvoiceSchema = yup
  .object({
    otherCharge: yup
      .number()
      .transform((p, o) => (o === '' ? 0 : p))
      .min(0)
      .max(999999999999999),
    remarks: yup.string()
  })
  .required();

const EditCustomInvoice = ({
  modalClose,
  bookingInvoiceId,
  setInvoiceId,
  refetchAllInvoices
}) => {
  const { bookingId = '' } = useParams();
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
        setValue('otherCharge', data?.otherCharge);
        setValue('remarks', data?.remarks);
      }
    }
  );
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(customInvoiceSchema)
  });

  // PUT mutation
  const {
    mutate: customInvoiceUpdateMutate,
    isLoading: customInvoiceUpdateLoading
  } = useFlightUpdate({
    endpoint: '/api/AllTicket/UpdateInvoiceForCustom',
    idempotencyKey: bookingId,
    onSuccess: () => {
      refetchAllInvoices();
      setInvoiceId(null);
      modalClose();
    }
  });

  const handleFormSubmit = (data) => {
    customInvoiceUpdateMutate({ ...data, invoiceId });
  };

  return (
    <>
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
              <span className="text-primary">Custom: </span>
              Invoice no. {invoiceCode ?? ''}
            </Modal.Title>
          </Modal.Header>

          {invoiceDataLoading ? (
            <CustomLoading fullscreen={false} />
          ) : (
            <Modal.Body className="px-4 py-3">
              <form
                className="table-responsive "
                onSubmit={handleSubmit(handleFormSubmit)}>
                <table className="table table-information table-borderless">
                  <tbody className="title">
                    <tr className="text-center">
                      <td style={{ width: '10%' }}>Item</td>
                      <td></td>
                      <td>Description</td>
                      <td></td>
                      <td></td>
                      <td style={{ width: '10%' }}>Item Cost (BDT)</td>
                    </tr>
                  </tbody>
                  <tbody>
                    <tr>
                      <td>Others Charge</td>
                      <td></td>
                      <td>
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
                  </tbody>
                </table>
                <div className="d-flex justify-content-between me-4">
                  <div className="fs-13">
                    {!!errors &&
                      Object.keys(errors).map((key) => (
                        <span
                          key={key}
                          className="d-block text-danger text-capitalize">
                          * {errors[key].message}
                        </span>
                      ))}
                  </div>
                  <button className="btn btn-primary" type="submit">
                    {customInvoiceUpdateLoading ? 'Updating...' : 'Update'}
                  </button>
                </div>
              </form>
            </Modal.Body>
          )}
        </Modal>
      </>
    </>
  );
};

export default EditCustomInvoice;
