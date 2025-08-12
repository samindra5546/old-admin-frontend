import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation } from 'react-router-dom';
import * as yup from 'yup';
import { useUserContext } from '../../../context/UserProvider';
import PasswordHideShow from '../../../flight/components/Common/PasswordHideShow';
import { notifyError } from '../../../flight/components/SharedLayouts/Toaster';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import { handleNumberInput } from '../../../flight/helpers/utilities';
import logo from '../../../images/logo/logo-new.svg';
import encryptedSecurityAPI from '../../../security/helpers/encryptedSecurityAPI';
import {
  clearLocalStorage,
  setAccessToken,
  setRefreshToken
} from '../../../utilities/localStorage';
import { validateEmail } from '../../../utilities/validationUtils';

//login schema
const login_schema = yup
  .object({
    email: validateEmail().required('Email is required'),
    password: yup.string().trim().required('Password is required')
  })
  .required();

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

const Login = () => {
  const { userFound } = useUserContext();
  const [passwordView, setPasswordView] = useState(false);
  const { state } = useLocation();
  const [otpSecret, setOtpSecret] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(login_schema)
  });

  const {
    register: otpRegister,
    handleSubmit: otpSubmit,
    formState: { errors: otpErrors },
    reset: otpFormReset
  } = useForm({
    mode: 'all',
    resolver: yupResolver(otpSchema)
  });

  const watchedValue = watch('password');

  const { mutate: loginMutation, isLoading: loginLoading } = useMutation(
    (payload) =>
      mutationToaster(
        encryptedSecurityAPI.post(`/api/Login/UserLogin`, payload)
      ),
    {
      onSuccess: (response) => {
        if (response?.data?.data?.userOtpSecret) {
          setOtpSecret(response?.data?.data?.userOtpSecret);
        } else if (response?.data?.data?.jwtToken) {
          setAccessToken(response?.data?.data?.jwtToken);
          setRefreshToken(response?.data?.data?.refreshToken);
          localStorage.removeItem('tableData');

          if (state?.authSuccessRedirect) {
            window.location.assign(state?.authSuccessRedirect);
          } else {
            window.location.reload();
          }
        } else {
          notifyError('Login failed!');
        }
      },
      onError: () => {
        clearLocalStorage();
      }
    }
  );

  const { mutate: otpLoginMutation, isLoading: otpLoginLoading } = useMutation(
    (payload) =>
      mutationToaster(
        encryptedSecurityAPI.post(`/api/Login/UserLoginWithOtp`, {
          ...payload,
          userOtpSecret: otpSecret
        })
      ),
    {
      onSuccess: (response) => {
        if (response?.data?.data?.jwtToken) {
          setAccessToken(response?.data?.data?.jwtToken);
          setRefreshToken(response?.data?.data?.refreshToken);
          localStorage.removeItem('tableData');

          if (state?.authSuccessRedirect) {
            window.location.assign(state?.authSuccessRedirect);
          } else {
            window.location.reload();
          }
        } else {
          notifyError('Login failed!');
        }
      },
      onError: () => {
        clearLocalStorage();
      }
    }
  );

  if (userFound) {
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
                {!otpSecret ? (
                  <form
                    className=" dz-form pb-3"
                    onSubmit={handleSubmit(loginMutation)}>
                    <h3 className="form-title m-t0">Login Information</h3>
                    <p>Enter your e-mail address and password.</p>
                    <div className="form-group mb-3">
                      <input
                        type="email"
                        className="form-control"
                        placeholder="Email"
                        {...register('email')}
                      />
                      <p className="text-danger">{errors.email?.message}</p>
                    </div>
                    <div className="form-group mb-3">
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!passwordView ? 'password' : 'text'}
                          className="form-control"
                          placeholder="Password"
                          {...register('password')}
                        />

                        <PasswordHideShow
                          value={watchedValue}
                          state={passwordView}
                          setState={setPasswordView}
                        />
                      </div>
                      <p className="text-danger">{errors.password?.message}</p>
                    </div>
                    <div className="form-group text-left mb-5">
                      <button
                        type="submit"
                        className="btn btn-primary dz-xs-flex m-r5"
                        disabled={loginLoading}>
                        {loginLoading ? 'Logging...' : 'Login'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={otpSubmit(otpLoginMutation)}>
                    <h3 className="form-title m-t0">OTP Information</h3>
                    <p>Enter your OTP from your authenticator app.</p>
                    <div className="my-4">
                      <div className="d-flex mt-3 gap-2">
                        <input
                          type="text"
                          className="form-control"
                          id="val-otp"
                          name="val-otp"
                          placeholder="Enter OTP"
                          {...otpRegister('otp')}
                          onKeyDown={(e) => handleNumberInput(e)}
                        />
                        <button
                          type="submit"
                          className="btn btn-primary"
                          style={{ width: '200px' }}
                          disabled={otpLoginLoading}>
                          {otpLoginLoading ? 'Verifying......' : 'Verify OTP'}
                        </button>
                      </div>
                      {otpErrors && (
                        <p className="text-danger m-0">
                          {otpErrors.otp?.message}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary dz-xs-flex mb-5 w-100"
                      onClick={() => {
                        setOtpSecret(null);
                        otpFormReset();
                      }}>
                      Login with Another Account
                    </button>
                  </form>
                )}
              </div>
            </div>
            <div className="col-lg-12 text-center copyright-notice">
              <span>
                © Copyright by{' '}
                <strong className="text-primary">
                  Firsttrip {new Date().getFullYear()} .
                </strong>{' '}
                All rights reserved.
              </span>
            </div>
          </div>

          <div className="col-xl-8 col-lg-7 col-md-6 col-sm-12 bg-img-fix overflow-hidden login-background" />
        </div>
      </div>
    </div>
  );
};

export default Login;
