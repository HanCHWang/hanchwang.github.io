import { resolve } from "node:path";
import { publicationNotes } from "../data/publications";
import PDFDocument from "pdfkit";
import { cvGroups, sharedFirst, zhLabels } from "../data/cv";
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

export async function renderCV(language: "en" | "zh") {
  const zh = language === "zh";
  const t = (en: string, cn: string) => zh ? cn : en;
  const title = t("Han Wang | Curriculum Vitae", "王汉 | 个人简历");
  const name = t("Han Wang", "王汉");
  const doc = new PDFDocument({ size: "LETTER", margin: 0, bufferPages: true,
    info: { Title: title, Author: name } });
  if (zh) doc.registerFont("WenKai", resolve("src/lib/wenkai-cv.ttf"));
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
  function faceFor(text: string, face: string) {
    return zh && /[一-鿿]/.test(text) ? "WenKai" : face;
  }
  function line(text: string, face = regular, size = 10.5, right = "") {
    face = faceFor(text, face);
    const side = faceFor(right, regular);
    const available = width - (right ? font(side, 10).widthOfString(right) + 12 : 0);
    const h = font(face, size).heightOfString(text, {width: available}) + (zh ? 1 : 2);
    room(h);
    font(face, size).text(text, left, y, {width: available});
    if (right) font(side, 10, blue).text(right, left, y, {width, align:"right"});
    y += h;
  }
  function section(title: string) {
    room(72);
    y += zh ? 7 : 9;
    font(zh ? "WenKai" : bold, zh ? 13 : 12, blue).text(title.toUpperCase(), left, y, {width});
    y += zh ? 18 : 15;
    doc.moveTo(left,y).lineTo(left+width,y).lineWidth(.55).stroke("#9cb2c4");
    y += 6;
  }

  font(zh ? "WenKai" : regular, 25).text(name,left,y,{width,align:"center"});
  y += zh ? 36 : 30;
  font(regular,10.5,blue).text("(+41) 7679-68607   |   " + contactLabel + "   |   hanchwang.github.io",left,y,{width,align:"center"});
  y += 14;
  font(regular,10).text("Physikstrasse 3, 8092 Zürich, Switzerland",left,y,{width,align:"center"});
  y += 13;
  section(t("Research Interests", "研究方向"));
  line(t("Building safe and intelligent autonomy through certified control and learning.", "研究具有可验证安全保障的控制与学习方法，面向智能自主系统。"));
  section(t("Employment", "工作经历"));
  line(t("ETH Zürich", "苏黎世联邦理工学院"),bold,11,t("Zürich, Switzerland", "瑞士苏黎世"));
  line(t("Postdoctoral Researcher", "博士后研究员"),regular,10.5,t("Feb. 2025 – Present", "2025 年 2 月至今"));
  line(t("Advisor: Florian Dörfler", "合作导师：Florian Dörfler"),italic);
  section(t("Education", "教育经历"));
  line(t("University of Oxford", "牛津大学"),bold,11,t("Oxford, UK", "英国牛津"));
  line(t("Ph.D. in Engineering Science (Control Engineering)", "工程科学博士（控制工程方向）"),regular,10.5,t("Oct. 2020 – Sep. 2024", "2020 年 10 月至 2024 年 9 月"));
  line(t("Advisors: Antonis Papachristodoulou and Kostas Margellos", "导师：Antonis Papachristodoulou、Kostas Margellos"),italic);
  y += 5;
  line(t("Shanghai Jiao Tong University", "上海交通大学"),bold,11,t("Shanghai, China", "中国上海"));
  line(t("B.S. in Cyber Security", "信息安全专业学士"),regular,10.5,t("Sep. 2016 – July 2020", "2016 年 9 月至 2020 年 7 月"));
  line(t("Advisor: Jianping He", "导师：何建平"),italic);

  section(t("Publications", "论文与著作"));
  line(t("* Equal contribution", "* 表示同等贡献"),italic,9.5);
  for (const group of cvGroups) {
    for (const [i,{paper:p,number}] of group.papers.entries()) {
      const authors = p.authors?.map((a,j) => initials(a) + (j < 2 && sharedFirst.has(p.id) ? "*" : "")).join(", ");
      // The dissertation heading already identifies the degree type.
      const status = zh && p.note && group.code !== "D" ? publicationNotes[p.note] : undefined;
      const details = [p.venue, p.volume && p.volume + (p.issue ? "(" + p.issue + ")" : ""),
        p.pages?.replace("-", "–"), p.year, zh && p.note && publicationNotes[p.note] ? undefined : p.note].filter(Boolean).join(", ");
      const citation = (authors ? authors + ". " : "") + "“" + p.title + ".” " + details + ".";
      const link = p.links?.doi || p.links?.arxiv || p.links?.pdf || p.links?.url;
      const options = {width:width-35,lineGap:0.25};
      const citationSize = zh ? 9.7 : 10;
      const h = Math.max(font(regular,citationSize).heightOfString(citation,options), status ? 23 : 0);
      const continued = y + h + (i ? 0 : 27) > bottom;
      if (continued) nextPage();
      if (!i || continued) {
        y += 6;
        line(t(group.label, zhLabels[group.code]) + (i ? t(" (continued)", "（续）") : ""),bold,11.5);
        y += 2;
      }
      font(bold,9.5,blue).text(number,left,y,{width:34});
      if (status) {
        font("WenKai",8,blue).text(status,left,y+11,{width:34});
      }
      font(regular,citationSize).text(citation,left+35,y,{...options,link});
      y += h + (zh ? 3 : 4);
    }
  }

  section(t("Industrial Project Experience", "产业合作项目"));
  line(t("Optimal control for the particle accelerator", "粒子加速器的最优控制"),bold,11,t("Diamond Light Source Ltd., UK", "英国钻石光源（Diamond Light Source）"));
  line(t("Research Associate with Idris Kempf, Paul Goulart and Stephen Duncan", "研究助理，合作研究者：Idris Kempf、Paul Goulart、Stephen Duncan"),regular,10.5,t("May – Sep. 2024", "2024 年 5 月至 9 月"));
  section(t("Mentoring Experience", "学生指导"));
  for (const group of supervision.groups) {
    room(72);
    line(t(group.label, group.zh),bold,11.5);
    for (const item of group.items) {
      room(zh ? 44 : 56);
      y += 5;
      const collaborators = item.with.map(name => name.replace("Florian Dörfler", "F. Dörfler").replace("Antonis Papachristodoulou", "A. Papachristodoulou")).join(", ");
      const role = item.role.includes("Master") ? "硕士生" : "访问博士生（帕多瓦大学）";
      const period = item.period.replace(/(Spring|Fall) (\d+)/, (_, season, year) =>
        year + " 年" + (season === "Spring" ? "春季" : "秋季"));
      line(t(item.name + ", " + item.role + " (with " + collaborators + ")",
        item.name + "，" + role + "（共同指导：" + collaborators + "）"),bold,10,t(item.period, period));
      line(t(item.project, item.zh));
      y += 2;
    }
    y += 6;
  }
  const {roles,reviews} = academicService(t);
  section(t("Academic Service", "学术服务"));
  for (const item of roles) line(item.role + t(", ", "，") + item.conference,bold,10.5,"2027");
  for (const {label,venues} of reviews) {
    room(64);
    y += 6;
    line(label,bold);
    line(venues.join(" · "),regular,10);
  }
  section(t("Professional Memberships", "学术组织会员资格"));
  line(t("IEEE Member · IEEE Control Systems Society Member", "IEEE 会员、IEEE 控制系统学会会员"));
  const {count} = doc.bufferedPageRange();
  for (let i=0;i<count;i++) {
    doc.switchToPage(i);
    font(zh ? "WenKai" : regular,9,"#536779").text(t("Han Wang   ·   Curriculum Vitae", "王汉   ·   个人简历"),left,766,{width});
    font(regular,9,"#536779").text((i+1) + " / " + count,left,766,{width,align:"right"});
  }
  doc.end();
  return new Response(new Uint8Array(await output), {headers:{"Content-Type":"application/pdf"}});
}
