// Describes the edit forms. Each part matches a part of CONTENT in shared/defaults.js.
const line = (k, label, more) => ({ k, label, type: "line", ...more });
const area = (k, label) => ({ k, label, type: "area" });
const photo = (k, label) => ({ k, label, type: "photo" });
const colour = (k, label) => ({ k, label, type: "colour" });
const show = { k: "hidden", label: "Show on website", type: "show" };
const list = (k, label, one, blank, fields) => ({ k, label, type: "list", one, blank, fields });
const lines = (k, label) => ({ k, label, type: "lines" });
const group = (k, label, fields) => ({ k, label, type: "group", fields });
const pairs = (k, label, one, a = "Heading", b = "Text") => list(k, label, one, { title: "", text: "" }, [line("title", a), area("text", b)]);
const finish = (k, label, grain) => list(k, label, "colour", { name: "", colour: "#9a6a3f", ...(grain && { grain: false }), hidden: false }, [line("name", "Name"), colour("colour", "Colour"), ...(grain ? [{ k: "grain", label: "Wood grain", type: "yes" }] : []), show]);

export const PARTS = {
  sections: { title: "Show or hide home page sections", hint: "Untick a section to hide it from the home page.", fields: [
    ["hero", "Top photo slider"], ["service", "Service strip (25+ years, made to size)"], ["categories", "Category photos"], ["complete", "Complete interiors"], ["explore", "Explore our designs"], ["designer", "Design your own furniture (also hides its page and links)"],
    ["materials", "Materials and colours"], ["steps", "How to order"], ["bulk", "Office and school banner"], ["strip", "Photo strip"], ["faq", "Common questions"], ["visit", "Visit us and map"],
  ].map(([k, label]) => ({ k, label, type: "yes" })) },
  hero: { title: "Top photo slider", fields: [list("slides", "Slides", "slide", { tab: "", bg: "#4b2a19", img: "", title: "", text: "", to: "/products", cta: "See more" }, [line("tab", "Short name"), line("title", "Heading"), area("text", "Text"), photo("img", "Photo"), colour("bg", "Background colour"), line("cta", "Button text"), { k: "to", label: "Button opens", type: "page" }])] },
  home: { title: "Home page text", fields: [
    list("service", "Service strip", "point", { icon: "badge", title: "", text: "" }, [{ k: "icon", label: "Icon", type: "icon" }, line("title", "Heading"), line("text", "Text")]),
    line("categoriesTitle", "Category section heading"),
    group("complete", "Complete interiors", [line("title", "Heading"), area("text", "Text"), lines("ticks", "Points"), photo("img1", "Large photo"), photo("img2", "Small photo 1"), photo("img3", "Small photo 2")]),
    line("exploreTitle", "Explore section heading"),
    group("designer", "Design your own", [line("title", "Heading"), area("text", "Text"), area("note", "Small note")]),
    group("steps", "How to order", [line("title", "Heading"), pairs("items", "Steps", "step")]),
    group("bulk", "Office and school banner", [line("title", "Heading"), area("text", "Text"), lines("ticks", "Points"), photo("img", "Photo")]),
    line("stripTitle", "Photo strip heading"),
    group("faq", "Common questions", [line("title", "Heading"), area("text", "Text"), pairs("items", "Questions", "question", "Question", "Answer")]),
    line("visitTitle", "Visit section heading")] },
  catalogue: { title: "Categories", hint: "Hiding a category also hides its products.", fields: [
    list("categories", "Categories", "category", { id: "", room: "home", name: "", title: "", img: "", hidden: false }, [line("name", "Menu name"), line("title", "Page heading"), { k: "room", label: "Group", type: "room" }, photo("img", "Photo"), show]),
    line("home", "First group name"), line("commercial", "Second group name"), line("all", "All products heading"), area("text", "Text under the heading")] },
  about: { title: "About page", fields: [line("title", "Heading"), area("lead", "Text"), photo("img", "Top photo"), line("stepsTitle", "Steps heading"), pairs("steps", "Steps", "step"), line("valuesTitle", "Promises heading"), pairs("values", "Promises", "promise"), photo("valuesImg", "Second photo")] },
  contact: { title: "Contact page", fields: [line("title", "Heading"), area("text", "Text"), line("formTitle", "Form heading"), lines("needs", "Choices in “What do you need?”"), area("thanks", "Message after sending")] },
  product: { title: "Product page details", fields: [pairs("details", "Made-to-order products", "row", "Label"), pairs("readyDetails", "Chairs and steel products", "row", "Label")] },
  seo: { title: "Google title and description", hint: "What people see in Google results.", fields: [line("title", "Title"), area("description", "Description")] },
  materials: { title: "Materials and colours", fields: [line("title", "Heading"), area("text", "Text"),
    list("items", "Materials on the home page", "material", { title: "", text: "", colours: ["#c48a50"], hidden: false }, [line("title", "Name"), area("text", "Text"), { k: "colours", label: "Colours", type: "colours" }, show]),
    finish("wood", "Design tool: wood colours", true), finish("chair", "Design tool: chair colours"), finish("steel", "Design tool: steel colours")] },
  shop: { title: "Shop details and footer", hint: "Used in the header, footer, contact page and every Call or WhatsApp button.", fields: [line("name", "Shop name"), lines("phones", "Phone numbers (the first is used on Call buttons)"), line("whatsapp", "WhatsApp number"), line("email", "Email"), area("address", "Full address"), line("area", "Short address (top bar)"), line("hours", "Opening hours"), area("footerText", "Footer text under the logo"), line("footerExtra", "Extra line at the bottom of the footer")] },
};
export const PAGES = ["sections", "hero", "home", "catalogue", "about", "contact", "product", "seo"];
