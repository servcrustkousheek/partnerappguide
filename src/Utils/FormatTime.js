export default function formatDateTime() {
  const now = new Date();
  const randomMinutes = Math.floor(Math.random() * 60); // Random minute between 0 and 59
  const randomHour = Math.floor(Math.random() * 12) + 1; // Random hour between 1 and 12
  const ampm = randomHour >= 12 ? 'pm' : 'am';

  now.setHours(randomHour); // Set random hour
  now.setMinutes(randomMinutes); // Set random minute

  const month = now.toLocaleString('default', {month: 'short'});
  const day = now.getDate();
  const year = now.getFullYear();

  return `${month} ${day}, ${randomHour}:${
    randomMinutes < 10 ? '0' + randomMinutes : randomMinutes
  } ${ampm}`;
}
