// What a visitor can choose for each product.
// Each option: [key, label, [[value, text], ...]]. The first choice is the default unless "start" sets another.
// "only" shows an option just for that style.
const YES_NO = [[true, "Yes"], [false, "No"]];

export const TYPES = [
  { id: "kitchen", name: "Kitchen", finishes: "wood", start: { units: 4 }, options: [
    ["units", "Base units", [[3, "3"], [4, "4"], [5, "5"]]],
    ["counter", "Counter colour", [["black", "Black"], ["white", "White"], ["brown", "Brown"]]],
    ["overhead", "Overhead units", YES_NO], ["chimney", "Chimney space", YES_NO]] },
  { id: "wardrobe", name: "Wardrobe", finishes: "wood", start: { doors: 4, mirror: false }, options: [
    ["doors", "Number of doors", [[2, "2"], [3, "3"], [4, "4"], [5, "5"]]],
    ["loft", "Loft storage", YES_NO], ["mirror", "Mirror on door", YES_NO]] },
  { id: "bed", name: "Bed", finishes: "wood", start: { size: "queen" }, options: [
    ["size", "Bed size", [["single", "Single"], ["queen", "Queen"], ["king", "King"]]],
    ["head", "Headboard", [["panel", "Panelled"], ["plain", "Plain"], ["cushion", "Cushioned"]]],
    ["storage", "Storage drawers", YES_NO]] },
  { id: "living", name: "TV unit", finishes: "wood", start: { size: "medium" }, options: [
    ["size", "Unit size", [["small", "Small"], ["medium", "Medium"], ["large", "Large"]]],
    ["panel", "Back panel", YES_NO], ["shelves", "Side shelves", YES_NO]] },
  { id: "pooja", name: "Pooja unit", finishes: "wood", start: {}, options: [
    ["shape", "Opening", [["arch", "Arched"], ["square", "Square"]]],
    ["doors", "Lattice doors", YES_NO], ["drawers", "Drawers", [[2, "2"], [3, "3"]]]] },
  { id: "study", name: "Study table", finishes: "wood", start: {}, options: [
    ["side", "Drawers on", [["right", "Right"], ["left", "Left"]]],
    ["top", "Above the table", [["open", "Open shelves"], ["closed", "Closed units"], ["none", "Nothing"]]]] },
  { id: "office", name: "Office", finishes: "wood", start: { seats: 3, people: 8 }, options: [
    ["style", "Type", [["desk", "Executive desk"], ["workstation", "Workstations"], ["conference", "Conference table"], ["reception", "Reception counter"]]],
    ["drawers", "Drawers on", [["both", "Both sides"], ["left", "Left"], ["right", "Right"]], "desk"],
    ["seats", "Seats", [[2, "2"], [3, "3"], [4, "4"]], "workstation"],
    ["people", "Seating", [[6, "6"], [8, "8"], [10, "10"], [12, "12"]], "conference"],
    ["front", "Front design", [["panel", "Panelled"], ["plain", "Plain"], ["light", "Light strip"]], "reception"]] },
  { id: "school", name: "School", finishes: "wood", start: { doors: 3 }, options: [
    ["style", "Type", [["bench", "Classroom bench"], ["bookcase", "Library bookcase"], ["kids", "Kids table"]]],
    ["seats", "Students per bench", [[2, "2"], [3, "3"]], "bench"], ["back", "Back rest", YES_NO, "bench"],
    ["doors", "Glass doors", [[2, "2"], [3, "3"], [4, "4"]], "bookcase"]] },
  { id: "chair", name: "Chair", finishes: "chair", finishLabel: "Seat colour", start: {}, options: [
    ["back", "Back", [["cushion", "Cushioned"], ["mesh", "Mesh"]]],
    ["head", "Head rest", YES_NO], ["arms", "Arm rests", YES_NO],
    ["base", "Base", [["black", "Black"], ["chrome", "Chrome"]]]] },
  { id: "steel", name: "Steel", finishes: "steel", finishLabel: "Colour", start: { columns: 3, mirror: false }, options: [
    ["style", "Type", [["locker", "Locker"], ["cabinet", "Glass cabinet"], ["wardrobe", "Wardrobe"]]],
    ["columns", "Locker columns", [[2, "2"], [3, "3"], [4, "4"]], "locker"], ["mirror", "Mirror", YES_NO, "wardrobe"]] },
].map(t => ({
  finishLabel: "Finish",
  ...t,
  start: { ...Object.fromEntries(t.options.map(([key, , choices]) => [key, choices[0][0]])), ...t.start },
}));
