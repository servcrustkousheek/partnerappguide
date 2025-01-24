import { View, Text, ImageBackground } from 'react-native';
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetDataRequest } from '../../Utils/APIKit';
import { GetBranchesList } from '../../Redux/slices/DashboardSlice';


const DashAggregates = () => {
  const { userDetails,BranchesCount } = useSelector((state) => state.Auth)
  const {branchesList} = useSelector((state)=>state.Dash)

  const dispatch = useDispatch()
 
  useEffect(() => {
    console.log("userdetails data :: ",userDetails,"Braches cout: ",BranchesCount)
   
    if(BranchesCount !== null){
      dispatch(GetBranchesList(`companybranches/getBranches/${userDetails?.["custom:companyId"]}`, null, 'onboard'))
      console.log("getbranches res :: ", branchesList);
    }
   
  }, [])

  return (
    <>
      <ImageBackground
        source={{ uri: 'aggregates' }}
        style={{ width: '100%', height: '100%' }}
        resizeMode="stretch">
        <Text>Dashboard</Text>
      </ImageBackground>
    </>
  );
};

export default DashAggregates;
