const fs = require("fs");
const pdf = require("pdf-parse");

async function extract() {
  try {
    let data1 = await pdf(
      fs.readFileSync("e:\\\\intership\\\\Case context.pdf"),
    );
    fs.writeFileSync("e:\\\\intership\\\\case_context.txt", data1.text);

    let data2 = await pdf(
      fs.readFileSync("e:\\\\intership\\\\VC Sourcing Assignment.pdf"),
    );
    fs.writeFileSync("e:\\\\intership\\\\assignment.txt", data2.text);

    console.log("Successfully extracted PDFs");
  } catch (e) {
    console.error(e);
  }
}
extract();
