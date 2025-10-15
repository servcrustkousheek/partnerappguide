import {getUserPoolId, getClientId, getLoginType} from './env-var';
export const amplifyConfig = () => {
  const loginType = getLoginType();

  const USER_POOL_ID = getUserPoolId();
  const CLIENT_ID = getClientId();

  // console.log('Login type:', loginType);
  // console.log('USER_POOL_ID:', USER_POOL_ID);
  // console.log('CLIENT_ID:', CLIENT_ID);

  return {
    aws_project_region: 'ap-south-1',
    aws_cognito_region: 'ap-south-1',
    aws_user_pools_id: USER_POOL_ID,
    aws_user_pools_web_client_id: CLIENT_ID,

    oauth: {},

    aws_cognito_username_attributes:
      loginType === 'PASSWORD' ? ['EMAIL'] : ['PHONE_NUMBER'],
    aws_cognito_signup_attributes:
      loginType === 'PASSWORD' ? ['EMAIL'] : ['PHONE_NUMBER'],

    aws_cognito_mfa_configuration: 'OFF',
    aws_cognito_mfa_types: ['SMS'],
    aws_cognito_password_protection_settings: {
      passwordPolicyMinLength: 8,
      passwordPolicyCharacters: [],
    },
    aws_cognito_verification_mechanisms:
      loginType === 'PASSWORD' ? ['EMAIL'] : ['PHONE_NUMBER'],
  };
};
