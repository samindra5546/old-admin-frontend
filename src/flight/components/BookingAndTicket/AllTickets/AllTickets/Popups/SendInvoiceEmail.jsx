import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import { useRef, useState } from 'react';
import { Modal, Nav, Tab } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { exportPdfToBase64Async } from '../../../../../../utilities/exportPdfUtils';
import useFlightCreate from '../../../../../hooks/useFlightCreate';
import useFlightUpdate from '../../../../../hooks/useFlightUpdate';
import DynamicInvoiceByType from '../../../../Common/ReportTemplates/DynamicInvoiceByType';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import EmailConfigurations from './EmailConfigurations';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';

const SendInvoiceEmail = ({
  open = false,
  handleClose = console.log,
  bookingInvoiceId,
  ticketBookingId = null,
  invoiceTypeId = null
}) => {
  const [isMailSending, setIsMailSending] = useState(false);
  const printRef = useRef();

  // validation schema
  const validationSchema = yup
    .object()
    .shape({
      to: yup.array().min(1, 'Select at least one option'),
      cc: yup.array().notRequired(),
      subject: yup.string().trim().required('Subject is required'),
      body: yup.string().trim().required('Message is required')
    })
    .required();

  const { control, handleSubmit, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(validationSchema)
  });

  const {
    data: { data: emailConfigs = {} } = {},
    isLoading: emailConfigsLoading,
    error: emailError = {}
  } = useQuery(
    [`/api/AllTicket/GetEmailReceiverInfoForInvoice/${bookingInvoiceId}`],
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
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { mutate: emailEticketMutation } = useFlightCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {
      handleClose();
    },
    onSettled: () => setIsMailSending(false)
  });

  const { mutate: emailEticketMutationForReissue } = useFlightUpdate({
    endpoint: '/api/Email/SendEmailForReissue',
    isMultiPart: true,
    onSuccess: () => {
      handleClose();
    },
    onSettled: () => setIsMailSending(false)
  });

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data['base64Data'] = await exportPdfToBase64Async(printRef);
    data['to'] = data?.to?.map((e) => e?.value);
    data['cc'] = data?.cc?.map((e) => e?.value);
    data['base64FileName'] = `Invoice ID ${bookingInvoiceId}`;

    if (invoiceTypeId === 2) {
      data['invoiceId'] = bookingInvoiceId;
      emailEticketMutationForReissue(
        toFormData(data, {
          separator: 'bracket'
        })
      );
      return;
    }

    emailEticketMutation(
      toFormData(data, {
        separator: 'bracket'
      })
    );
  };

  return (
    <Modal
      show={open}
      onHide={handleClose}
      aria-labelledby="download-eticker-preview-modal"
      centered
      backdrop="static"
      size="xl">
      <Modal.Header closeButton></Modal.Header>
      <Modal.Body className="m-0 p-0 custom-tab-1 modal-ticket-container-body">
        <Tab.Container defaultActiveKey={''}>
          <Nav as="ul" className="nav-tabs">
            <Nav.Item as="li">
              <Nav.Link eventKey={''}>
                <i className="material-icons">mail</i>Email Configuration
              </Nav.Link>
            </Nav.Item>
            <Nav.Item as="li">
              <Nav.Link eventKey={'ticket'}>
                <i className="material-icons">confirmation_number</i>Invoice
                Preview
              </Nav.Link>
            </Nav.Item>
          </Nav>

          {emailConfigsLoading ? (
            <CustomLoading />
          ) : (
            <Tab.Content className="pt-4">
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
                <DynamicInvoiceByType
                  ref={printRef}
                  bookingInvoiceId={bookingInvoiceId}
                  invoiceTypeId={invoiceTypeId}
                  ticketBookingId={ticketBookingId}
                />
              </Tab.Pane>
            </Tab.Content>
          )}
        </Tab.Container>
      </Modal.Body>
    </Modal>
  );
};

export default SendInvoiceEmail;
