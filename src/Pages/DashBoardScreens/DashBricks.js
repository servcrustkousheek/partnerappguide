import {View, Text, ImageBackground, Button} from 'react-native';
import React, {useEffect} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {GetDataRequest} from '../../Utils/APIKit';
import {GetBranchesList} from '../../Redux/slices/DashboardSlice';
import Card from '../../Components/Card';
import {useNavigation} from '@react-navigation/native';

const DashAggregates = () => {
  const {userDetails, BranchesCount} = useSelector(state => state.Auth);
  const {branchesList} = useSelector(state => state.Dash);

  const dispatch = useDispatch();
  const navigation = useNavigation();

  useEffect(() => {
    console.log(
      'userdetails data :: ',
      userDetails,
      'Braches cout: ',
      BranchesCount,
    );
    if (BranchesCount !== null) {
      dispatch(
        GetBranchesList(
          `companybranches/getBranches/${userDetails?.['custom:companyId']}`,
          null,
          'onboard',
        ),
      );
    }
  }, []);

  return (
    <ImageBackground
      source={{uri: 'bricksbg'}}
      style={{width: '100%', height: '100%'}}
      resizeMode="stretch">
      <Text>bricks Dashboard</Text>
    </ImageBackground>
  );
};

export default DashAggregates;
