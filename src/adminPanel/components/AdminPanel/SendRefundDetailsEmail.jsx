import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { toFormData } from 'multipart-object';
import { useState } from 'react';
import { Modal } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import EmailConfigurations from '../../../flight/components/BookingAndTicket/AllTickets/AllTickets/Popups/EmailConfigurations';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import { handleOnErrorValidationMessage } from '../../../flight/helpers/validationMessageHandler';
import useAdminPanelCreate from '../../hooks/useAdminPanelCreate';

const SendRefundDetailsEmail = ({
  open = false,
  handleClose = console.log,
  refundDetails = {}
}) => {
  const [isMailSending, setIsMailSending] = useState(false);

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
      `/api/Email/GetEmailInfoManualRefundDetails?ServiceId=${refundDetails?.serviceid}&BookingOrRequestID=${refundDetails?.requestcode}`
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
      },
      onError: (error) => handleOnErrorValidationMessage(error)
    }
  );

  const { mutateAsync: emailEticketMutationAsync } = useAdminPanelCreate({
    endpoint: '/api/Email/SendEmail',
    isMultiPart: true,
    onSuccess: () => {}
  });

  const handleEmailSend = async (data) => {
    setIsMailSending(true);
    data['to'] = data?.to?.map((e) => e?.value);
    data['cc'] = data?.cc?.map((e) => e?.value);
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

  const getModalBodyContent = () => {
    if (emailConfigsLoading) {
      return <CustomLoading />;
    }

    if (emailConfigs?.subject) {
      return (
        <form className="form-valide" onSubmit={handleSubmit(handleEmailSend)}>
          <EmailConfigurations
            reset={reset}
            control={control}
            isLoading={isMailSending}
          />
        </form>
      );
    }

    return (
      <div className="text-center mt-5">
        <h4>
          <i className="fa fa-exclamation-triangle text-warning me-2 fs-3" />
          {emailError?.response?.data?.message ??
            'Email template not found, Please set the template.'}
        </h4>
      </div>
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
      <Modal.Header closeButton>
        <h4 className="m-0 p-0">Refund Details email</h4>
      </Modal.Header>
      <Modal.Body className="m-0 p-0 custom-tab-1 modal-ticket-container-body">
        {getModalBodyContent()}
      </Modal.Body>
    </Modal>
  );
};

export default SendRefundDetailsEmail;
