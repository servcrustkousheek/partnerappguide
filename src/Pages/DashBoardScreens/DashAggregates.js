import {View, Text, ImageBackground} from 'react-native';
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { GetDataRequest } from '../../Utils/APIKit';

const DashAggregates = () => {
const {userDetails} = useSelector((state)=>state.Auth)
  const getBranches = async() => {
  
    try {
      const res = await GetDataRequest(`companybranches/getBranches/${userDetails?.["custom:companyId"]}`, null, 'onboard');
      if (res && (res.status === 200 || res.status === 201)) {
        console.log("braches data :: ",res.data);
      } else {
        throw new Error("Unexpected response from server");
      }
    } catch (err) {
      console.error(err?.status);
      //handleApiError(err,err.response.data.error)
    }
  }
  useEffect(()=>{
    console.log("getbranches res :: ",userDetails?.["custom:companyId"]);
    getBranches();
  },[])

  return (
    <>
      <ImageBackground
        source={{uri: 'aggregates'}}
        style={{width: '100%', height: '100%'}}
        resizeMode="stretch">
        <Text>Dashboard</Text>
      </ImageBackground>
    </>
  );
};

export default DashAggregates;
