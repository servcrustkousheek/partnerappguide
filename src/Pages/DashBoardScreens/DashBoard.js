<<<<<<< HEAD
// import {View, Text, StatusBar} from 'react-native';
// import React, {useEffect} from 'react';
// import {DashBoardTab} from '../../Stacks';
// import {useDispatch, useSelector} from 'react-redux';
// import {GetDataRequest} from '../../Utils/APIKit';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import {cognitoPool} from '../../Utils/cognito-pool';
// import {storeAuthUser} from '../../Redux/slices/AuthSlice';
// import DashAggregates from './DashAggregates';

// const DashBoard = () => {
  
//   const dispatch = useDispatch();
//     const { BranchesCount } = useSelector((state) => state.Auth)
//   console.log('Dashboard', BranchesCount);
 
//   // useEffect(() => {
//   //   GetBranches();
//   // }, []);
//   // const GetBranches = async () => {
//   //   if (!AuthUser?.pool?.clientId) {
//   //     console.error('No companyId provided to getBranches.');
//   //     return;
//   //   }
//   //   try {
//   //     const res = await GetDataRequest(
//   //       `companybranches/getBranches/${AuthUser?.pool?.clientId}`,
//   //       null,
//   //       'onboard',
//   //     );
//   //     if (res && (res.status === 200 || res.status === 201)) {
//   //       console.log('braches data :: ', res.data);
//   //     } else {
//   //       throw new Error('Unexpected response from server');
//   //     }
//   //   } catch (err) {
//   //     // console.error(err?.status);
//   //     handleApiError(err, err.response.data.error);
//   //   }
//   // };

//   // const handleApiError = async (error, customErrorMessage) => {
//   //   if (error.response) {
//   //     console.log('Error Response:', error.response.data);
//   //     console.log('Status Code:', error.response.status);

//   //     // if (error.response.status === 400 && error.response.data.errorMesssge === "Not Authorized" || "NotAuthorized") {
//   //     if (
//   //       error.response.data.errorMesssge ||
//   //       error.response.data.errorMessage === 'Not Authorized' ||
//   //       'NotAuthorized' ||
//   //       'Unauthorized'
//   //     ) {
//   //       Toast.show({
//   //         type: 'error',
//   //         text1: 'Not Authorized',
//   //         text2: 'Please log in again.',
//   //       });
//   //       await logoutUser();
//   //     } else {
//   //       Toast.show({
//   //         type: 'error',
//   //         text1: 'Error',
//   //         text2: error.response.data || customErrorMessage,
//   //       });
//   //     }
//   //   } else if (error.request) {
//   //     console.log('No response received:', error.request);
//   //     Toast.show({
//   //       type: 'error',
//   //       text1: 'Network Error',
//   //       text2: 'No response received from the server.',
//   //     });
//   //   } else {
//   //     console.log('Error setting up the request:', error.message);
//   //     Toast.show({
//   //       type: 'error',
//   //       text1: 'Request Error',
//   //       text2: 'An error occurred while setting up the request.',
//   //     });
//   //   }
//   // };

//   // const logoutUser = async () => {
//   //   cognitoPool.getCurrentUser()?.signOut();
//   //   dispatch(storeAuthUser(null));
//   //   await AsyncStorage.clear();
//   // };
  
//   useEffect(() => {
//         console.log("Dashboard Tabs :: ",BranchesCount)
//         // Get the categories string
//       const categoriesString = BranchesCount?.[0]?.allCategoriesForUserCompany;
      
//       // Handle both single category and multiple categories
//       const categories = categoriesString?.includes(',') 
//         ? categoriesString.split(',')
//         : [categoriesString];
       
//         const newRoutes = [];
    
//          // First check for stoneaggregate to ensure it's always first
//       if (categories.includes('stoneaggregate')) {
//         newRoutes.push({title: 'Aggregates' });
//       }
      
//       // Then check for bricks
//       if (categories.includes('bricks')) {
//         newRoutes.push({title: 'Bricks' });
//       }
      
        
//         setRoutes(newRoutes);
//       }, [BranchesCount]);
    
//   return (
//     <>
//       <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      
//       <DashAggregates/>
//       {/* <DashBoardTab /> */}
//     </>
//   );
// };

// export default DashBoard;

import { View, Text, StatusBar } from 'react-native';
import React, { useEffect, useState } from 'react';
import { DashBoardTab } from '../../Stacks';
import { useDispatch, useSelector } from 'react-redux';
import DashAggregates from './DashAggregates';
import DashBricks from './DashBricks';


const DashBoard = () => {
  const dispatch = useDispatch();
  const { BranchesCount } = useSelector((state) => state.Auth);
  const [renderComponent, setRenderComponent] = useState(null);

  useEffect(() => {
    console.log("Dashboard :: ", BranchesCount);
    const categoriesString = BranchesCount?.[0]?.allCategoriesForUserCompany;

    if (!categoriesString) {
      return;
    }

    // Check if there are multiple categories
    if (categoriesString.includes(',')) {
      // If we have multiple categories, show the tab view
      setRenderComponent('tabs');
    } else {
      // For single category, show the specific component
      switch (categoriesString) {
        case 'stoneaggregate':
          setRenderComponent('aggregates');
          break;
        case 'bricks':
          setRenderComponent('bricks');
          break;
        default:
          setRenderComponent(null);
      }
    }
  }, [BranchesCount]);

  const renderContent = () => {
    switch (renderComponent) {
      case 'tabs':
        return <DashBoardTab />;
      case 'aggregates':
        return <DashAggregates />;
      case 'bricks':
        return <DashBricks />;
      default:
        return null;
    }
  };

=======
import {View, Text, StatusBar} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {DashBoardTab} from '../../Stacks';
import {useDispatch, useSelector} from 'react-redux';
import {useFocusEffect} from '@react-navigation/native';
import {GetPlacedOrders} from '../../Redux/slices/SalesSlice';

const DashBoard = () => {
>>>>>>> 5c0d78d (updates on partner app design and functionalities)
  return (
    <>
      <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      {renderContent()}
    </>
  );
};

export default DashBoard;