<<<<<<< HEAD
import { View, Text, StatusBar } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useDispatch,useSelector } from 'react-redux';
import { AllOrdersTab } from '../../Stacks';
import OrdersAggregates from './OrdersAggregates';
import OrdersBricks from './OrdersBricks';

=======
import {View, Text} from 'react-native';
import React from 'react';
import {AllOrdersTab} from '../../Stacks';
>>>>>>> 5c0d78d (updates on partner app design and functionalities)

const MyOrders = () => {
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
        return <AllOrdersTab />;
      case 'aggregates':
        return <OrdersAggregates />;
      case 'bricks':
        return <OrdersBricks />;
      default:
        return null;
    }
  };

  return (
    <>
<<<<<<< HEAD
      <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      {renderContent()}
=======
      <AllOrdersTab />
>>>>>>> 5c0d78d (updates on partner app design and functionalities)
    </>
  );
};


export default MyOrders;
