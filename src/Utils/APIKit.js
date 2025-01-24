// import axios from "axios";
// import { getCredentials } from "./utils/RefreshToken";
//  import Toast from 'react-native-toast-message';
// import { URI } from "../env-vars";
// let APIKit = axios.create({
//   baseURL: `${URI}/api/`,
// });
// // let APIKit = axios.create({
// //   baseURL: Platform.OS === 'android' ? 'http://localhost:8443/api/' : 'http://localhost:8443/api/'  ,
// // });
// const onSuccess = (response) => {
//   return response;
// };

// const onFailure = (error) => {
//   Toast.show({
//     type: 'error',
//     text1: 'Unexpected error occurred',
//   });
//   console.error(JSON.stringify(error));
//   return error;
// };

// export async function GetDataRequest(path, params) {
//   try {
//     let cred = await getCredentials();
//     if (cred != null) {
//       const fetchParams = {
//         method: "GET",
//         url: path,
//         headers: {
//           Authorization: `Bearer ${cred?.token}`,
//           Parameter1: `Partner_${cred?.id}`,
//         },
//         data: "",
//       };

//       return APIKit(fetchParams)
//       .then(onSuccess)
//       .catch((error) => {
//         console.error("GetDataRequest error:", error.response?.data || error.message);
//         return Promise.reject(error);
//       });
//     } else {
//       throw new Error("APIKIT GET CREDENTIALS ERROR OCCURRED");
//     }
//   }
//   catch (err) {
//     console.error(JSON.stringify(err), "TRY CATCH BLOCK APIKIT ERROR");
//     return Promise.reject(err);
//   }
// }

// export async function PutDataRequest(path, body) {
//   try {
//     let cred = await getCredentials();
//     if (cred != null) {
//       const data1 = JSON.stringify(body);
//       const fetchParams = {
//         method: "PUT",
//         url: path,
//         headers: {
//           Accept: "application/json",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${cred?.token}`,
//           Parameter1: `Partner_${cred?.id}`,
//         },
//         data: data1,
//       };
//       return APIKit(path, fetchParams)
//       .then(onSuccess)
//       .catch((error) => {
//         console.error("PutDataRequest error:", error.response?.data || error.message);
//         return Promise.reject(error);
//       });
//     } else {
//       throw new Error("APIKIT GET CREDENTIALS ERROR OCCURRED");
//     }
//   }
//   catch (err) {
//     console.error(JSON.stringify(err), "TRY CATCH BLOCK APIKIT ERROR");
//     return Promise.reject(err);
//   }
// }

// export async function PostDataRequest(path, body) {
//   try {
//     let cred = await getCredentials();
//     if (cred != null) {
//       const data1 = JSON.stringify(body);
//       const fetchParams = {
//         method: "POST",
//         url: path,

//         headers: {
//           Accept: "application/json",
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${cred?.token}`,
//           Parameter1: `Partner_${cred?.id}`,
//         },
//         data: data1,
//       };

//       return APIKit(path, fetchParams)
//       .then(onSuccess)
//       .catch((error) => {
//         console.error("PostDataRequest error:", error.response?.data || error.message);
//         return Promise.reject(error);
//       });
//     }else {
//       throw new Error("APIKIT GET CREDENTIALS ERROR OCCURRED");
//     }
//   }
//   catch (err) {
//     console.error(JSON.stringify(err), "TRY CATCH BLOCK APIKIT ERROR");
//     return Promise.reject(err);
//   }
// }
// export async function DeleteDataRequest(path, body, cookie) {
//   try {
//     let cred = await getCredentials();
//     if (cred != null) {
//       const headers = {
//         Accept: "application/json",
//         "Content-Type": "application/json",
//         "Cache-Control": "no-cache",
//         Authorization: `Bearer ${cred}`,
//       };
//       const data1 = JSON.stringify(body);
//       const fetchParams = {
//         method: "DELETE",
//         url: path,
//         headers,
//         credentials: "omit",
//         data: data1,
//       };

//       return APIKit(path, fetchParams).then(onSuccess).catch(onFailure);
//     } else {
//       throw new Error("APIKIT GET CREDENTIALS ERROR OCCURRED");
//     }
//   } catch (err) {
//     console.error(JSON.stringify(err), "TRY CATCH BLOCK APIKIT ERROR");
//   }
// }

// APIKit.js
import axios from 'axios';
import {getCredentials} from './RefreshToken';
import Toast from 'react-native-toast-message';
import {URI, ONBOARDING_AUTH_URL, OMS_NOAUTH_URL} from '../../env-var';

// Debug log available URLs
console.log('Available URLs:', {
  URI,
  ONBOARDING_AUTH_URL,
  OMS_NOAUTH_URL,
});

// Create separate axios instances for different endpoints
const createAxiosInstance = baseUrl => {
  if (!baseUrl) {
    console.error('Attempting to create axios instance with undefined baseURL');
    throw new Error('Base URL is required to create axios instance');
  }
  console.log('Creating Axios instance with baseURL:', `${baseUrl}/api/`);
  return axios.create({
    baseURL: `${baseUrl}/api/`,
  });
};

// Initialize APIKit instances with error handling
const APIKit = {
  default: null,
  onboard: null,
  noAuth: null,
};

try {
  APIKit.default = createAxiosInstance(URI);
  APIKit.onboard = createAxiosInstance(ONBOARDING_AUTH_URL);
  APIKit.noAuth = createAxiosInstance(OMS_NOAUTH_URL);

  console.log('APIKit instances created:', {
    default: !!APIKit.default,
    onboard: !!APIKit.onboard,
    noAuth: !!APIKit.noAuth,
  });
} catch (error) {
  console.error('Error creating APIKit instances:', error);
}

// Add debug interceptors to all instances
Object.entries(APIKit).forEach(([name, instance]) => {
  if (instance) {
    instance.interceptors.request.use(request => {
      console.log(`${name} instance request:`, {
        baseURL: request.baseURL,
        url: request.url,
        fullURL: request.baseURL + request.url,
        method: request.method,
        headers: request.headers,
      });
      return request;
    });

    instance.interceptors.response.use(
      response => {
        console.log(`${name} instance response:`, {
          status: response.status,
          statusText: response.statusText,
        });
        return response;
      },
      error => {
        console.error(`${name} instance error:`, {
          status: error.response?.status,
          data: error.response?.data,
        });
        return Promise.reject(error);
      },
    );
  }
});

const onFailure = error => {
  Toast.show({
    type: 'error',
    text1: 'Unexpected error occurred',
  });
  console.error(JSON.stringify(error));
  return error;
};

// Helper function to get credentials and create headers
const getAuthHeaders = async () => {
  try {
    const cred = await getCredentials();
    console.log("data : token :: ",cred)
    console.log('Retrieved credentials:', cred ? 'Found' : 'Not found');
    console.log(cred, 'accessToken');

    // if (!cred) {
    //   throw new Error('APIKIT GET CREDENTIALS ERROR OCCURRED');
    // }
    // console.log(cred,"accessToken")

    const headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cred?.token}`,
      logoutInfo: cred?.Accesstoken,
      Parameter1: `Partner_${cred?.id}`,
    };

    console.log('*********************************** :: ', cred?.token);

    console.log('Generated headers:', {
      ...headers,
      Authorization: headers.Authorization ?`Bearer ${cred?.token}` : undefined,
    });

    return headers;
  } catch (error) {
    console.error('Error getting auth headers:', error);
    throw error;
  }
};

// Helper to determine which API instance to use
const getAPIInstance = endpoint => {
  console.log('Checking endpoint:', endpoint);

  if (endpoint.toLowerCase().includes('onboard')) {
    console.log('Using onboard instance');
    return 'onboard';
  } else if (endpoint.toLowerCase().includes('noauth')) {
    console.log('Using noAuth instance');
    return 'noAuth';
  }

  console.log('Using default instance');
  return 'default';
};

// Validate that the requested service exists
const validateService = service => {
  const instance = APIKit[service];
  if (!instance) {
    console.error(`Invalid service specified: ${service}`);
    console.log('Available services:', Object.keys(APIKit));
    throw new Error(`Invalid service: ${service}`);
  }
  return instance;
};

export async function GetDataRequest(path, params, service = null) {
  try {
    const apiInstance = service || getAPIInstance(path);
    const instance = validateService(apiInstance);
    const headers = await getAuthHeaders();

    console.log('Making GET request:', {
      path,
      service: apiInstance,
      baseURL: instance.defaults.baseURL,
      fullURL: `${instance.defaults.baseURL}${path}`,
    });

    const response = await instance.get(path, {headers, params});
    return response;
  } catch (err) {
    console.error('GetDataRequest error:', {
      path,
      service,
      error: err.message,
      response: err.response?.data,
    });
    return Promise.reject(err);
  }
}

export async function PostDataRequest(path, body, service = null) {
  try {
    const apiInstance = service || getAPIInstance(path);
    const instance = validateService(apiInstance);
    const headers = await getAuthHeaders();

    console.log('Making POST request:', {
      path,
      service: apiInstance,
      baseURL: instance.defaults.baseURL,
      fullURL: `${instance.defaults.baseURL}${path}`,
      body,
    });

    const response = await instance.post(path, body, {headers});
    return response;
  } catch (err) {
    console.error('PostDataRequest error:', {
      path,
      service,
      error: err.message,
      response: err.response?.data,
    });
    return Promise.reject(err);
  }
}

export async function PutDataRequest(path, body, service = null) {
  try {
    const apiInstance = service || getAPIInstance(path);
    const instance = validateService(apiInstance);
    const headers = await getAuthHeaders();

    console.log('Making PUT request:', {
      path,
      service: apiInstance,
      baseURL: instance.defaults.baseURL,
      fullURL: `${instance.defaults.baseURL}${path}`,
      body,
    });

    const response = await instance.put(path, body, {headers});
    return response;
  } catch (err) {
    console.error('PutDataRequest error:', {
      path,
      service,
      error: err.message,
      response: err.response?.data,
    });
    return Promise.reject(err);
  }
}

export async function DeleteDataRequest(path, body, service = null) {
  try {
    const apiInstance = service || getAPIInstance(path);
    const instance = validateService(apiInstance);
    const headers = await getAuthHeaders();

    console.log('Making DELETE request:', {
      path,
      service: apiInstance,
      baseURL: instance.defaults.baseURL,
      fullURL: `${instance.defaults.baseURL}${path}`,
      body,
    });

    const response = await instance.delete(path, {
      headers,
      data: body,
    });
    return response;
  } catch (err) {
    console.error('DeleteDataRequest error:', {
      path,
      service,
      error: err.message,
      response: err.response?.data,
    });
    return Promise.reject(err);
  }
}
