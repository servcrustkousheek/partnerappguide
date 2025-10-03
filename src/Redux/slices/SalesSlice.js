import {createSlice} from '@reduxjs/toolkit';
import {
  GetDataRequest,
  PostDataRequest,
  PutDataRequest,
} from '../../Utils/APIKit';
import {handleApiError} from '../../ErrorScreens/HandleErrors';
import Toast from 'react-native-toast-message';

const slice = createSlice({
  name: 'Sale',
  initialState: {
    isLoading: false,
    error: null,
    PlacedOrders: [],
    ConfirmedOrders: [],
    DispatchOrders: [],
    DeliveredOrders: [],
    CancelledOrders: [],
    moreData: true,
    SingleOrderDetails: {},
    GetVehicles: [],
    DirectSales: [],
    GetAllOrders: [],
    isBottomSheetDismissed: false,
    isTabPressed: false,
    Quantity: 0,
  },
  reducers: {
    startLoading(state) {
      state.isLoading = true;
    },
    // Stop LOADING
    stopLoading(state) {
      state.isLoading = false;
    },

    // HAS ERROR
    hasError(state, action) {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Fetch PlacedOrders
    PlacedOrdersDataSuccess(state, action) {
      state.isLoading = false;
      const newRecords = action.payload?.map(newItem => {
        const existingItemIndex = state.PlacedOrders?.findIndex(
          existingItem => existingItem?.id === newItem?.id,
        );
        if (existingItemIndex !== -1) {
          state.PlacedOrders[existingItemIndex] = newItem;
        } else {
          return newItem;
        }
      });
      const filterData = newRecords?.filter(item => item != null);
      state.PlacedOrders = [...state.PlacedOrders, ...filterData];
      state.error = false;
    },
    // ConfirmedOrdersDataSuccess(state, action) {
    //   state.isLoading = false;

    //   // Get today's date (reset time for accurate comparison)
    //   const today = new Date();
    //   today.setHours(0, 0, 0, 0);

    //   // Get past seven days' date
    //   const pastSevenDays = new Date();
    //   pastSevenDays.setDate(today.getDate() - 7);
    //   pastSevenDays.setHours(0, 0, 0, 0);

    //   // Function to parse "DD/MM/YYYY" into Date object
    //   const parseDate = dateStr => {
    //     const [day, month, year] = dateStr.split('/').map(Number);
    //     return new Date(year, month - 1, day); // Convert to Date object
    //   };

    //   const newRecords = action.payload?.map(newItem => {
    //     const existingItemIndex = state.ConfirmedOrders?.findIndex(
    //       existingItem => existingItem?.id === newItem?.id,
    //     );
    //     if (existingItemIndex !== -1) {
    //       state.ConfirmedOrders[existingItemIndex] = newItem;
    //     } else {
    //       return newItem;
    //     }
    //   });

    //   const filterData = newRecords?.filter(item => item != null) || [];

    //   // Sort records chronologically based on `expectedDispatchDateStr`
    //   const sortedRecords = filterData.sort((a, b) => {
    //     return (
    //       parseDate(a.expectedDispatchDateStr) -
    //       parseDate(b.expectedDispatchDateStr)
    //     );
    //   });

    //   // Separate past 7 days' records (including today)
    //   const pastSevenDaysAndToday = sortedRecords.filter(item => {
    //     const itemDate = parseDate(item.expectedDispatchDateStr);
    //     return itemDate >= pastSevenDays && itemDate <= today; // Includes today
    //   });

    //   // Filter future (upcoming) data
    //   const futureRecords = sortedRecords.filter(item => {
    //     const itemDate = parseDate(item.expectedDispatchDateStr);
    //     return itemDate > today; // Future dates
    //   });

    //   // Older records (before past 7 days)
    //   const olderRecords = sortedRecords.filter(item => {
    //     const itemDate = parseDate(item.expectedDispatchDateStr);
    //     return itemDate < pastSevenDays; // Older than past 7 days
    //   });

    //   // Merge past 7 days' data first (sorted), then future data, then older data
    //   state.ConfirmedOrders = [
    //     ...pastSevenDaysAndToday, // Sorted past 7 days' data (including today)
    //     ...futureRecords, // Future records
    //     ...state.ConfirmedOrders, // Keep existing pagination intact
    //     ...olderRecords, // Older records at the bottom
    //   ];

    //   state.error = false;
    // },
    ConfirmedOrdersDataSuccess(state, action) {
      state.isLoading = false;
      const newRecords = action.payload?.map(newItem => {
        const existingItemIndex = state.ConfirmedOrders?.findIndex(
          existingItem => existingItem?.id === newItem?.id,
        );
        if (existingItemIndex !== -1) {
          state.ConfirmedOrders[existingItemIndex] = newItem;
        } else {
          return newItem;
        }
      });
      const filterData = newRecords?.filter(item => item != null);
      state.ConfirmedOrders = [...state.ConfirmedOrders, ...filterData];
      state.error = false;
    },
    DispatchOrdersDataSuccess(state, action) {
      state.isLoading = false;
      const newRecords = action.payload?.map(newItem => {
        const existingItemIndex = state.DispatchOrders?.findIndex(
          existingItem => existingItem?.id === newItem?.id,
        );
        if (existingItemIndex !== -1) {
          state.DispatchOrders[existingItemIndex] = newItem;
        } else {
          return newItem;
        }
      });
      const filterData = newRecords?.filter(item => item != null);
      state.DispatchOrders = [...state.DispatchOrders, ...filterData];
      state.error = false;
    },
    DeliveredOrdersDataSuccess(state, action) {
      state.isLoading = false;
      const newRecords = action.payload?.map(newItem => {
        const existingItemIndex = state.DeliveredOrders?.findIndex(
          existingItem => existingItem?.id === newItem?.id,
        );
        if (existingItemIndex !== -1) {
          state.DeliveredOrders[existingItemIndex] = newItem;
        } else {
          return newItem;
        }
      });
      const filterData = newRecords?.filter(item => item != null);
      state.DeliveredOrders = [...state.DeliveredOrders, ...filterData];
      state.error = false;
    },
    CancelledOrdersDataSuccess(state, action) {
      state.isLoading = false;
      const newRecords = action.payload?.map(newItem => {
        const existingItemIndex = state.CancelledOrders?.findIndex(
          existingItem => existingItem?.id === newItem?.id,
        );
        if (existingItemIndex !== -1) {
          state.CancelledOrders[existingItemIndex] = newItem;
        } else {
          return newItem;
        }
      });
      const filterData = newRecords?.filter(item => item != null);
      state.CancelledOrders = [...state.CancelledOrders, ...filterData];
      state.error = false;
    },
    AllOrdersDataSuccess(state, action) {
      state.isLoading = false;
      const newRecords = action.payload?.map(newItem => {
        const existingItemIndex = state.GetAllOrders?.findIndex(
          existingItem => existingItem?.id === newItem?.id,
        );
        if (existingItemIndex !== -1) {
          state.GetAllOrders[existingItemIndex] = newItem;
        } else {
          return newItem;
        }
      });
      const filterData = newRecords?.filter(item => item != null);
      state.GetAllOrders = [...state.GetAllOrders, ...filterData];
      state.error = false;
    },
    DirectSaleOrdersDataSuccess(state, action) {
      state.isLoading = false;
      state.DirectSales = action.payload;
      state.error = false;
    },
    GetmoreData(state, action) {
      state.moreData = action.payload;
      state.isLoading = false;
    },
    GetSingleOrderDetails(state, action) {
      state.SingleOrderDetails = action.payload;
    },
    EmptyPlacedOrders(state, action) {
      state.PlacedOrders = [];
      state.ConfirmedOrders = [];
      state.DispatchOrders = [];
      state.DeliveredOrders = [];
      state.CancelledOrders = [];
      state.GetAllOrders = [];
    },
    GetVehiclesDataSuccess(state, action) {
      state.GetVehicles = action.payload;
    },
    // Dismiss Bottom Sheet
    DismissBottomSheet(state, action) {
      state.isBottomSheetDismissed = action.payload;
    },
    IsTabPressed(state, action) {
      state.isTabPressed = action.payload;
    },
    GetQuantityBasedonOrders(state, action) {
      state.Quantity = action.payload;
    },
  },
});

export const {
  startLoading,
  stopLoading,
  hasError,
  PlacedOrdersDataSuccess,
  ConfirmedOrdersDataSuccess,
  DispatchOrdersDataSuccess,
  DeliveredOrdersDataSuccess,
  CancelledOrdersDataSuccess,
  DirectSaleOrdersDataSuccess,
  AllOrdersDataSuccess,
  GetSingleOrderDetails,
  EmptyPlacedOrders,
  GetmoreData,
  GetVehiclesDataSuccess,
  DismissBottomSheet,
  IsTabPressed,
  GetQuantityBasedonOrders,
} = slice.actions;

export const GetPlacedOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    if (page === 1) {
      dispatch(startLoading());
    }
    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Placed data :: ', response.data);

          dispatch(PlacedOrdersDataSuccess(response.data?.Items));
          const totalPages = Math.ceil(response.data?.totalItems / 10);
          dispatch(slice.actions.GetmoreData(totalPages > page));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const GetConfirmedOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    if (page === 1) {
      dispatch(startLoading());
    }

    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Placed data :: ', response.data);

          dispatch(ConfirmedOrdersDataSuccess(response.data?.Items));
          const totalPages = Math.ceil(response.data?.totalItems / 10);
          dispatch(slice.actions.GetmoreData(totalPages > page));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const ConfirmOrder =
  (path, params = {}, service = null) =>
  dispatch => {
    return PutDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Order confirmed :: ', response.data);

          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const GetDispatchOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    if (page === 1) {
      dispatch(startLoading());
    }

    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Placed data :: ', response.data);

          dispatch(DispatchOrdersDataSuccess(response.data?.Items));
          const totalPages = Math.ceil(response.data?.totalItems / 10);
          dispatch(slice.actions.GetmoreData(totalPages > page));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };
export const GetDeliveredOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    if (page === 1) {
      dispatch(startLoading());
    }

    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Placed data :: ', response.data);

          dispatch(DeliveredOrdersDataSuccess(response.data?.Items));
          const totalPages = Math.ceil(response.data?.totalItems / 10);
          dispatch(slice.actions.GetmoreData(totalPages > page));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };
export const GetCancelledOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    if (page === 1) {
      dispatch(startLoading());
    }

    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Placed data :: ', response.data);

          dispatch(CancelledOrdersDataSuccess(response.data?.Items));
          const totalPages = Math.ceil(response.data?.totalItems / 10);
          dispatch(slice.actions.GetmoreData(totalPages > page));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const CancelOrder =
  (path, params = {}, service = null) =>
  dispatch => {
    return PutDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());
          Toast.show({
            type: 'success',
            text1: 'Order Cancelled Successfully',
          });

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;

        handleApiError(errorMessage);
      });
  };

export const GetVehiclesByBranchId =
  (path, params = {}, service = null) =>
  dispatch => {
    console.log(path, params, service, 'nkkkkk');
    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Vehicles data :: ', response.data);
          dispatch(GetVehiclesDataSuccess(response.data));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;
        handleApiError(errorMessage);
      });
  };

export const AddTripDetails =
  (path, params = {}, service = null) =>
  dispatch => {
    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;
        handleApiError(errorMessage);
      });
  };
export const UpdateTripDetails =
  (path, params = {}, service = null) =>
  dispatch => {
    return PutDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;
        handleApiError(errorMessage);
      });
  };

export const AddManualDcNumber =
  (path, params = {}, service = null, setErrormsg) =>
  dispatch => {
    return PutDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());
          console.log(response.data, 'Add Manual Dc Number');

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;
        handleApiError(errorMessage);
        setErrormsg(errorMessage);
      });
  };
export const GetChallan =
  (path, params = {}, service = null) =>
  dispatch => {
    return GetDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;
        handleApiError(errorMessage);
      });
  };

export const UpadateDispactchOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    return PutDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const GetQuantitybasedOrders =
  (path, params = {}, service = null) =>
  dispatch => {
    console.log('path', path, 'params', params, 'service', service);
    return GetDataRequest(path, params, service)
      .then(response => {
        console.log(response, 'response dispatched quantity order :');
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());
          dispatch(GetQuantityBasedonOrders(response.data));
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        }
        else if( response.status === 504){
          

        }
         else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        console.log(error, 'error');
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const UpdatePaymentStatus =
  (path, params = {}, service = null, page) =>
  dispatch => {
    return PutDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const GetAllPDF =
  (path, params = {}, service = null) =>
  dispatch => {
    return GetDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          dispatch(stopLoading());

          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        dispatch(stopLoading());
        const errorMessage = error;
        handleApiError(errorMessage);
      });
  };

export const GetDirectSalesOrders =
  (path, params = {}, service = null) =>
  dispatch => {
    dispatch(startLoading());
    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('Direct Sales :: ', response.data);

          dispatch(DirectSaleOrdersDataSuccess(response.data?.Items));

          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export const GetALLOrders =
  (path, params = {}, service = null, page) =>
  dispatch => {
    dispatch(startLoading());
    return PostDataRequest(path, params, service)
      .then(response => {
        if (response && (response.status === 200 || response.status === 201)) {
          console.log('DELIEVTY :: ', response.data);

          dispatch(AllOrdersDataSuccess(response.data?.Items));
          const totalPages = Math.ceil(response.data?.totalItems / 10);
          dispatch(slice.actions.GetmoreData(totalPages > page));
          dispatch(stopLoading());
          return {status: 'SUCCESS', data: response.data}; // Return success with data
        } else {
          dispatch(stopLoading());
          throw new Error('Unexpected response from server');
        }
      })
      .catch(error => {
        const errorMessage = error;
        dispatch(stopLoading());
        handleApiError(errorMessage);
      });
  };

export default slice.reducer;
