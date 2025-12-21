import { yupResolver } from '@hookform/resolvers/yup';
import { useQuery } from '@tanstack/react-query';
import { Fragment, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import FormPermissionWrapper from '../../common/components/AuthorizationComponents/FormPermissionWrapper';
import ImageInputController from '../../common/components/FormComponents/ImageInputController';
import ReactSelectInputController from '../../common/components/FormComponents/ReactSelectInputController';
import SimpleFormActions from '../../common/components/FormComponents/SimpleFormActions';
import SimpleFormBuilder from '../../common/components/FormComponents/SimpleFormBuilder';
import TextAreaInputController from '../../common/components/FormComponents/TextAreaInputController';
import { AdminComponentCode } from '../../constants/PermissionComponentCode';
import { useConfigurationContext } from '../../context/ConfigurationProvider';
import CustomLoading from '../../flight/components/SharedLayouts/CustomLoading';
import PageTitle from '../../flight/components/SharedLayouts/PageTitle';
import { handleOnErrorValidationMessage } from '../../flight/helpers/validationMessageHandler';
import { validateEmail } from '../../utilities/validationUtils';
import useAdminPanelCreate from '../hooks/useAdminPanelCreate';

const Company = () => {
  const inputFormRef = useRef(null);

  const { ImageConfiguration = {} } = useConfigurationContext();

  const CompanyImageWidth = ImageConfiguration?.CompanyImageWidth;
  const CompanyImageWidthHeight = ImageConfiguration?.CompanyImageWidthHeight;

  //getting organizations
  const { data: { data: organizations = [] } = {} } = useQuery(
    [`/api/Organization/DropdownForOrganizations`],

    {
      cacheTime: 0,
      onError: (response) => {
        handleOnErrorValidationMessage(response);
      }
    }
  );

  const {
    data: { data: currentCompany } = {},
    refetch: refetchCurrentBanner,
    isLoading: currentBannerLoading
  } = useQuery(['/api/Company/GetCompanyUpdated'], {
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    onError: (error) => handleOnErrorValidationMessage(error)
  });

  useEffect(() => {
    if (currentCompany) {
      setFormValues(currentCompany);
    }
  }, [currentCompany]);

  //company create schema
  const company_schema = yup
    .object()
    .shape({
      name: yup
        .string()
        .trim()
        .required('Company name is required')
        .max(200, 'Company name should be less than 200 characters'),
      prefix: yup
        .string()
        .trim()
        .matches(/^[A-Z]+$/, 'Only uppercase letters are allowed')
        .required('Prefix is required')
        .length(2, 'Prefix should exact two charecters'),
      registrationNumber: yup
        .string()
        .trim()
        .required('Registration number is required')
        .test(
          'max-20-digit',
          'Registration number should maximum 20 digit',
          (value) => value?.toString()?.length <= 20
        ),
      email: validateEmail()
        .required('Email is required')
        .max(100, 'Email should be less than 100 characters'),
      phone: yup
        .string()
        .required('Phone number can not be empty')
        .max(20, 'Phone number should be less than 20 characters'),
      organizationId: yup
        .number()
        .typeError('Choose a organization')
        .required('Choose a organization'),
      mocatNumber: yup
        .string()
        .trim()
        .required('MoCAT number is required')
        .test(
          'max-15-digit',
          'MoCAT number should maximum 15 digit',
          (value) => value?.toString()?.length <= 15
        ),
      iataNumber: yup
        .string()
        .trim()
        .required('IATA number is required')
        .test(
          'max-15-digit',
          'IATA number should maximum 15 digit',
          (value) => value?.toString()?.length <= 15
        ),
      addressFirstLine: yup
        .string()
        .required('Address one is required')
        .max(200, 'Address one should be less than 200 characters'),
      addressSecondLine: yup
        .string()
        .required('Address two is required')
        .max(200, 'Address two should be less than 200 characters'),
      websiteAddress: yup.string().trim().notRequired(),
      logo: yup.lazy((value) => {
        if (typeof value === 'object') {
          return yup
            .mixed()
            .test('fileSize', 'Maximum file size 2MB', (value) => {
              return value?.size <= 2 * 1024 * 1024;
            })
            .required('Logo is required');
        } else {
          return yup.string().required('Logo is required');
        }
      })
    })
    .required();

  // company update mutation
  const { mutate: companyUpdateMutate, isLoading: compnayUpdateLoading } =
    useAdminPanelCreate({
      endpoint: '/api/Company/AddUpdate',
      isMultiPart: true,
      onSuccess: () => {
        refetchCurrentBanner();
      }
    });

  const formInputs = [
    {
      name: 'name',
      label: 'Company Name',
      required: true
    },
    {
      name: 'organizationId',
      label: 'Organization Name',
      required: true,
      controller: ReactSelectInputController,
      inputProps: {
        options: organizations
      }
    },
    {
      name: 'prefix',
      required: true
    },
    {
      name: 'registrationNumber',
      required: true
    },
    {
      name: 'mocatNumber',
      label: 'MoCAT Number',
      required: true,
      inputProps: {
        placeholder: 'Enter MoCAT number'
      }
    },
    {
      name: 'iataNumber',
      label: 'IATA Number',
      required: true,
      inputProps: {
        placeholder: 'Enter IATA number'
      }
    },
    {
      name: 'phone',
      required: true,
      inputProps: {
        type: 'tel'
      }
    },
    {
      name: 'email',
      required: true
    },
    {
      name: 'websiteAddress'
    },
    {
      name: 'addressFirstLine',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'addressSecondLine',
      required: true,
      controller: TextAreaInputController,
      inputProps: {
        rowNumber: 2
      }
    },
    {
      name: 'logo',
      required: true,
      controller: ImageInputController,
      inputProps: {
        recommendation: `(Recommended size: Width: ${CompanyImageWidth}px X Height: ${CompanyImageWidthHeight}px)`,
        width: CompanyImageWidth,
        height: CompanyImageWidthHeight,
        aspectRatio: CompanyImageWidth / CompanyImageWidthHeight
      }
    },
    {
      name: 'brandColorCode',
      required: true,
      inputProps: {
        type: 'color',
        defaultValue: '#000000'
      }
    }
  ];

  // company submit form
  const { control, handleSubmit, setValue, setFocus, reset } = useForm({
    mode: 'onChange',
    resolver: yupResolver(company_schema)
  });

  // on submit
  const onSubmit = (data) => {
    const payload = {
      ...data,
      logo: typeof data.logo === 'object' ? data.logo : null
    };

    companyUpdateMutate(payload);
  };

  // company update handler
  const setFormValues = (data) => {
    reset();

    formInputs.forEach(({ name }) => {
      setValue(name, data[name]);
    });

    setValue('logo', data?.logoUrl);

    setFocus('name');
    window.scrollTo({
      behavior: 'smooth',
      top: inputFormRef.current?.offsetTop
    });
  };

  return (
    <Fragment>
      <div ref={inputFormRef} />
      <PageTitle
        activeMenu="Company"
        motherMenu="Configuration"
        pageContent="Company"
      />

      <div className="row">
        <div className="col-lg-12">
          <FormPermissionWrapper
            addComponentCode={AdminComponentCode.Add}
            updateComponentCode={AdminComponentCode.Update}>
            <div className="card">
              <div className="card-header">
                <h4 className="card-title">Company</h4>
              </div>
              <div className="card-body">
                {currentBannerLoading ? (
                  <CustomLoading fullscreen={false} />
                ) : (
                  <div className="form-validation">
                    <form
                      id="company-form"
                      className="form-valide"
                      onSubmit={handleSubmit(onSubmit)}>
                      <SimpleFormBuilder
                        control={control}
                        formInputs={formInputs}
                      />
                      <SimpleFormActions
                        onFormReset={() => setFormValues(currentCompany)}
                        isLoading={compnayUpdateLoading}
                      />
                    </form>
                  </div>
                )}
              </div>
            </div>
          </FormPermissionWrapper>
        </div>
      </div>
    </Fragment>
  );
};

export default Company;
