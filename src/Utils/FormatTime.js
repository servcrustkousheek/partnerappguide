export function formatDateToDDMMYYYY(dateString) {
  const date = new Date(dateString);

  // Extract day, month, and year
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
  const year = date.getFullYear();
  // Extract hours and minutes
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';

  // Convert 24-hour format to 12-hour format
  hours = hours % 12 || 12;
  // Format the date as DD/MM/YYYY hh:mm A
  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
}

// export const convertToIST = utcDateString => {
//   // Ensure the input is treated as UTC by appending 'Z' if missing
//   const utcDate = new Date(utcDateString + 'Z');

//   return utcDate.toLocaleString('en-IN', {
//     timeZone: 'Asia/Kolkata',
//     year: 'numeric',
//     month: '2-digit',
//     day: '2-digit',
//     hour: '2-digit',
//     minute: '2-digit',
//     second: '2-digit',
//     hour12: true, // 12-hour format with AM/PM
//   });
// };


export const convertToIST = (dateString) => {
  const date = new Date(dateString);

  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).replace(',', '');
};


