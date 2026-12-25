import type { APIRoute } from "astro";
import PDFDocument from "pdfkit";
import { cvGroups, sharedFirst } from "../data/cv";
import { academicService } from "../data/service";
import supervision from "../data/supervision.json";
import { contactLabel } from "../contact";

const regular = "Times-Roman", bold = "Times-Bold", italic = "Times-Italic";
const ink = "#172532", blue = "#174b78";
const left = 38, width = 536, bottom = 752;
function initials(name: string) {
  const [first, ...rest] = name.split(" ");
  return rest.length ? first[0] + ". " + rest.join(" ").replace(/^Andre /, "A. ") : name;
}

export const GET: APIRoute = async () => {
  const doc = new PDFDocument({ size: "LETTER", margin: 0, bufferPages: true,
    info: { Title: "Han Wang | Curriculum Vitae", Author: "Han Wang" } });
  const chunks: Buffer[] = [];
  const output = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", chunk => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  let y = 32;
  function nextPage() { doc.addPage(); y = 36; }
  function room(h: number) { if (y + h > bottom) nextPage(); }
  function font(face = regular, size = 10.5, color = ink) {
    return doc.font(face).fontSize(size).fillColor(color);
  }
  function line(text: string, face = regular, size = 10.5, right = "") {
    const available = width - (right ? font().widthOfString(right) + 12 : 0);
    const h = font(face, size).heightOfString(text, {width: available}) + 2;
    room(h);
    font(face, size).text(text, left, y, {width: available});
    if (right) font(regular, 10, blue).text(right, left, y, {width, align:"right"});
    y += h;
  }
  function section(title: string) {
    room(72);
    y += 9;
    font(bold, 12, blue).text(title.toUpperCase(), left, y, {width});
    y += 15;
    doc.moveTo(left,y).lineTo(left+width,y).lineWidth(.55).stroke("#9cb2c4");
    y += 6;
  }

  font(regular, 25).text("Han Wang",left,y,{width,align:"center"});
  y += 30;
  font(regular,10.5,blue).text("(+41) 7679-68607   |   " + contactLabel + "   |   hanchwang.github.io",left,y,{width,align:"center"});
  y += 14;
  font(regular,10).text("Physikstrasse 3, 8092 Zürich, Switzerland",left,y,{width,align:"center"});
  y += 13;
  section("Research Interests");
  line("Building safe and intelligent autonomy through certified control and learning.");
  section("Employment");
  line("ETH Zürich",bold,11,"Zürich, Switzerland");
  line("Postdoctoral Researcher",regular,10.5,"Feb. 2025 – Present");
  line("Advisor: Florian Dörfler",italic);
  section("Education");
  line("University of Oxford",bold,11,"Oxford, UK");
  line("Ph.D. in Engineering Science (Control Engineering)",regular,10.5,"Oct. 2020 – Sep. 2024");
  line("Advisors: Antonis Papachristodoulou and Kostas Margellos",italic);
  y += 5;
  line("Shanghai Jiao Tong University",bold,11,"Shanghai, China");
  line("B.S. in Cyber Security",regular,10.5,"Sep. 2016 – July 2020");
  line("Advisor: Jianping He",italic);

  section("Publications");
  line("* Equal contribution",italic,9.5);
  for (const group of cvGroups) {
    for (const [i,{paper:p,number}] of group.papers.entries()) {
      const authors = p.authors?.map((a,j) => initials(a) + (j < 2 && sharedFirst.has(p.id) ? "*" : "")).join(", ");
      const details = [p.venue, p.volume && p.volume + (p.issue ? "(" + p.issue + ")" : ""),
        p.pages?.replace("-", "–"), p.year, p.note].filter(Boolean).join(", ");
      const citation = (authors ? authors + ". " : "") + "“" + p.title + ".” " + details + ".";
      const link = p.links?.doi || p.links?.arxiv || p.links?.pdf || p.links?.url;
      const options = {width:width-35,lineGap:0.25};
      const h = font(regular,10).heightOfString(citation,options);
      const continued = y + h + (i ? 0 : 24) > bottom;
      if (continued) nextPage();
      if (!i || continued) {
        y += 6;
        line(group.label + (i ? " (continued)" : ""),bold,11.5);
        y += 2;
      }
      font(bold,9.5,blue).text(number,left,y,{width:34});
      font(regular,10).text(citation,left+35,y,{...options,link});
      y = doc.y + 4;
    }
  }

  section("Industrial Project Experience");
  line("Optimal control for the particle accelerator",bold,11,"Diamond Light Source Ltd., UK");
  line("Research Associate with Idris Kempf, Paul Goulart and Stephen Duncan",regular,10.5,"May – Sep. 2024");
  section("Mentoring Experience");
  for (const group of supervision.groups) {
    room(72);
    line(group.label,bold,11.5);
    for (const item of group.items) {
      room(56);
      y += 5;
      const collaborators = item.with.map(name => name.replace("Florian Dörfler", "F. Dörfler").replace("Antonis Papachristodoulou", "A. Papachristodoulou")).join(", ");
      line(item.name + ", " + item.role + " (with " + collaborators + ")",bold,10,item.period);
      line(item.project);
      y += 2;
    }
    y += 6;
  }
  const {roles,reviews} = academicService(en => en);
  section("Academic Service");
  for (const item of roles) line(item.role + ", " + item.conference,bold,10.5,"2027");
  for (const {label,venues} of reviews) {
    room(64);
    y += 6;
    line(label,bold);
    line(venues.join(" · "),regular,10);
  }
  section("Professional Memberships");
  line("IEEE Member · IEEE Control Systems Society Member");
  const {count} = doc.bufferedPageRange();
  for (let i=0;i<count;i++) {
    doc.switchToPage(i);
    font(regular,9,"#536779").text("Han Wang   ·   Curriculum Vitae",left,766,{width});
    doc.text((i+1) + " / " + count,left,766,{width,align:"right"});
  }
  doc.end();
  return new Response(new Uint8Array(await output), {headers:{"Content-Type":"application/pdf"}});
};
