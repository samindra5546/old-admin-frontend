import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import { Modal, Nav, Tab } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import { handleOnErrorValidationMessage } from '../../../../../helpers/validationMessageHandler';
import useFlightCreate from '../../../../../hooks/useFlightCreate';
import CustomLoading from '../../../../SharedLayouts/CustomLoading';
import TicketPreviewBase64PDF from '../../../Shared/InvoiceTemplates/TicketPreviewBase64PDF';
import EmailConfigurations from './EmailConfigurations';

const getApiEndpointByType = (type, bookingInvoiceId, bookingId) => {
  switch (type) {
    case 1:
      return `/api/CustomerReport/GetBookingIssueInfo?BookingId=${bookingId}`;

    case 2:
      return `/api/CustomerReport/GetBookingReIssueInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;

    case 3:
      return `/api/CustomerReport/GetBookingRefundInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;

    case 4:
      return `/api/AllTicket/GetCustomInvoiceInfoForReport/${bookingInvoiceId}`;

    case 5:
      return `/api/CustomerReport/GetBookingPaymentReversalInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;
      
    // case 6:
    //   return `/api/CustomerReport/GetBookingPaymentReversalInfo?InvoiceId=${bookingInvoiceId}`;

    case 7:
      return `api/CustomerReport/GetBookingAddonsRefundInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;

    // case 8:
    //   return `/api/CustomerReport/GetBookingPaymentReversalInfo?InvoiceId=${bookingInvoiceId}`;

    case 9:
      return `api/CustomerReport/GetBookingAncillaryRefundInfo?BookingId=${bookingId}&InvoiceId=${bookingInvoiceId}`;

    default:
      return '';
  }
};

const BookingIssueETicketReport = ({
  open,
  handleClose,
  previewType,
  bookingId,
  invoiceId,
  invoiceTypeId
}) => {
  const {
    data: { data: invoiceData = {} } = {},
    isLoading: invoiceDataLoading
  } = useQuery([getApiEndpointByType(invoiceTypeId, invoiceId, bookingId)], {
    onError: (error) => handleOnErrorValidationMessage(error)
  });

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
    error: emailError = {},
    isLoading: emailConfigsLoading
  } = useQuery(
    [
      invoiceId
        ? `/api/AllTicket/GetEmailReceiverInfoForInvoice/${invoiceId}`
        : `/api/AllTicket/GetEmailReceiverInfoForTicket/${bookingId}`
    ],
    {
      onSuccess: ({ data: emailConfigs = {} }) => {
        if (emailConfigs?.subject) {
          reset({
            to: emailConfigs?.to?.map((mail) => ({
              value: mail,
              label: mail
            })),
            cc: emailConfigs?.cc?.map((mail) => ({
              value: mail,
              label: mail
            })),
            subject: emailConfigs?.subject,
            body: emailConfigs?.htmlBody
          });
        }
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { mutate: emailEticketMutation, isLoading: isMailSending } =
    useFlightCreate({
      endpoint: '/api/Email/SendEmail',
      isMultiPart: true,
      onSuccess: () => {
        handleClose();
      }
    });

  // const {
  //   mutate: emailEticketMutationForReissue,
  //   isLoading: isMailSendingReissueLoading
  // } = useFlightUpdate({
  //   endpoint: '/api/Email/SendEmailForReissue',
  //   isMultiPart: true,
  //   onSuccess: () => {
  //     handleClose();
  //   }
  // });

  const handleEmailSend = (data) => {
    const payload = {};
    payload['subject'] = data?.subject;
    payload['body'] = data?.body;
    payload['to'] = data?.to?.map((e) => e?.value);
    payload['cc'] = data?.cc?.map((e) => e?.value);
    payload['attachmentFile'] = data?.attachmentFile;

    payload['base64Data'] = invoiceData.reportFileBase64;
    payload['base64FileName'] = invoiceData.reportFileName;

    // if (invoiceTypeId === 2) {
    //   payload['invoiceId'] = invoiceId;
    //   emailEticketMutationForReissue(
    //     toFormData(payload, {
    //       separator: 'bracket'
    //     })
    //   );
    //   return;
    // }

    emailEticketMutation(
      toFormData(payload, {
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
        <Tab.Container defaultActiveKey={previewType}>
          <Nav as="ul" className="nav-tabs">
            {
              <Nav.Item as="li">
                <Nav.Link eventKey={'invoice'}>
                  <i className="material-icons">confirmation_number</i>
                  Invoice Preview
                </Nav.Link>
              </Nav.Item>
            }
            <Nav.Item as="li">
              <Nav.Link eventKey={'mail'}>
                <i className="material-icons">mail</i>Send Email
              </Nav.Link>
            </Nav.Item>
          </Nav>
          <Tab.Content>
            <Tab.Pane eventKey={'invoice'}>
              {invoiceDataLoading ? (
                <CustomLoading />
              ) : (
                <TicketPreviewBase64PDF
                  reportFileBase64={invoiceData?.reportFileBase64}
                />
              )}
            </Tab.Pane>
            <Tab.Pane eventKey={'mail'}>
              {invoiceDataLoading || emailConfigsLoading ? (
                <CustomLoading />
              ) : (
                <div>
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
                </div>
              )}
            </Tab.Pane>
          </Tab.Content>
        </Tab.Container>
      </Modal.Body>
    </Modal>
  );
};

export default BookingIssueETicketReport;
