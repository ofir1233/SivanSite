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
//   mood:    true marks AI visualization images (not Sivan's work); the site shows a "הדמיה · AI" tag on them.
//
// For now every piece below is an AI visualization with a placeholder name. Before the site goes live, replace
// each one with a real piece of Sivan's: real photos, real name, size and price, and remove `mood: true`.

const PIECES = [
  {
    id: "white-bowl",
    name: "קערת הגשה לבנה",
    cat: "serving",
    collection: "כלי הגשה",
    price: null,
    status: null,
    size: null,
    material: "זיגוג לבן על אבנית בהירה",
    story: "קערה רחבה ונמוכה שמחזיקה מנה שלמה. הזיגוג הלבן נעצר לפני השוליים ומשאיר קו דק של חימר חשוף.",
    images: ["images/atmosphere/pieces/white-bowl.jpg", "images/atmosphere/pieces/white-bowl-detail.jpg"],
    mood: true,
    featured: true
  },
  {
    id: "ash-jar",
    name: "כד אפר",
    cat: "vases",
    collection: "אגרטלים",
    price: null,
    status: null,
    size: null,
    material: "אבנית עם גרגירים, זיגוג אפר",
    story: "כד עגול ושקט, עם זיגוג אפר שמתעבה בקפלים ונעלם בשוליים.",
    images: ["images/atmosphere/pieces/ash-jar.jpg", "images/atmosphere/pieces/ash-jar-detail.jpg"],
    mood: true,
    featured: true
  },
  {
    id: "basalt-vase",
    name: "אגרטל בזלת",
    cat: "vases",
    collection: "אגרטלים",
    price: null,
    status: null,
    size: null,
    material: "חימר כהה, זיגוג מט",
    story: "אגרטל גבוה ודק בגוון בזלת, לענף אחד או לעמוד לבד.",
    images: ["images/atmosphere/pieces/basalt-vase.jpg", "images/atmosphere/pieces/basalt-vase-detail.jpg"],
    mood: true,
    featured: true
  },
  {
    id: "cups",
    name: "סט ספלים",
    cat: "serving",
    collection: "כלי הגשה",
    price: null,
    status: null,
    size: null,
    material: "אבנית בהירה, זיגוג חלבי",
    story: "ספלים בלי ידית, נוחים לכף היד, לקפה של בוקר או לתה של ערב.",
    images: ["images/atmosphere/pieces/cups.jpg"],
    mood: true,
    featured: true
  },
  {
    id: "sand-bowls",
    name: "קערות חול",
    cat: "serving",
    collection: "כלי הגשה",
    price: null,
    status: null,
    size: null,
    material: "אבנית, זיגוג חול וזיגוג פחם",
    story: "סט קערות בגדלים שונים, בגווני החול והאבן של מיתר.",
    images: ["images/atmosphere/pieces/sand-bowls.jpg"],
    mood: true,
    featured: false
  },
  {
    id: "branch-vase",
    name: "אגרטל ענף",
    cat: "vases",
    collection: "אגרטלים",
    price: null,
    status: null,
    size: null,
    material: "אבנית, ללא זיגוג חיצוני",
    story: "צורה רכה עם צוואר צר, שנבנתה לענף יבש אחד.",
    images: ["images/atmosphere/pieces/branch-vase.jpg"],
    mood: true,
    featured: false
  },
  {
    id: "columns",
    name: "עמודים",
    cat: "sculpture",
    collection: "פסלים",
    price: null,
    status: null,
    size: null,
    material: "אבנית בגוונים בהירים וכהים",
    story: "קבוצת צורות גבוהות שעומדות יחד כמו נוף קטן.",
    images: ["images/atmosphere/pieces/columns.jpg"],
    mood: true,
    featured: false
  },
  {
    id: "linen-vase",
    name: "אגרטל קטן על פשתן",
    cat: "vases",
    collection: "אגרטלים",
    price: null,
    status: null,
    size: null,
    material: "אבנית בהירה, זיגוג מט",
    story: "אגרטל קטן לשולחן, לפרח אחד או לעמוד ריק באור החלון.",
    images: ["images/atmosphere/pieces/linen-vase.jpg"],
    mood: true,
    featured: false
  },
  {
    id: "amphora",
    name: "כד גבוה עם ידיות",
    cat: "sculpture",
    collection: "פסלים",
    price: null,
    status: null,
    size: null,
    material: "אבנית, זיגוג כהה שזורם מהשפה",
    story: "כד גבוה בהשראת כלי האגירה הקדומים של הנגב, עם זיגוג שזורם מהשפה ונעצר באמצע הגוף.",
    images: ["images/atmosphere/pieces/amphora.jpg"],
    mood: true,
    featured: false
  }
];

const CATEGORIES = { serving: "כלי הגשה", vases: "אגרטלים", sculpture: "פסלים" };
