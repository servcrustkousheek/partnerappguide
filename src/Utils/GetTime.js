const getCurrentTime = (date) => {
    const currentDate = new Date(date);
  
    const options = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    };
  
    return (
      getCurrentDate(date) +
      currentDate.toLocaleString("en-US", options).substring(10)
    );
  };
  
  const getCurrentDate = (date) => {
    const today = new Date(date);
    const yyyy = today.getFullYear();
    let mm = today.getMonth() + 1; // Months start at 0!
    let dd = today.getDate();
  
    if (dd < 10) dd = "0" + dd;
    if (mm < 10) mm = "0" + mm;
  
    const formattedToday = dd + "/" + mm + "/" + yyyy;
  
    return formattedToday;
  };
  
  export default getCurrentTime;
  export { getCurrentDate };
  