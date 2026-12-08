// Canonical existing free tool routes; no authentication or billing dependency.
export const freeTools = Object.freeze([
  {
    "id": "qr",
    "title": "QR Code Generator",
    "href": "/browser-tools.html#qr"
  },
  {
    "id": "whatsapp",
    "title": "WhatsApp Link Generator",
    "href": "/browser-tools.html#whatsapp"
  },
  {
    "id": "invoice",
    "title": "Invoice Generator",
    "href": "/browser-tools.html#invoice"
  },
  {
    "id": "image",
    "title": "Image Resizer",
    "href": "/browser-tools.html#image"
  },
  {
    "id": "word-counter",
    "title": "Word Counter",
    "href": "/word-counter.html"
  },
  {
    "id": "case-converter",
    "title": "Case Converter",
    "href": "/case-converter.html"
  },
  {
    "id": "json-formatter",
    "title": "JSON Formatter",
    "href": "/json-formatter.html"
  },
  {
    "id": "password-generator",
    "title": "Password Generator",
    "href": "/password-generator.html"
  },
  {
    "id": "percentage-calculator",
    "title": "Percentage Calculator",
    "href": "/percentage-calculator.html"
  },
  {
    "id": "tip-calculator",
    "title": "Tip Calculator",
    "href": "/tip-calculator.html"
  },
  {
    "id": "age-calculator",
    "title": "Age Calculator",
    "href": "/age-calculator.html"
  },
  {
    "id": "unit-converter",
    "title": "Unit Converter",
    "href": "/unit-converter.html"
  }
].map(Object.freeze));
export function findFreeTool(id) { return freeTools.find(tool => tool.id === id) || freeTools[0]; }
