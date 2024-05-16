import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import React, { useRef, useState } from 'react';
import { Modal, Nav, Tab } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import EmailConfigurations from '../../../../../flight/components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations';
import CustomLoading from '../../../../../flight/components/SharedLayouts/CustomLoading';
import useGreetingsCreate from '../../../../hooks/useGreetingsCreate';
import GreetingsBookingInvoicePreview from './../../Bookings/GreetingsBookingInvoicePreview';
import { useParams } from 'react-router-dom';
import { exportPdfToBase64Async } from '../../../../../utilities/exportPdfUtils';

const SendPaymentClaimEmail = ({
  open = false,
  handleClose = console.log,
  paymentHistory
}) => {
  const [isMailSending, setIsMailSending] = useState(false);
  const { bookingId } = useParams();
  const printRef = useRef();

  // validation schema
  const validationSchema = yup
    .object({
      to: yup.array().min(1, 'Select at least one option'),
      cc: yup.array().notRequired(),
      subject: yup.string().trim().required('Subject is required'),
      body: yup.string().trim().required('Message is required')
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    mode: 'all',
    resolver: yupResolver(validationSchema)
  });

  const {
    data: { data: emailConfigs = {} } = {},
    error: emailError = {},
    isLoading: emailConfigsLoading
  } = useQuery(
    [
      `/api/Email/GetEmailInfoForPayment?claimId=${paymentHistory?.claimId}&isClaim=${paymentHistory?.isClaim}`
    ],
    {
      onSuccess: ({ data: emailConfigs = {} }) => {
        if (emailConfigs?.subject) {
          reset({
            to: emailConfigs?.to?.map((mail) => ({ value: mail, label: mail })),
            cc: emailConfigs?.cc?.map((mail) => ({ value: mail, label: mail })),
            subject: emailConfigs?.subject,
            body: emailConfigs?.htmlBody
          });
        }
      }
    }
  );

  const {
    data: { data: invoiceData = {} } = {},
    error: invoiceDataError = {},
    isLoading: invoiceDataLoading
  } = useQuery([
    `api/CustomerReport/InvoiceReportByBookingId?BookingId=${bookingId}`
  ]);

  const { mutateAsync: emailEticketMutationAsync } = useGreetingsCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {}
  });

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data['to'] = data?.to?.map((e) => e?.value);
    data['cc'] = data?.cc?.map((e) => e?.value);
    data['base64Data'] = await exportPdfToBase64Async(printRef);
    data['base64FileName'] = 'Greetings Invoice';
    try {
      await emailEticketMutationAsync(
        toFormData(data, {
          separator: 'bracket'
        })
      ).then(() => {
        handleClose();
      });
    } catch (error) {
      console.log('Error sending mail');
    }

    setIsMailSending(false);
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      backdrop="static"
      aria-labelledby="download-eticker-preview-modal"
      centered
      size="xl">
      <Modal.Header closeButton>
        <h4 className="m-0 p-0">Payment claim email</h4>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 custom-tab-1 modal-ticket-container-body">
        {emailConfigsLoading ? (
          <CustomLoading />
        ) : (
          <Tab.Container defaultActiveKey={''}>
            <Nav as="ul" className="nav-tabs">
              <Nav.Item as="li">
                <Nav.Link eventKey={''}>
                  <i className="material-icons">mail</i>
                  Email Configuration
                </Nav.Link>
              </Nav.Item>
              <Nav.Item as="li">
                <Nav.Link eventKey={'ticket'}>
                  <i className="material-icons">confirmation_number</i>
                  Invoice Preview
                </Nav.Link>
              </Nav.Item>
            </Nav>
            <Tab.Content>
              <Tab.Pane eventKey={''}>
                {emailConfigs?.subject ? (
                  <form
                    className="form-valide"
                    onSubmit={handleSubmit(handleEmailSend)}>
                    <EmailConfigurations
                      reset={reset}
                      control={control}
                      isLoading={isMailSending}
                    />
                  </form>
                ) : (
                  <div className="text-center mt-5">
                    <h4>
                      <i className="fa fa-exclamation-triangle text-warning me-2 fs-3" />
                      {emailError?.response?.data?.message ??
                        'Email template not found, Please set the template.'}
                    </h4>
                  </div>
                )}
              </Tab.Pane>
              <Tab.Pane eventKey={'ticket'}>
                <div className="d-flex justify-content-center modal-eticket-container">
                  <GreetingsBookingInvoicePreview
                    ref={printRef}
                    invoiceData={invoiceData}
                  />
                </div>
              </Tab.Pane>
            </Tab.Content>
          </Tab.Container>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default SendPaymentClaimEmail;
