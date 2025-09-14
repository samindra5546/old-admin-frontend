import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import * as yup from 'yup';
import { useUserContext } from '../../../context/UserProvider';
import CustomLoading from '../../../flight/components/SharedLayouts/CustomLoading';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import { handleNumberInput } from '../../../flight/helpers/utilities';
import { removeFirebaseServiceWorker } from '../../../utilities/firebaseFcm';
import {
  clearLocalStorage,
  getAccessToken,
  getRefreshToken
} from '../../../utilities/localStorage';
import encryptedSecurityAPI from '../../helpers/encryptedSecurityAPI';

const TwoFactorAuthentication = () => {
  const { userData } = useUserContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [isNewSetup, setIsNewSetup] = useState(false);

  // schema
  const twoFactorSchema = yup
    .object()
    .shape({
      otp: yup
        .string()
        .trim()
        .required('Please enter your verification code.')
        .min(6, 'Verification code exact 6 characters')
        .max(6, 'Verification code exact 6 characters')
    })
    .required();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(twoFactorSchema)
  });

  const { mutate: logoutMutation } = useMutation(
    ({ refreshToken, accessToken }) =>
      encryptedSecurityAPI.post(
        `/api/Login/UserLogout`,
        { refreshToken },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      )
  );

  const logoutHandler = () => {
    logoutMutation({
      refreshToken: getRefreshToken(),
      accessToken: getAccessToken()
    });

    clearLocalStorage();
    removeFirebaseServiceWorker();
    queryClient.resetQueries();
    navigate('/login', { state: null });
  };

  const {
    isLoading: qrCodeLoading,
    data: { data: { data: { base64QrCode = '', secret = '' } = {} } = {} } = {}
  } = useQuery(
    ['GetAuthenticatorQrCode'],
    () => encryptedSecurityAPI(`/api/Login/GetAuthenticatorQrCode`),
    {
      enabled: !!isNewSetup
    }
  );
  const { mutate, isLoading } = useMutation(
    (payload) =>
      mutationToaster(
        encryptedSecurityAPI.put('/api/Login/UpdateUserAuthenticator', payload)
      ),
    {
      onSuccess: () => {
        logoutHandler();
      }
    }
  );

  const handleFormSubmit = (data) => {
    mutate({
      ...data,
      secret
    });
  };

  return (
    <div>
      <div className="card">
        <div className="card-body">
          <div className="form-validation">
            <form
              className="form-valide"
              onSubmit={handleSubmit(handleFormSubmit)}>
              <div className="row">
                <div className="col-xl-6">
                  <div className="form-group row">
                    <label
                      className="col-lg-4 col-form-label mt-1"
                      htmlFor="val-status">
                      Status
                    </label>
                    <div className="col-lg-6">
                      <p className="form-control border-0  fw-bold">
                        {userData?.isPasswordUpdatedByUser ? (
                          <span className="text-danger">Disabled</span>
                        ) : (
                          <span className="text-success">Enabled</span>
                        )}
                      </p>
                    </div>
                  </div>
                  {isNewSetup ? (
                    <div>
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-qrCode">
                          QR Code
                        </label>
                        <div className="col-lg-6">
                          <div className="d-flex align-items-center gap-2 position-relative">
                            {qrCodeLoading ? (
                              <CustomLoading fullscreen={false} />
                            ) : (
                              <img
                                src={base64QrCode}
                                alt="QR Code"
                                className="p-0 m-0"
                                width={150}
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Virification Code  */}
                      <div className="form-group mb-3 row">
                        <label
                          className="col-lg-4 col-form-label"
                          htmlFor="val-otp">
                          OTP <span className="text-danger">&nbsp;*</span>
                        </label>
                        <div className="col-lg-6">
                          <div className="d-flex align-items-center gap-2 position-relative">
                            <input
                              type="text"
                              onKeyDown={handleNumberInput}
                              className="form-control"
                              id="val-otp"
                              name="val-otp"
                              placeholder="Enter OTP"
                              {...register('otp')}
                            />
                          </div>
                          {errors && (
                            <p className="text-danger m-0">
                              {errors.otp?.message}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* form submit actions */}
                      <div className="form-group mb-3 row gap-2">
                        <div className="col-lg-8 ms-auto d-flex gap-1">
                          <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isLoading}>
                            {isLoading
                              ? 'Please wait'
                              : 'Register with two-factor app'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              reset();
                              setIsNewSetup(false);
                            }}
                            className="btn btn-danger">
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="form-group mb-3 row gap-2">
                      <div className="col-lg-8 ms-auto d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-primary ms-2"
                          onClick={() => setIsNewSetup(true)}>
                          Setup New Authenticator
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TwoFactorAuthentication;
