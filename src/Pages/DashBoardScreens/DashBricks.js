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
<<<<<<< HEAD
    <ImageBackground
      source={{uri: 'bricksbg'}}
      style={{width: '100%', height: '100%'}}
      resizeMode="stretch">
      <Text>bricks Dashboard</Text>
    </ImageBackground>
=======
    <>
      <ImageBackground
        source={{
          uri: 'https://d3b1cj4ht2fm8t.cloudfront.net/staging/SC-P+V2/Aggregates%20bg.svg',
        }}
        style={{width: '100%', height: '100%'}}>
        <Button
          title="Placed"
          onPress={() =>
            navigation.navigate('placedbricksorders', {name: 'PLACED'})
          }
        />
        <Button
          title="Confirmed"
          onPress={() =>
            navigation.navigate('confirmedbricksorders', {name: 'CONFIRMED'})
          }
        />
        <Button
          title="Dispatch"
          onPress={() =>
            navigation.navigate('dispatchbricksorders', {name: 'DISPATCHED'})
          }
        />
        <Button
          title="Delivery"
          onPress={() =>
            navigation.navigate('deliveredbricksorders', {name: 'DELIVERED'})
          }
        />
        <Button
          title="Called"
          onPress={() =>
            navigation.navigate('cancelledbricksorders', {
              name: 'CANCELLEDBYADMIN',
            })
          }
        />
      </ImageBackground>
    </>
>>>>>>> 5c0d78d (updates on partner app design and functionalities)
  );
};

export default DashAggregates;
