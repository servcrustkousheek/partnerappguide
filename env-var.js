// env-vars.js
import {Amplify} from 'aws-amplify';
import {amplifyConfig} from './amplifyconfiguration';
const ENV = {
  PRESTAGING: {
    PASSWORD: {
      USER_POOL_ID: 'ap-south-1_83Uv3JSaZ',
      CLIENT_ID: '7cf5to5s6hvfo6hkh01lr2g8s6',
    },
    PASSWORDLESS: {
      USER_POOL_ID: 'ap-south-1_RCqiFeaL7',
      CLIENT_ID: '66cttosbi01lklr7r0cddi9ff6',
    },
    URI: 'https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/oms',
    ONBOARDING_AUTH_URL:
      'https://dot7zrbnpa.execute-api.ap-south-1.amazonaws.com/prestaging/onboarding',
    OMS_NOAUTH_URL:
      'https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/omsNoAuth',
    REWARD_URL:
      'https://709vsffbmd.execute-api.ap-south-1.amazonaws.com/prestaging/rewards',
    LOGISTIC_URL:
      'https://p4xigyjq8c.execute-api.ap-south-1.amazonaws.com/prestaging/wabusinesslogic',
  },

  STAGING: {
    PASSWORD: {
      USER_POOL_ID: 'ap-south-1_xdzx1UnxD',
      CLIENT_ID: '4a09diho3mnsnl4kijporeve5u',
    },
    PASSWORDLESS: {
      USER_POOL_ID: 'ap-south-1_eocvAi1JF',
      CLIENT_ID: '523o9om25m0r31n5c20q9rp5q0',
    },
    URI: 'https://1uxgot3dne.execute-api.ap-south-1.amazonaws.com/staging/oms',
    ONBOARDING_AUTH_URL:
      'https://uahq9snbx9.execute-api.ap-south-1.amazonaws.com/staging/onboarding',
    OMS_NOAUTH_URL:
      'https://1uxgot3dne.execute-api.ap-south-1.amazonaws.com/staging/omsNoAuth',
    REWARD_URL:
      'https://5se61s66wl.execute-api.ap-south-1.amazonaws.com/staging/rewards',
    LOGISTIC_URL:
      'https://06n478fdr1.execute-api.ap-south-1.amazonaws.com/staging/wabusinesslogic',
  },
  PREPROD: {
    PASSWORD: {
      USER_POOL_ID: 'ap-south-1_ssvO6Wd0B',
      CLIENT_ID: '6q6t6d5615us56h34krvddunl0',
    },
    PASSWORDLESS: {
      USER_POOL_ID: 'ap-south-1_smAcSerQZ',
      CLIENT_ID: '60qoqu9hmemrp7rv3iqr6jum2k',
    },
    USER_POOL_ID: 'ap-south-1_ssvO6Wd0B',
    CLIENT_ID: '6q6t6d5615us56h34krvddunl0',
    URI: 'https://pnyye12wsg.execute-api.ap-south-1.amazonaws.com/preprod/oms',
    ONBOARDING_AUTH_URL:
      'https://21m3itjn9b.execute-api.ap-south-1.amazonaws.com/preprod/onboarding',
    OMS_NOAUTH_URL:
      'https://pnyye12wsg.execute-api.ap-south-1.amazonaws.com/preprod/omsNoAuth',
    REWARD_URL:
      'https://xcidgchjh6.execute-api.ap-south-1.amazonaws.com/preprod/rewards',
    LOGISTIC_URL:
     'https://7z35kcdwd4.execute-api.ap-south-1.amazonaws.com/preprod/wabusinesslogic',
  },
  PRODUCTION: {
    PASSWORD: {
      USER_POOL_ID: 'ap-south-1_eMTkNAqcy',
      CLIENT_ID: '7eih7h9rhujk3nqpqqigd33j7a',
    },
    PASSWORDLESS: {
      USER_POOL_ID: 'ap-south-1_E1fZVU5df',
      CLIENT_ID: '1hfn29mt6438vafrfu2e2s12lt',
    },

    USER_POOL_ID: 'ap-south-1_eMTkNAqcy',
    CLIENT_ID: '7eih7h9rhujk3nqpqqigd33j7a',
    URI: 'https://rvvmnrgbpj.execute-api.ap-south-1.amazonaws.com/prod/oms',
    ONBOARDING_AUTH_URL:
      'https://zt5799xb91.execute-api.ap-south-1.amazonaws.com/prod/onboarding',
    OMS_NOAUTH_URL:
      'https://rvvmnrgbpj.execute-api.ap-south-1.amazonaws.com/prod/omsNoAuth',
    REWARD_URL:
      'https://bac4bd08g5.execute-api.ap-south-1.amazonaws.com/prod/rewards',
    LOGISTIC_URL:
     'https://omcsw4mo58.execute-api.ap-south-1.amazonaws.com/prod/wabusinesslogic',
  },
  SANDBOX: {
    USER_POOL_ID: 'ap-south-1_eDErxNLoB',
    CLIENT_ID: '5n1vun7pevas93ecb00fh3b70r',
    URI: 'https://backend-sand.servcrust.com',
    ONBOARDING_AUTH_URL: 'https://backend-sand.servcrust.com/onboarding',
    OMS_NOAUTH_URL: 'https://backend-sand.servcrust.com/omsNoAuth',
  },
};

// Set the current environment here
const CURRENT_ENV = 'PRODUCTION';

// Set default login type (can override at runtime)
let CURRENT_TYPE = 'PASSWORD'; // or 'PASSWORDLESS'

// Export the current environment's configuration
const currentEnv = ENV[CURRENT_ENV];

export const {
  URI,
  ONBOARDING_AUTH_URL,
  OMS_NOAUTH_URL,
  REWARD_URL,
  LOGISTIC_URL,
} = currentEnv;
export const Decrypt_Key =
  'A7C8F85ECE0702A71F284F5F2B92F0567B8E62D97059728EBE3239F892E91C4B';

export const getUserPoolId = () => currentEnv[CURRENT_TYPE].USER_POOL_ID;
export const getClientId = () => currentEnv[CURRENT_TYPE].CLIENT_ID;

// Optional: Export a function to get the current environment name
export const getCurrentEnv = () => CURRENT_ENV;

// Optional: Export the full environment configuration if needed
export const getFullConfig = () => currentEnv;

// 🔹 Function to update login type at runtime
export const setLoginType = type => {
  CURRENT_TYPE = type;
  Amplify.configure(amplifyConfig()); // auto reconfigure when type changes
  console.log('Login type updated .env file:', CURRENT_TYPE);
};

// 🔹 Function to get login type
export const getLoginType = () => CURRENT_TYPE;
