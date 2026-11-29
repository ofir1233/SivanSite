// Workshop prices, shown on the studio page only.
// null shows "מחיר לפי בקשה". To show a price, write it in quotes, for example: workshop: "220 ₪ למשתתף".
const PRICES = {
  workshop: null,   // מפגש היכרות עם החומר
  course: null,     // סדרת 4 מפגשים
  couples: null,    // אובניים לשניים
  events: null      // אירועים פרטיים
};

document.querySelectorAll("[data-price]").forEach(el => {
  const price = PRICES[el.dataset.price];
  if (price) el.textContent = price;
});
