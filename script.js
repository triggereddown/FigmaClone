var canvasArea = document.getElementById("canvasArea");
var layerList = document.getElementById("layerList");

var rectBtn = document.getElementById("rectBtn");
var textBtn = document.getElementById("textBtn");
var circleBtn = document.getElementById("circleBtn");

var propWidth = document.getElementById("propWidth");
var propHeight = document.getElementById("propHeight");
var propBg = document.getElementById("propBg");
var propText = document.getElementById("propText");
var propRotate = document.getElementById("propRotate");

var jsonExportBtn = document.getElementById("jsonExportBtn");
var htmlExportBtn = document.getElementById("htmlExportBtn");

var allElements = [];
var selectedAreaItem = null;
var idCounter = 0;

function addElement(type) {
  var el = document.createElement("div");
  el.id = "elem_" + idCounter++;
  el.className = "designItem";
  el.style.left = "50px";
  el.style.top = "50px";
  el.style.zIndex = allElements.length + 1;
  el.dataset.rotate = 0;

  if (type === "rect") {
    el.style.width = "120px";
    el.style.height = "80px";
    el.style.background = "#4da6ff";
  }

  if (type === "text") {
    el.innerText = "Text";
    el.style.width = "100px";
    el.style.height = "40px";
    el.style.display = "flex";
    el.style.alignItems = "center";
    el.style.justifyContent = "center";
  }

  if (type === "circle") {
    el.style.width = "80px";
    el.style.height = "80px";
    el.style.background = "#ff7675";
    el.style.borderRadius = "50%";
  }

  canvasArea.appendChild(el);
  allElements.push(el);

  el.onmousedown = function (e) {
    e.stopPropagation();
    selectElement(el);
    startDrag(e, el);
  };

  refreshLayers();
}

function selectElement(el) {
  if (selectedAreaItem) {
    selectedAreaItem.classList.remove("selected");
    selectedAreaItem
      .querySelectorAll(".resizeHandle,.rotateHandle")
      .forEach((h) => h.remove());
  }

  selectedAreaItem = el;
  el.classList.add("selected");
  addHandles(el);
  updateProps(el);
}

function startDrag(e, el) {
  var sx = e.clientX;
  var sy = e.clientY;
  var sl = el.offsetLeft;
  var st = el.offsetTop;

  document.onmousemove = function (ev) {
    var x = sl + (ev.clientX - sx);
    var y = st + (ev.clientY - sy);

    x = Math.max(0, Math.min(x, canvasArea.clientWidth - el.offsetWidth));
    y = Math.max(0, Math.min(y, canvasArea.clientHeight - el.offsetHeight));

    el.style.left = x + "px";
    el.style.top = y + "px";
  };

  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
  };
}

function addHandles(el) {
  ["tl", "tr", "bl", "br"].forEach((pos) => {
    var h = document.createElement("div");
    h.className = "resizeHandle " + pos;
    el.appendChild(h);

    h.onmousedown = function (e) {
      e.stopPropagation();
      startResize(e, el, pos);
    };
  });

  var r = document.createElement("div");
  r.className = "rotateHandle";
  el.appendChild(r);

  r.onmousedown = function (e) {
    e.stopPropagation();
    startRotate(e, el);
  };
}

function startResize(e, el, pos) {
  var sw = el.offsetWidth;
  var sh = el.offsetHeight;
  var sx = e.clientX;
  var sy = e.clientY;
  var sl = el.offsetLeft;
  var st = el.offsetTop;

  document.onmousemove = function (ev) {
    var dx = ev.clientX - sx;
    var dy = ev.clientY - sy;

    if (pos === "br") {
      el.style.width = Math.max(20, sw + dx) + "px";
      el.style.height = Math.max(20, sh + dy) + "px";
    }
    if (pos === "tl") {
      el.style.width = Math.max(20, sw - dx) + "px";
      el.style.height = Math.max(20, sh - dy) + "px";
      el.style.left = sl + dx + "px";
      el.style.top = st + dy + "px";
    }
  };

  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
  };
}

function startRotate(e, el) {
  var rect = el.getBoundingClientRect();
  var cx = rect.left + rect.width / 2;
  var cy = rect.top + rect.height / 2;

  document.onmousemove = function (ev) {
    var angle = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
    el.dataset.rotate = Math.round(angle);
    el.style.transform = "rotate(" + el.dataset.rotate + "deg)";
    propRotate.value = el.dataset.rotate;
  };

  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
  };
}

function updateProps(el) {
  propWidth.value = el.offsetWidth;
  propHeight.value = el.offsetHeight;
  propBg.value = el.style.background || "#000000";
  propText.value = el.innerText || "";
  propRotate.value = el.dataset.rotate || 0;
}

propWidth.oninput = () =>
  selectedAreaItem && (selectedAreaItem.style.width = propWidth.value + "px");
propHeight.oninput = () =>
  selectedAreaItem && (selectedAreaItem.style.height = propHeight.value + "px");
propBg.oninput = () =>
  selectedAreaItem && (selectedAreaItem.style.background = propBg.value);
propText.oninput = () =>
  selectedAreaItem && (selectedAreaItem.innerText = propText.value);
propRotate.oninput = () => {
  if (!selectedAreaItem) return;
  selectedAreaItem.dataset.rotate = propRotate.value;
  selectedAreaItem.style.transform = "rotate(" + propRotate.value + "deg)";
};

function refreshLayers() {
  layerList.innerHTML = "";

  allElements.sort(function (a, b) {
    return b.style.zIndex - a.style.zIndex;
  });

  for (let i = 0; i < allElements.length; i++) {
    let el = allElements[i];

    let li = document.createElement("li");
    li.className = "layerItem";
    li.innerText = el.id;

    if (selectedAreaItem === el) {
      li.style.background = "#e8f4ff";
    }

    li.onclick = function () {
      selectElement(el);
    };

    let upBtn = document.createElement("button");
    upBtn.innerText = "↑";
    upBtn.onclick = function (e) {
      e.stopPropagation();
      moveLayer(el, "up");
    };

    let downBtn = document.createElement("button");
    downBtn.innerText = "↓";
    downBtn.onclick = function (e) {
      e.stopPropagation();
      moveLayer(el, "down");
    };

    li.appendChild(upBtn);
    li.appendChild(downBtn);
    layerList.appendChild(li);
  }
}

function moveLayer(el, direction) {
  let currentZ = parseInt(el.style.zIndex);

  let targetZ = direction === "up" ? currentZ + 1 : currentZ - 1;

  if (targetZ < 1) return;

  for (let i = 0; i < allElements.length; i++) {
    let other = allElements[i];
    if (parseInt(other.style.zIndex) === targetZ) {
      other.style.zIndex = currentZ;
      break;
    }
  }

  el.style.zIndex = targetZ;
  refreshLayers();
}

jsonExportBtn.onclick = function () {
  download("design.json", JSON.stringify(canvasArea.innerHTML));
};

htmlExportBtn.onclick = function () {
  download("design.html", canvasArea.innerHTML);
};

function download(name, content) {
  var a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content]));
  a.download = name;
  a.click();
}

rectBtn.onclick = () => addElement("rect");
textBtn.onclick = () => addElement("text");
circleBtn.onclick = () => addElement("circle");

var matDabaoBtn = document.getElementById("matDabaoBtn");
var batMusic = document.getElementById("batMusic");

batMusic.pause();
batMusic.currentTime = 0;

matDabaoBtn.onclick = function () {
  if (batMusic.paused) {
    batMusic.play();
    matDabaoBtn.innerText = "Bas Kar Bhai";
  } else {
    batMusic.pause();
    batMusic.currentTime = 0;
    matDabaoBtn.innerText = "Mat Dabao";
  }
};
