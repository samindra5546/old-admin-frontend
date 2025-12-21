import { yupResolver } from '@hookform/resolvers/yup';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import logo from '../../../images/logo/logo.svg';

import { Navigate } from 'react-router-dom';
import { useUserContext } from '../../../context/UserProvider';
import PasswordHideShow from '../../../flight/components/Common/PasswordHideShow';
import mutationToaster from '../../../flight/helpers/mutationToaster';
import encryptedSecurityAPI from '../../../security/helpers/encryptedSecurityAPI';
import { clearLocalStorage } from '../../../utilities/localStorage';

// change password form schema
const defaultPasswordChangeSchema = yup
  .object({
    newPassword: yup
      .string()
      .required('Please enter your password.')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*[\]{}()?"\\,><':;|_~`=+-])[a-zA-Z\d!@#$%^&*[\]{}()?"\\,><':;|_~`=+-]{8,99}$/,
        'Must contain at least 8 Characters, 1 Uppercase, 1 Lowercase, 1 Special Character, and 1 Number'
      ),
    confirmPassword: yup
      .string()
      .required('Please re-type your password.')
      .oneOf([yup.ref('newPassword')], 'Your passwords do not match.')
  })
  .required();

const ChangeDefaultPassword = () => {
  const [passwordView, setPasswordView] = useState(false);
  const [passwordView1, setPasswordView1] = useState(false);

  const { userFound, requireUserPasswordUpdate } = useUserContext();
  //react query client
  const queryClient = useQueryClient();

  //react hook form
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm({
    mode: 'all',
    resolver: yupResolver(defaultPasswordChangeSchema)
  });

  const watchedValue = watch('newPassword');
  const watchedValue1 = watch('confirmPassword');
  //react hook form handler
  const onSubmit = (data) => {
    mutate(data);
  };

  //Default password change mutation
  const { mutate, isLoading } = useMutation(
    (payload) =>
      mutationToaster(
        encryptedSecurityAPI.put('/api/Login/UpdateUserPassword', {
          password: payload.newPassword
        })
      ),
    {
      onSuccess: () => {
        queryClient.resetQueries();
      }
    }
  );

  if (!userFound) {
    return <Navigate to={'/login'} replace={true} />;
  }

  if (userFound && !requireUserPasswordUpdate) {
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
                <form
                  className=" dz-form pb-3"
                  onSubmit={handleSubmit(onSubmit)}>
                  <h3 className="form-title mb-3">
                    Change your default password
                  </h3>
                  <p>Enter your new password below</p>

                  {/* New Password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label d-none"
                      htmlFor="val-newPassword">
                      New Password <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!passwordView ? 'password' : 'text'}
                          id="val-newPassword"
                          name="val-newPassword"
                          className="form-control"
                          placeholder="New Password"
                          {...register('newPassword')}
                        />

                        <PasswordHideShow
                          value={watchedValue}
                          state={passwordView}
                          setState={setPasswordView}
                        />
                        {/* <PasswordHideShow
                            value={watchedValue1}
                            state={passwordView}
                            setState={setPasswordView}
                          /> */}
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.newPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Confirm Password  */}
                  <div className="form-group mb-3 row">
                    <label
                      className="col-lg-12 col-form-label d-none"
                      htmlFor="val-confirmPassword">
                      Confirm Password{' '}
                      <span className="text-danger">&nbsp;*</span>
                    </label>
                    <div className="col-lg-12">
                      <div className="d-flex align-items-center gap-2 position-relative">
                        <input
                          type={!passwordView1 ? 'password' : 'text'}
                          className="form-control"
                          id="val-confirmPassword"
                          name="val-confirmPassword"
                          placeholder="Confirm Password"
                          {...register('confirmPassword')}
                        />

                        <PasswordHideShow
                          value={watchedValue1}
                          state={passwordView1}
                          setState={setPasswordView1}
                        />
                      </div>
                      {errors && (
                        <p className="text-danger m-0">
                          {errors.confirmPassword?.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* action button  */}
                  <div className="form-group text-left mb-5 d-flex gap-3">
                    <button
                      type="submit"
                      className="btn btn-primary dz-xs-flex m-r5"
                      disabled={isLoading}>
                      {isLoading ? 'Changing...' : 'Change Password'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary dz-xs-flex m-r5"
                      onClick={() => {
                        queryClient.resetQueries();
                        clearLocalStorage();
                        window.location.href = '/login';
                      }}>
                      Login with Another Account
                    </button>
                  </div>
                </form>
              </div>
            </div>
            <div className="col-lg-12 text-center copyright-notice">
              <span>
                © Copyright by&nbsp;{' '}
                <strong className="text-primary">
                  {' '}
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

export default ChangeDefaultPassword;
