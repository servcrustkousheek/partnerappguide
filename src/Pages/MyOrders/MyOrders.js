import {View, Text, StatusBar} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {AllOrdersTab} from '../../Stacks';
import OrdersAggregates from './OrdersAggregates';
import OrdersBricks from './OrdersBricks';

const MyOrders = () => {
  const dispatch = useDispatch();
  const {BranchesCount} = useSelector(state => state.Auth);
  const [renderComponent, setRenderComponent] = useState(null);
console.log('MyOrders', BranchesCount);
  useEffect(() => {
    console.log('Dashboard :: ', BranchesCount);
    //const categoriesString = BranchesCount?.[0]?.allCategoriesForUserCompany;

   var categoriesString = ''
      if(BranchesCount?.[0]?.roleName === "admin"){
        categoriesString = BranchesCount?.[0]?.allCategoriesForUserCompany;
      }else{
        categoriesString = BranchesCount?.[0]?.userBranchCategoryType;
      }
  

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
      <StatusBar backgroundColor={'#fff'} barStyle="dark-content" />
      {renderContent()}
    </>
  );
};

export default MyOrders;
