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
  var id = "elem_" + idCounter++;

  el.id = id;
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
    el.innerText = "Text Box";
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

  allElements.push({
    id: id,
    type: type,
    zIndex: parseInt(el.style.zIndex),
    rotate: 0,
  });

  el.addEventListener("mousedown", function (e) {
    e.stopPropagation();
    selectElement(el);
    startDrag(e, el);
  });

  refreshLayers();
}

function selectElement(el) {
  if (selectedAreaItem) {
    selectedAreaItem.classList.remove("selected");
    removeHandles(selectedAreaItem);
  }

  selectedAreaItem = el;
  el.classList.add("selected");
  addHandles(el);
  updateProps(el);
  refreshLayers();
}

canvasArea.addEventListener("mousedown", function (e) {
  if (e.target === canvasArea && selectedAreaItem) {
    selectedAreaItem.classList.remove("selected");
    removeHandles(selectedAreaItem);
    selectedAreaItem = null;
    refreshLayers();
  }
});

function startDrag(e, el) {
  var sx = e.clientX;
  var sy = e.clientY;
  var sl = el.offsetLeft;
  var st = el.offsetTop;

  function move(ev) {
    var nx = sl + (ev.clientX - sx);
    var ny = st + (ev.clientY - sy);

    nx = Math.max(0, Math.min(nx, canvasArea.clientWidth - el.offsetWidth));
    ny = Math.max(0, Math.min(ny, canvasArea.clientHeight - el.offsetHeight));

    el.style.left = nx + "px";
    el.style.top = ny + "px";
  }

  function stop() {
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", stop);
    saveToLocal();
  }

  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", stop);
}

function addHandles(el) {
  ["tl", "tr", "bl", "br"].forEach(function (pos) {
    var h = document.createElement("div");
    h.className = "resizeHandle " + pos;
    el.appendChild(h);
    h.addEventListener("mousedown", function (e) {
      e.stopPropagation();
      startResize(e, el, pos);
    });
  });

  var rh = document.createElement("div");
  rh.className = "rotateHandle";
  el.appendChild(rh);
  rh.addEventListener("mousedown", function (e) {
    e.stopPropagation();
    startRotate(e, el);
  });
}

function removeHandles(el) {
  el.querySelectorAll(".resizeHandle, .rotateHandle").forEach((h) =>
    h.remove(),
  );
}

function startResize(e, el, pos) {
  var sw = el.offsetWidth;
  var sh = el.offsetHeight;
  var sx = e.clientX;
  var sy = e.clientY;
  var sl = el.offsetLeft;
  var st = el.offsetTop;

  function move(ev) {
    var dx = ev.clientX - sx;
    var dy = ev.clientY - sy;

    if (pos === "br") {
      el.style.width = Math.max(20, sw + dx) + "px";
      el.style.height = Math.max(20, sh + dy) + "px";
    }
    if (pos === "bl") {
      el.style.width = Math.max(20, sw - dx) + "px";
      el.style.left = sl + dx + "px";
      el.style.height = Math.max(20, sh + dy) + "px";
    }
    if (pos === "tr") {
      el.style.height = Math.max(20, sh - dy) + "px";
      el.style.top = st + dy + "px";
      el.style.width = Math.max(20, sw + dx) + "px";
    }
    if (pos === "tl") {
      el.style.width = Math.max(20, sw - dx) + "px";
      el.style.height = Math.max(20, sh - dy) + "px";
      el.style.left = sl + dx + "px";
      el.style.top = st + dy + "px";
    }
    updateProps(el);
  }

  function stop() {
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", stop);
    saveToLocal();
  }

  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", stop);
}

function startRotate(e, el) {
  var rect = el.getBoundingClientRect();
  var cx = rect.left + rect.width / 2;
  var cy = rect.top + rect.height / 2;

  function move(ev) {
    var angle =
      (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;
    el.dataset.rotate = Math.round(angle);
    el.style.transform = "rotate(" + el.dataset.rotate + "deg)";
    propRotate.value = el.dataset.rotate;
  }

  function stop() {
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", stop);
    saveToLocal();
  }

  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", stop);
}

function refreshLayers() {
  layerList.innerHTML = "";
  allElements.sort((a, b) => b.zIndex - a.zIndex);

  allElements.forEach(function (obj, index) {
    var li = document.createElement("li");
    li.className = "layerItem";
    li.innerText = obj.id;

    if (selectedAreaItem && selectedAreaItem.id === obj.id) {
      li.style.background = "#e8f4ff";
      li.style.border = "1px solid #18a0fb";
    }

    li.onclick = function () {
      selectElement(document.getElementById(obj.id));
    };

    var up = document.createElement("button");
    up.innerText = "↑";
    up.onclick = function (e) {
      e.stopPropagation();
      moveLayer(index, -1);
    };

    var down = document.createElement("button");
    down.innerText = "↓";
    down.onclick = function (e) {
      e.stopPropagation();
      moveLayer(index, 1);
    };

    li.appendChild(up);
    li.appendChild(down);
    layerList.appendChild(li);
  });
}

function moveLayer(index, dir) {
  var target = index + dir;
  if (target < 0 || target >= allElements.length) return;

  var temp = allElements[index];
  allElements[index] = allElements[target];
  allElements[target] = temp;

  allElements.forEach((obj, i) => {
    var z = allElements.length - i;
    obj.zIndex = z;
    document.getElementById(obj.id).style.zIndex = z;
  });

  refreshLayers();
  saveToLocal();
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
  saveToLocal();
};

document.addEventListener("keydown", function (e) {
  if (!selectedAreaItem) return;

  var step = 5;
  var x = selectedAreaItem.offsetLeft;
  var y = selectedAreaItem.offsetTop;

  if (e.key === "Delete") {
    var id = selectedAreaItem.id;
    selectedAreaItem.remove();
    allElements = allElements.filter((o) => o.id !== id);
    selectedAreaItem = null;
    refreshLayers();
    saveToLocal();
    return;
  }

  if (e.key === "ArrowLeft") x -= step;
  if (e.key === "ArrowRight") x += step;
  if (e.key === "ArrowUp") y -= step;
  if (e.key === "ArrowDown") y += step;

  x = Math.max(
    0,
    Math.min(x, canvasArea.clientWidth - selectedAreaItem.offsetWidth),
  );
  y = Math.max(
    0,
    Math.min(y, canvasArea.clientHeight - selectedAreaItem.offsetHeight),
  );

  selectedAreaItem.style.left = x + "px";
  selectedAreaItem.style.top = y + "px";
  saveToLocal();
});

function saveToLocal() {
  var data = [];
  document.querySelectorAll(".designItem").forEach(function (el) {
    data.push({
      id: el.id,
      type:
        el.style.borderRadius === "50%"
          ? "circle"
          : el.innerText
            ? "text"
            : "rect",
      x: el.offsetLeft,
      y: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      rotate: el.dataset.rotate || 0,
      zIndex: parseInt(el.style.zIndex),
      text: el.innerText || "",
      bg: el.style.background || "",
      radius: el.style.borderRadius || "0px",
    });
  });
  localStorage.setItem("figmaCloneData", JSON.stringify(data));
}

function loadFromLocal() {
  var saved = localStorage.getItem("figmaCloneData");
  if (!saved) return;

  var data = JSON.parse(saved);
  canvasArea.innerHTML = "";
  allElements = [];
  idCounter = 0;

  data.forEach(function (obj) {
    var el = document.createElement("div");
    el.id = obj.id;
    el.className = "designItem";
    el.style.left = obj.x + "px";
    el.style.top = obj.y + "px";
    el.style.width = obj.width + "px";
    el.style.height = obj.height + "px";
    el.style.background = obj.bg;
    el.style.borderRadius = obj.radius;
    el.style.zIndex = obj.zIndex;
    el.dataset.rotate = obj.rotate;
    el.style.transform = "rotate(" + obj.rotate + "deg)";

    if (obj.text) {
      el.innerText = obj.text;
      el.style.display = "flex";
      el.style.alignItems = "center";
      el.style.justifyContent = "center";
    }

    el.addEventListener("mousedown", function (e) {
      e.stopPropagation();
      selectElement(el);
      startDrag(e, el);
    });

    canvasArea.appendChild(el);

    allElements.push({
      id: obj.id,
      type: obj.type,
      zIndex: obj.zIndex,
      rotate: obj.rotate,
    });

    idCounter++;
  });

  refreshLayers();
}

loadFromLocal();

jsonExportBtn.onclick = function () {
  download("design.json", JSON.stringify(allElements, null, 2));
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
