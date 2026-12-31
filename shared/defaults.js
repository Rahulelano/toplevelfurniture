// Starting text and products. The admin panel saves its changes in MongoDB; anything
// never changed there comes from this file.
const p = path => `/photos/${path}`;

export const CONTENT = {
  shop: {
    name: "Top Level Furniture",
    phones: ["97917 44331", "87781 92374"],
    whatsapp: "97917 44331",
    email: "toplevelfurn@gmail.com",
    hours: "Monday to Saturday, 9:30 AM to 7:00 PM",
    area: "Elgi Nagar Phase 2, Vellalore Road, Coimbatore",
    address: "115B, Elgi Nagar Phase 2, Vellalore Road, Coimbatore, Tamil Nadu 641111",
    footerText: "Custom furniture and interiors for homes, offices, schools and colleges.",
    footerExtra: "",
  },
  seo: {
    title: "Top Level Furniture, Coimbatore | Home, office and school furniture",
    description: "Custom wardrobes, modular kitchens, beds, office, school and steel furniture made in Coimbatore. Call 97917 44331.",
  },
  catalogue: {
    home: "Home interiors",
    commercial: "Commercial",
    all: "All furniture",
    text: "Every piece can be made to your size, colour and material.",
    categories: [
      { id: "kitchen", room: "home", name: "Kitchens", title: "Modular kitchens", img: p("images/interior/5.jpg"), hidden: false },
      { id: "wardrobe", room: "home", name: "Wardrobes", title: "Wardrobes", img: p("images/home/1.jpg"), hidden: false },
      { id: "bed", room: "home", name: "Beds & cots", title: "Beds & cots", img: p("images/home/Cot.jpg"), hidden: false },
      { id: "living", room: "home", name: "Living & TV", title: "Living & TV units", img: p("images/interior/6.jpg"), hidden: false },
      { id: "pooja", room: "home", name: "Pooja units", title: "Pooja units", img: p("uploads/1798448847967-7ea7fea1.jpg"), hidden: false },
      { id: "study", room: "home", name: "Study & shelving", title: "Study & shelving", img: p("images/interior/3.jpg"), hidden: false },
      { id: "office", room: "commercial", name: "Office", title: "Office furniture", img: p("images/hero/slide-1.jpg"), hidden: false },
      { id: "school", room: "commercial", name: "School & college", title: "School & college", img: p("images/school/5.jpg"), hidden: false },
      { id: "chair", room: "commercial", name: "Chairs", title: "Chairs", img: p("uploads/1798173882322-62aa3112.jpg"), hidden: false },
      { id: "steel", room: "commercial", name: "Steel", title: "Steel furniture", img: p("images/steel/cabinet.jpg"), hidden: false },
    ],
  },
  sections: { hero: true, service: true, categories: true, complete: true, explore: true, designer: true, materials: true, steps: true, bulk: true, strip: true, faq: true, visit: true },
  hero: {
    slides: [
      { tab: "Bedrooms", bg: "#4b2a19", img: p("images/factory-precision-bedroom.jpg"), title: "Furniture made for the way you live", text: "Wardrobes, beds and TV units built in Coimbatore to your size, colour and choice of material.", to: "/products", cta: "Browse furniture" },
      { tab: "Kitchens", bg: "#3f4b35", img: p("images/interior/5.jpg"), title: "A kitchen that fits every corner", text: "Modular units planned around your walls, your storage and the way you cook.", to: "/home-interiors?cat=kitchen", cta: "See kitchens" },
      { tab: "Offices", bg: "#22474a", img: p("images/hero/slide-4.jpg"), title: "Workspaces ready for your team", text: "Conference tables, workstations and reception counters in one matching finish.", to: "/commercial?cat=office", cta: "See office furniture" },
      { tab: "Schools", bg: "#8f3f20", img: p("images/school/1.jpg"), title: "Classrooms built for busy days", text: "Tables, chairs, library racks and lab desks for schools and colleges.", to: "/commercial?cat=school", cta: "See school furniture" },
    ],
  },
  home: {
    service: [
      { icon: "badge", title: "25+ years", text: "of furniture making" },
      { icon: "ruler", title: "Made to size", text: "for your room" },
      { icon: "factory", title: "Factory direct", text: "straight from the maker" },
      { icon: "truck", title: "Delivery and fitting", text: "by our own team" },
    ],
    categoriesTitle: "Browse by category",
    complete: {
      title: "Complete interiors for your new home",
      text: "Moving in or renovating? We plan every room together, so the kitchen, wardrobes and living area share one look.",
      ticks: ["Modular kitchen", "Wardrobes and lofts", "TV and living units", "Beds and cots", "Pooja units", "Study and shelving"],
      img1: p("images/interior/6.jpg"), img2: p("uploads/1798448847967-7ea7fea1.jpg"), img3: p("images/home/3.jpg"),
    },
    exploreTitle: "Explore our designs",
    designer: { title: "Design your own furniture", text: "Choose a product, change the look, then send it to us for a quote.", note: "The picture is a guide. Please see real samples before you decide." },
    steps: {
      title: "How to order",
      items: [
        { title: "Tell us what you need", text: "Call, WhatsApp or visit with your room size or a photo." },
        { title: "Choose design and finish", text: "We help you pick the layout, colour, board and fittings." },
        { title: "We build it", text: "Your furniture is cut, assembled and checked in our own factory." },
        { title: "We deliver and fit", text: "Our team sets it up, ready to use." },
      ],
    },
    bulk: {
      title: "Furnishing an office, school or college?",
      text: "Send us your floor plan or seat count. We make matching furniture for the whole place.",
      ticks: ["Workstations", "Conference tables", "Classroom sets", "Library racks", "Chairs", "Lockers and cabinets"],
      img: p("images/school/5.jpg"),
    },
    stripTitle: "Inside homes and offices",
    faq: {
      title: "Common questions",
      text: "Need something else? Ask us directly.",
      items: [
        { title: "Can you make furniture to my size?", text: "Yes. Share your room measurements or a photo, and we plan the piece around them." },
        { title: "Do you take small orders?", text: "Yes. You can order a single study table or furnish a full home, office or school." },
        { title: "How do I get a price?", text: "Send us the size, finish and the design you like. We reply with a quote. The price depends on size and material." },
        { title: "Do you deliver and install?", text: "Yes. Our own team delivers and fits the furniture at your place." },
        { title: "Can I choose the colour and material?", text: "Yes. We help you choose the wood tone, laminate, board and fittings before work begins." },
        { title: "When can I visit?", text: "We are open Monday to Saturday, 9:30 AM to 7:00 PM, at Elgi Nagar Phase 2, Vellalore Road, Coimbatore." },
      ],
    },
    visitTitle: "Visit our factory and showroom",
  },
  materials: {
    title: "Materials and finishes",
    text: "See and feel the samples with us, then choose what suits your room and budget.",
    items: [
      { title: "Wood tones", text: "Teak, walnut and wenge shades for a warm, classic room.", colours: ["#c48a50", "#9a5f33", "#6b412a", "#3e2519"], hidden: false },
      { title: "Plain and gloss laminates", text: "Ivory, maroon, slate and more, in matte or glossy.", colours: ["#f0e9dc", "#8a1f2d", "#5f6d74", "#2f3b36"], hidden: false },
      { title: "Boards and edges", text: "Engineered boards with clean edge-banding on every side.", colours: ["#d9b98f", "#c7a071", "#e7d6bd", "#a57e54"], hidden: false },
      { title: "Handles and fittings", text: "Hinges, drawer slides, locks and handles picked with you.", colours: ["#cfd2d4", "#8d9296", "#b89a5e", "#26282a"], hidden: false },
    ],
    wood: [
      { name: "Teak", colour: "#b8743c", grain: true, hidden: false },
      { name: "Walnut", colour: "#7a4a2f", grain: true, hidden: false },
      { name: "Wenge", colour: "#4d3024", grain: true, hidden: false },
      { name: "Maroon", colour: "#7f1a28", grain: false, hidden: false },
      { name: "Ivory", colour: "#efe8da", grain: false, hidden: false },
      { name: "Slate", colour: "#5d6970", grain: false, hidden: false },
    ],
    chair: [
      { name: "Black", colour: "#34383b", hidden: false }, { name: "Blue", colour: "#1f5fae", hidden: false }, { name: "Navy", colour: "#27335c", hidden: false },
      { name: "Red", colour: "#c0262d", hidden: false }, { name: "Grey", colour: "#80878b", hidden: false }, { name: "Brown", colour: "#6d4630", hidden: false },
    ],
    steel: [
      { name: "Slate blue", colour: "#5c7183", hidden: false }, { name: "Light grey", colour: "#b3b9bc", hidden: false },
      { name: "Ivory", colour: "#ebe4d5", hidden: false }, { name: "Dark grey", colour: "#4a5258", hidden: false },
    ],
  },
  about: {
    title: "Making furniture in Coimbatore for over 25 years",
    lead: "We began as a wooden furniture workshop. Today we plan, build and install complete interiors for homes, offices, schools and colleges across South India, from our own 4,000 sq ft factory.",
    img: p("images/hero/slide-1.jpg"),
    stepsTitle: "How we work",
    steps: [
      { title: "1. Talk and choose", text: "Share your measurements. We help you pick the wood tone, laminate, board and fittings." },
      { title: "2. Make", text: "We cut, laminate, edge-band and assemble in our own unit." },
      { title: "3. Check", text: "Joints, hinges, drawer slides and surfaces are checked by hand." },
      { title: "4. Deliver and fit", text: "Our team brings it to you and sets it up, ready to use." },
    ],
    valuesTitle: "What you can expect",
    valuesImg: p("images/principles/01-materials.jpg"),
    values: [
      { title: "Honest materials", text: "We tell you exactly which board, wood and hardware goes into your furniture." },
      { title: "Fair pricing", text: "You deal with the maker directly and get a clear quote before work starts." },
      { title: "Strong build", text: "Clean joints and solid balance, for furniture that is used every day." },
      { title: "Care on site", text: "Our own people handle transport and installation." },
    ],
  },
  contact: {
    title: "Get a quote or visit us",
    text: "Tell us what you need, from one study table to a full office.",
    formTitle: "Send an enquiry",
    needs: ["Modular kitchen", "Wardrobe", "Bed or cot", "Living or TV unit", "Pooja unit", "Office furniture", "School and college furniture", "Chairs", "Steel furniture", "Something custom"],
    thanks: "Thank you. We have your enquiry and will contact you soon.",
  },
  product: {
    details: [
      { title: "Size", text: "Made to your measurements" },
      { title: "Colour", text: "Choose from laminate and wood finishes" },
      { title: "Material", text: "Picked with you to suit use and budget" },
      { title: "Delivery", text: "Delivered and installed by our own team" },
      { title: "Price", text: "Quoted after we know your size and finish" },
    ],
    readyDetails: [
      { title: "Options", text: "Ask us which colours and models are ready" },
      { title: "Delivery", text: "Delivered and installed by our own team" },
      { title: "Price", text: "Quoted after we know your size and finish" },
    ],
  },
};

export const slug = text => String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Fills anything missing from saved content with the starting text
export function withDefaults(saved, base = CONTENT) {
  if (saved === undefined || saved === null) return base;
  if (Array.isArray(base) || typeof base !== "object") return saved;
  return Object.fromEntries(Object.keys(base).map(k => [k, withDefaults(saved[k], base[k])]));
}

const STRIP = ["glass-partition", "parallel-kitchen", "home-study-with-overhead-storage", "wardrobe-with-display-niche", "reception-and-front-counter", "ivory-and-maroon-kitchen", "full-height-display-shelving", "staff-workstation-row", "light-grain-corner-kitchen"];

// [category, name, short description, photo]
const START = [

    ["kitchen","Teak-finish modular kitchen","Wall-to-wall base and overhead units in a warm teak finish.","images/interior/5.jpg"],
    ["wardrobe","Floor-to-ceiling wardrobe","Full-height wardrobe with loft storage and open corner shelves.","images/home/1.jpg"],
    ["living","Bedroom TV wall and storage","TV panel, lofts and storage planned as one matching set.","images/interior/6.jpg"],
    ["bed","Panelled wooden cot","Dark wood cot with a panelled headboard and side rails.","images/home/Cot.jpg"],
    ["kitchen","Maroon gloss kitchen","Glossy maroon and white units with steel handles.","images/home/7.jpg"],
    ["pooja","Pooja room with carved doors","Lattice-cut folding doors around a lit pooja niche.","uploads/1798448847967-7ea7fea1.jpg"],
    ["wardrobe","White and teak wardrobe with mirror","Two-tone wardrobe with a dressing mirror and drawers.","images/home/3.jpg"],
    ["kitchen","Parallel kitchen","Light wood units on both sides with a dark counter.","uploads/1798513149784-29edd148.jpg"],
    ["bed","Low platform bed","Teak-tone bed with a wide headboard and matching side table.","images/home/cot_a.jpg"],
    ["study","Home study with overhead storage","Desk, drawers and wall units fitted into one corner.","images/interior/3.jpg"],
    ["kitchen","Ivory and maroon kitchen","Ivory base units, maroon overheads and a black counter.","uploads/1798513180067-62c62f16.jpg"],
    ["wardrobe","Wardrobe with inner drawers","Shelves, hanging space and lockable drawers inside.","images/home/2.jpg"],
    ["living","Glass partition","Black-framed glass partition that divides without blocking light.","images/interior/1.jpg"],
    ["kitchen","Light grain corner kitchen","Drawer-led corner kitchen in pale and dark wood grain.","uploads/1798513744512-fd467e01.jpg"],
    ["pooja","Pooja shelf and cabinet","Wall shelves above a closed cabinet with drawers.","uploads/1798513817052-12d9764b.jpg"],
    ["study","Full-height display shelving","Open racks for books, files or display.","images/interior/2.jpg"],
    ["wardrobe","Dark wood wardrobe","Six-door wardrobe with loft in a deep brown finish.","uploads/1798523719424-905b977b.jpg"],
    ["kitchen","Maroon overhead units","Overhead cabinets fitted around the chimney.","uploads/1798524013492-7f1b7433.jpg"],
    ["wardrobe","Wardrobe with display niche","Full-height doors with an open niche on one side.","uploads/1798523835070-fb19b6d3.jpg"],


    ["office","L-shaped executive desk","Large executive table with a side unit and lockable storage.","images/hero/slide-1.jpg"],
    ["office","U-shaped conference table","Conference seating for a full team around one table.","images/hero/slide-4.jpg"],
    ["school","Classroom tables and chairs","Round tables and bright chairs for young children.","images/school/1.jpg"],
    ["office","Workstation desk with drawers","White desk with keyboard tray, drawer and cupboard.","images/office/1.jpg"],
    ["chair","High-back leather-look chair","Padded executive chair with curved arms.","uploads/1798173882322-62aa3112.jpg"],
    ["steel","Six-door steel locker","Ventilated locker with a separate lock for each door.","images/steel/locker.jpg"],
    ["school","Computer lab cubicles","A row of partitioned desks for labs and reading rooms.","images/school/2.jpg"],
    ["office","Reception and front counter","Long front counter with matching panel detail.","images/interior/4.jpg"],
    ["chair","Mesh-back office chair","Breathable mesh back with fixed arms.","uploads/1798178356983-52fc06fa.jpg"],
    ["school","Library bookcases","Glass-door bookcases for libraries and staff rooms.","images/school/5.jpg"],
    ["office","Curved desk workstation","Desk with curved front, drawers and cable opening.","images/hero/slide-3.jpg"],
    ["steel","Glass-door steel cabinet","Glass doors above, closed file storage below.","images/steel/cabinet.jpg"],
    ["chair","Executive chair with wood arms","Chrome base with polished wooden armrests.","uploads/1798174064223-a0537d71.jpg"],
    ["office","Staff workstation row","Dark wood workstations with a raised front shelf.","images/office/4.jpg"],
    ["school","School doors and storage","Classroom doors and glass cabinets fitted on site.","uploads/1798525243034-0b2dbcda.jpg"],
    ["chair","Red task chair","Fabric task chair with loop arms.","uploads/1798178413428-d6e631ab.jpg"],
    ["steel","Two-door steel wardrobe","Tall steel wardrobe with long handles.","images/steel/wardrobe.jpg"],
    ["office","Four-drawer office table","Compact table with keyboard tray and side drawers.","images/office/2.jpg"],
    ["chair","Blue task chair","Fabric seat and back with adjustable height.","uploads/1798178380108-bfe78a0c.jpg"],
    ["school","Curved partition workstations","Joined desks with rounded partitions.","images/school/3.jpg"],
    ["chair","Mesh chair with adjustable arms","Mesh back, cushioned seat and adjustable arms.","uploads/1798178316780-6894a137.jpg"],
    ["office","Executive table with side unit","White top, teak-tone body and side storage.","images/office/3.jpg"],
    ["chair","Navy chair with chrome base","High back, loop arms and a chrome base.","uploads/1798174111429-b7974daa.jpg"],
    ["chair","Black fabric manager chair","Slim high back with adjustable arms.","uploads/1798174089232-49493a55.jpg"],
    ["chair","Blue cushioned chair","Stitched back with curved arms.","uploads/1798174131686-f4f9ff25.jpg"],
    ["chair","Padded executive chair","Deep cushioning and a wide seat.","uploads/1798174042711-49e89880.jpg"]

];

export const PRODUCTS = START.map(([cat, name, text, img]) => ({ id: slug(name), cat, name, text, img: p(img), hidden: false, strip: STRIP.includes(slug(name)) }));
