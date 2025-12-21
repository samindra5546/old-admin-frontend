import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import logo from '../../../images/logo/logo.svg';

import { Navigate } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import { handleNumberInput } from '../../../flight/helpers/utilities';
import encryptedSecurityAPI from '../../../security/helpers/encryptedSecurityAPI';
import { clearLocalStorage } from '../../../utilities/localStorage';

// change password form schema
const otpSchema = yup
  .object({
    otp: yup
      .string()
      .trim()
      .required('Please enter the verification code.')
      .min(6, 'Verification code must be exaxt 6 characters')
      .max(6, 'Verification code must be exact 6 characters')
  })
  .required();

const SetupAuthenticator = () => {
  const { userFound, requireAuthenticatorSetup } = useUserContext();
  //react query client
  const queryClient = useQueryClient();

  //react hook form
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(otpSchema)
  });

  const {
    isLoading: qrCodeLoading,
    data: { data: { data: qrCodeData = {} } = {} } = {}
  } = useQuery(['GetAuthenticatorQrCode'], () =>
    encryptedSecurityAPI(`/api/Login/GetAuthenticatorQrCode`)
  );

  const { mutate, isLoading } = useMutation(
    (payload) =>
      mutationToaster(
        encryptedSecurityAPI.put('/api/Login/UpdateUserAuthenticator', payload)
      ),
    {
      onSuccess: () => {
        queryClient.resetQueries();
      }
    }
  );

  //react hook form handler
  const onSubmit = (data) => {
    mutate({ otp: data.otp, secret: qrCodeData?.secret });
  };

  if (!userFound) {
    return <Navigate to={'/login'} replace={true} />;
  }

  if (userFound && !requireAuthenticatorSetup) {
    return <Navigate to={'/'} replace={true} />;
  }

  return (
    <div className="page-wraper">
      <div className="browse-job login-style3">
        <div className="row gx-0">
          <div className="col-xl-4 col-lg-5 col-md-6 col-sm-12 login-panel">
            <div className="login-form style-2">
              <div className="card-body">
                <div className="logo-header">
                  <img
                    src={logo}
                    alt="brand-logo"
                    className="width-230 mCS_img_loaded"
                  />
                </div>
                {qrCodeLoading ? (
                  <CustomLoading fullscreen={false} />
                ) : (
                  <form className="" onSubmit={handleSubmit(onSubmit)}>
                    <h3 className="form-title mb-3">Add Authenticator App</h3>
                    <p>Scan this QR with your Authenticator App</p>

                    <div className="d-flex justify-content-center">
                      {qrCodeData?.base64QrCode ? (
                        <img
                          src={qrCodeData?.base64QrCode}
                          alt="QR Code"
                          className="p-0 -m-0 border rounded border-primary"
                          width={250}
                        />
                      ) : (
                        <div
                          className="alert alert-warning text-center py-2"
                          role="alert">
                          QR Code generate failed!
                        </div>
                      )}{' '}
                    </div>

                    <div className="my-4">
                      <div className="d-flex mt-3 gap-2">
                        <input
                          type="text"
                          className="form-control"
                          onKeyDown={() => handleNumberInput()}
                          id="val-otp"
                          name="val-otp"
                          placeholder="Enter OTP"
                          {...register('otp')}
                        />
                        <button
                          type="submit"
                          className="btn btn-primary"
                          style={{ width: '200px' }}
                          disabled={isLoading || !qrCodeData?.secret}>
                          {isLoading ? 'Verifying......' : 'Verify OTP'}
                        </button>
                      </div>
                      {errors && (
                        <p className="text-danger m-0">{errors.otp?.message}</p>
                      )}
                    </div>
                  </form>
                )}
                <button
                  type="button"
                  className="btn btn-secondary dz-xs-flex mb-5 w-100"
                  onClick={() => {
                    queryClient.resetQueries();
                    clearLocalStorage();
                    window.location.href = '/login';
                  }}>
                  Login with Another Account
                </button>
              </div>
            </div>
            <div className="col-lg-12 text-center copyright-notice">
              <span>
                © Copyright by&nbsp;{' '}
                <strong className="text-primary">
                  {' '}
                  Firsttrip {new Date().getFullYear()} .
                </strong>{' '}
                . All rights reserved.
              </span>
            </div>
          </div>

          <div className="col-xl-8 col-lg-7 col-md-6 col-sm-12 bg-img-fix overflow-hidden login-background" />
        </div>
      </div>
    </div>
  );
};

export default SetupAuthenticator;
