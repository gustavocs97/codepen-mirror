// -------- tabela de estilos de comentário --------
const commentStyles = {
  hash  : { type: "line",  prefix: "#"                     },
  slash : { type: "line",  prefix: "//"                    },
  sql   : { type: "line",  prefix: "--"                    },
  html  : { type: "block", open : "<!--",  close: "-->"    },
  jsx   : { type: "block", open : "{/*",   close: "*/}"    },
  liquid: { type: "block", open : "{% comment %}", close: "{% endcomment %}" }
};

// -------- fallback ASCII map (5 linhas) -----------
const fallbackMap = {
  A:[" ██  ","█  █ ","████ ","█  █ ","█  █ "],
  B:["███  ","█  █ ","███  ","█  █ ","███  "],
  C:[" ███ ","█    ","█    ","█    "," ███ "],
  D:["███  ","█  █ ","█  █ ","█  █ ","███  "],
  E:["████ ","█    ","███  ","█    ","████ "],
  F:["████ ","█    ","███  ","█    ","█    "],
  G:[" ███ ","█    ","█ ██ ","█  █ "," ███ "],
  H:["█  █ ","█  █ ","████ ","█  █ ","█  █ "],
  I:["███ "," █  "," █  "," █  ","███ "],
  J:["  ██ ","   █ ","   █ ","█  █ "," ██  "],
  K:["█  █ ","█ █  ","██   ","█ █  ","█  █ "],
  L:["█    ","█    ","█    ","█    ","████ "],
  M:["█   █","██ ██","█ █ █","█   █","█   █"],
  N:["█   █","██  █","█ █ █","█  ██","█   █"],
  O:[" ███ ","█   █","█   █","█   █"," ███ "],
  P:["███  ","█  █ ","███  ","█    ","█    "],
  Q:[" ███ ","█   █","█   █","█  ██"," ████"],
  R:["███  ","█  █ ","███  ","█ █  ","█  █ "],
  S:[" ███ ","█    "," ███ ","    █","███  "],
  T:["█████","  █  ","  █  ","  █  ","  █  "],
  U:["█   █","█   █","█   █","█   █"," ███ "],
  V:["█   █","█   █","█   █"," █ █ ","  █  "],
  W:["█   █","█   █","█ █ █","██ ██","█   █"],
  X:["█   █"," █ █ ","  █  "," █ █ ","█   █"],
  Y:["█   █"," █ █ ","  █  ","  █  ","  █  "],
  Z:["█████","   █ ","  █  "," █   ","█████"],
  " ":["     ","     ","     ","     ","     "]
};

// util: converte texto para linhas ASCII usando figlet ou fallback
function renderAscii(text, font) {
  text = text.toUpperCase();
  try {
    // pode lançar erro para caracteres sem suporte
    return figlet.textSync(text, { font, horizontalLayout: "full" }).split("\n");
  } catch {
    // fallback manual — 5 linhas fixas
    const lines = ["", "", "", "", ""];
    for (const ch of text) {
      const glyph = fallbackMap[ch] || fallbackMap[" "];
      glyph.forEach((l, i) => (lines[i] += l + " "));
    }
    return lines;
  }
}

// util: aplica estilo de comentário (line | block)
function wrapWithComment(lines, styleId) {
  const style = commentStyles[styleId];
  if (!style) return lines.join("\n");

  if (style.type === "line") {
    return lines.map(l => `${style.prefix} ${l}`).join("\n");
  }
  // block
  return `${style.open}\n${lines.join("\n")}\n${style.close}`;
}

// -------- evento principal -----------
document.getElementById("btn-generate").addEventListener("click", () => {
  const text         = document.getElementById("input-text").value || " ";
  const styleId      = document.getElementById("comment-style").value;
  const font         = document.getElementById("figlet-font").value;

  const asciiLines   = renderAscii(text, font);
  const commented    = wrapWithComment(asciiLines, styleId);

  document.getElementById("output").textContent = commented;
});

// -------- carrega lista de fontes figlet extra ----------
figlet.fonts((err, fonts) => {
  if (err) return;
  const select = document.getElementById("figlet-font");
  ["Cybermedium","3-D","DOS Rebel"].forEach(f => {
    if (fonts.includes(f)) {
      const opt = document.createElement("option");
      opt.value = opt.innerText = f;
      select.appendChild(opt);
    }
  });
});
