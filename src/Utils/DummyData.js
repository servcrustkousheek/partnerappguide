export const generateDummyVehicleData = (count = 20) => {
  const statuses = ['Active', 'InActive', 'On Trip'];
  const rides = ['On Trip', 'Stationary'];
  const driverNames = [
    'John',
    'Emma',
    'Liam',
    'Olivia',
    'Noah',
    'Sophia',
    'Mason',
    'Ava',
    'Logan',
    'Isabella',
  ];
  const dummyData = [];

  for (let i = 1; i <= count; i++) {
    dummyData.push({
      Vehicle_ID: i,
      Vehicle_Registrant_ID: `TS2${String.fromCharCode(
        65 + (i % 26),
      )}P${Math.floor(10000 + Math.random() * 90000)}`,
      Vehicle_Status: statuses[i % statuses.length],
      Vehicle_ride: rides[i % rides.length],
      Driver_Name: driverNames[i % driverNames.length],
      Vehicle_Image: `https://placehold.co/600x400.png?text=Vehicle+${i}`,
    });
  }

  return dummyData;
};

export function generateDriverObjects(numObjects) {
  const objectsArray = [];

  for (let i = 0; i < numObjects; i++) {
    objectsArray.push({
      number: i + 1, // or any custom number logic
      name: `Name ${i + 1}`, // can be any dynamic name logic
      status: i % 2 === 0 ? 'Active' : 'Inactive', // Example: alternating active and inactive
      image: `https://placehold.co/600x400.png?text=Driver+${i}`, // Example image URL
      callnumber: `+91 800-555-${(1000 + i).toString().slice(1)}`,
    });
  }

  return objectsArray;
}
