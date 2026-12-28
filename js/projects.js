// Add your projects here. Copy one { ... } block for each project.
// image: put the file in the images folder, e.g. "images/shop.jpg"
// link: live website or GitHub address. Leave "" if you don't have one.
const projects = [
  { name: "Project name", about: "What it does and who it is for.", tech: "HTML, CSS, JavaScript", image: "", link: "" },
];

const box = document.getElementById("projects");
projects.forEach(p => {
  const card = document.createElement("article");
  if (p.image) {
    const img = document.createElement("img");
    img.src = p.image;
    img.alt = p.name;
    card.append(img);
  }
  for (const [tag, text] of [["h2", p.name], ["p", p.about], ["p", p.tech]]) {
    const el = document.createElement(tag);
    el.textContent = text;
    card.append(el);
  }
  if (p.link) {
    const a = document.createElement("a");
    a.href = p.link;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "View project";
    card.append(a);
  }
  box.append(card);
});
