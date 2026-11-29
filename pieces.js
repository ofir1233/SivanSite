// The collection. Each piece is one entry; the collection page, the home page and the piece page all read from here.
//
// How to add a piece: copy one entry, give it a new id (English letters and dashes, it becomes the page address),
// and fill the fields. Leave a field as null when you don't have it yet and the page simply leaves that line out.
//
//   price:   "3,800 ₪"            (number, space, ₪ after it; null = no price line, the button asks for details)
//   status:  "יצירה יחידה" / "מהדורה של 6" / null
//   sold:    true keeps the piece in the grid with the label "נמכרה" and a link to commissions
//   images:  first image is the card; the rest show on the piece page. Use real photos of Sivan's work only.
//   cat:     serving / vases / sculpture  (the filters on the collection page)
//   featured: true shows it on the home page (up to 4)
//
// The pieces below are built from the studio photos that exist today. Names, sizes and prices are to be confirmed
// by Sivan, and the images are replaced after the product photo day.

const PIECES = [
  {
    id: "sea-plates",
    name: "צלחות הגשה בזיגוג ים",
    cat: "serving",
    collection: "כלי הגשה",
    price: null,
    status: null,
    size: null,
    material: "אבנית, זיגוג בגוני ים וחרדל",
    story: "צלחות שנזרקו על האובניים ונפתחו לצורה אובלית ביד. הזיגוג נאסף בשוליים ומשאיר את גוף החימר חשוף בקצה, כך שכל צלחת יוצאת אחרת.",
    images: ["images/work/sea-plates.jpg", "images/studio/plates.jpg"],
    featured: true
  },
  {
    id: "deep-blue-bowls",
    name: "קערות עמוקות בזיגוג כחול",
    cat: "serving",
    collection: "כלי הגשה",
    price: null,
    status: null,
    size: null,
    material: "אבנית, זיגוג כחול עמוק",
    story: "קערות שמחזיקות מנה שלמה. החוץ נשאר בגוון החימר, והפנים מזוגג בכחול שמתעבה בתחתית.",
    images: ["images/work/blue-bowls.jpg", "images/studio/plates.jpg"],
    featured: true
  },
  {
    id: "white-vases",
    name: "אגרטלים לבנים",
    cat: "vases",
    collection: "אגרטלים",
    price: null,
    status: null,
    size: null,
    material: "חימר לבן, ללא זיגוג חיצוני",
    story: "צורות רכות עם פתח בגוף הכלי, שנבנו מכמה חלקים שנזרקו על האובניים וחוברו יחד.",
    images: ["images/work/white-vases.jpg", "images/studio/shelves.jpg"],
    featured: true
  },
  {
    id: "white-bowls",
    name: "סט קערות לבנות",
    cat: "serving",
    collection: "כלי הגשה",
    price: null,
    status: null,
    size: null,
    material: "אבנית בהירה, זיגוג לבן",
    story: "קערות יומיומיות לשולחן, בגוון לבן חם שמשאיר את האוכל במרכז.",
    images: ["images/work/white-bowls.jpg", "images/studio/shelves.jpg"],
    featured: true
  },
  {
    id: "figurines",
    name: "פסלונים מחימר",
    cat: "sculpture",
    collection: "פסלים",
    price: null,
    status: null,
    size: null,
    material: "חימר, לפני שריפה",
    story: "דמויות של בעלי החיים שמסביב לסטודיו במיתר, מפוסלות ביד. בתמונה הן עוד מחכות לשריפה בתנור.",
    images: ["images/studio/figurines.jpg"],
    featured: false
  }
];

const CATEGORIES = { serving: "כלי הגשה", vases: "אגרטלים", sculpture: "פסלים" };
