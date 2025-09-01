// //staging
// const USER_POOL_ID = 'ap-south-1_xdzx1UnxD';
// const CLIENT_ID = '4a09diho3mnsnl4kijporeve5u';
// //const URI = "https://backend-staging.servcrust.com";
// const URI = "https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/oms";
// const ONBOARDING_AUTH_URL = "https://dot7zrbnpa.execute-api.ap-south-1.amazonaws.com/prestaging/onboarding";
// const OMS_NOAUTH_URL = "https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/omsNoAuth";
// //pre-prod
// // const USER_POOL_ID = 'ap-south-1_ssvO6Wd0B';
// // const CLIENT_ID = '6q6t6d5615us56h34krvddunl0';
// // const URI = "https://backend-preprod.servcrust.com";

// //production
// // const USER_POOL_ID = "ap-south-1_eMTkNAqcy";
// // const CLIENT_ID = "7eih7h9rhujk3nqpqqigd33j7a";
// // const URI = "https://backend.servcrust.com";

// // const USER_POOL_ID = 'ap-south-1_eDErxNLoB';
// // const CLIENT_ID = '5n1vun7pevas93ecb00fh3b70r';
// // const URI = 'https://backend-sand.servcrust.com';
// export { USER_POOL_ID, CLIENT_ID, URI };

// env-vars.js

const ENV = {
  PRESTAGING: {
    USER_POOL_ID: 'ap-south-1_83Uv3JSaZ',
    CLIENT_ID: '7cf5to5s6hvfo6hkh01lr2g8s6',
    URI: 'https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/oms',
    ONBOARDING_AUTH_URL:
      'https://dot7zrbnpa.execute-api.ap-south-1.amazonaws.com/prestaging/onboarding',
    OMS_NOAUTH_URL:
      'https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/omsNoAuth',
    REWARD_URL:
      'https://709vsffbmd.execute-api.ap-south-1.amazonaws.com/prestaging/rewards',
  },
  STAGING: {
    USER_POOL_ID: 'ap-south-1_xdzx1UnxD',
    CLIENT_ID: '4a09diho3mnsnl4kijporeve5u',
    URI: 'https://1uxgot3dne.execute-api.ap-south-1.amazonaws.com/staging/oms',
    ONBOARDING_AUTH_URL:
      'https://uahq9snbx9.execute-api.ap-south-1.amazonaws.com/staging/onboarding',
    OMS_NOAUTH_URL:
      'https://1uxgot3dne.execute-api.ap-south-1.amazonaws.com/staging/omsNoAuth',
        REWARD_URL:
      'https://5se61s66wl.execute-api.ap-south-1.amazonaws.com/staging/rewards',
    //pre-staging
    // USER_POOL_ID: 'ap-south-1_83Uv3JSaZ',
    // CLIENT_ID: '7cf5to5s6hvfo6hkh01lr2g8s6',
    // URI: 'https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/oms',
    // ONBOARDING_AUTH_URL:
    //   'https://dot7zrbnpa.execute-api.ap-south-1.amazonaws.com/prestaging/onboarding',
    // OMS_NOAUTH_URL:
    //   'https://7bq42679v1.execute-api.ap-south-1.amazonaws.com/prestaging/omsNoAuth',
  },
  PREPROD: {
    USER_POOL_ID: 'ap-south-1_ssvO6Wd0B',
    CLIENT_ID: '6q6t6d5615us56h34krvddunl0',
    URI: 'https://pnyye12wsg.execute-api.ap-south-1.amazonaws.com/preprod/oms',
    ONBOARDING_AUTH_URL:
      'https://21m3itjn9b.execute-api.ap-south-1.amazonaws.com/preprod/onboarding',
    OMS_NOAUTH_URL:
      'https://pnyye12wsg.execute-api.ap-south-1.amazonaws.com/preprod/omsNoAuth',
          REWARD_URL:
      'https://xcidgchjh6.execute-api.ap-south-1.amazonaws.com/preprod/rewards',
  },
  PRODUCTION: {
    USER_POOL_ID: 'ap-south-1_eMTkNAqcy',
    CLIENT_ID: '7eih7h9rhujk3nqpqqigd33j7a',
    URI: 'https://rvvmnrgbpj.execute-api.ap-south-1.amazonaws.com/prod/oms',
    ONBOARDING_AUTH_URL:
      'https://zt5799xb91.execute-api.ap-south-1.amazonaws.com/prod/onboarding',
    OMS_NOAUTH_URL:
      'https://zt5799xb91.execute-api.ap-south-1.amazonaws.com/prod/onboardingNoAuth',
          REWARD_URL:
      'https://bac4bd08g5.execute-api.ap-south-1.amazonaws.com/prod/rewards',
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
const CURRENT_ENV = 'PRESTAGING';

// Export the current environment's configuration
const currentEnv = ENV[CURRENT_ENV];

export const {
  USER_POOL_ID,
  CLIENT_ID,
  URI,
  ONBOARDING_AUTH_URL,
  OMS_NOAUTH_URL,
  REWARD_URL,
} = currentEnv;

// Optional: Export a function to get the current environment name
export const getCurrentEnv = () => CURRENT_ENV;

// Optional: Export the full environment configuration if needed
export const getFullConfig = () => currentEnv;
