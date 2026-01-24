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
  el.id = "elem_" + idCounter;
  idCounter++;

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
    id: el.id,
    type: type,
    zIndex: parseInt(el.style.zIndex),
    rotate: 0,
  });

  el.onmousedown = function (e) {
    e.stopPropagation();
    selectElement(el);
    dragStart(e, el);
  };

  refreshLayers();
}

function selectElement(el) {
  if (selectedAreaItem) {
    selectedAreaItem.classList.remove("selected");
    var oldHandles = selectedAreaItem.querySelectorAll(
      ".resizeHandle,.rotateHandle",
    );
    oldHandles.forEach((h) => h.remove());
  }

  selectedAreaItem = el;
  el.classList.add("selected");

  addHandles(el);
  updateProps(el);
  refreshLayers();
}

canvasArea.onmousedown = function (e) {
  if (e.target === canvasArea && selectedAreaItem) {
    selectedAreaItem.classList.remove("selected");
    var h = selectedAreaItem.querySelectorAll(".resizeHandle,.rotateHandle");
    h.forEach((x) => x.remove());
    selectedAreaItem = null;
    refreshLayers();
  }
};

function dragStart(e, el) {
  var sx = e.clientX;
  var sy = e.clientY;
  var startL = el.offsetLeft;
  var startT = el.offsetTop;

  document.onmousemove = function (ev) {
    var nx = startL + (ev.clientX - sx);
    var ny = startT + (ev.clientY - sy);

    if (nx < 0) nx = 0;
    if (ny < 0) ny = 0;
    if (nx > canvasArea.clientWidth - el.offsetWidth) {
      nx = canvasArea.clientWidth - el.offsetWidth;
    }
    if (ny > canvasArea.clientHeight - el.offsetHeight) {
      ny = canvasArea.clientHeight - el.offsetHeight;
    }

    el.style.left = nx + "px";
    el.style.top = ny + "px";
  };

  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
    saveToLocal();
  };
}

function addHandles(el) {
  var corners = ["tl", "tr", "bl", "br"];

  for (var i = 0; i < corners.length; i++) {
    var h = document.createElement("div");
    h.className = "resizeHandle " + corners[i];
    el.appendChild(h);

    h.onmousedown = function (e) {
      e.stopPropagation();
      resizeStart(e, el, this.classList[1]);
    };
  }

  var r = document.createElement("div");
  r.className = "rotateHandle";
  el.appendChild(r);

  r.onmousedown = function (e) {
    e.stopPropagation();
    rotateStart(e, el);
  };
}

function resizeStart(e, el, pos) {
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
  };

  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
    saveToLocal();
  };
}

function rotateStart(e, el) {
  var rect = el.getBoundingClientRect();
  var cx = rect.left + rect.width / 2;
  var cy = rect.top + rect.height / 2;

  document.onmousemove = function (ev) {
    var angle =
      (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90;

    angle = Math.round(angle);
    el.dataset.rotate = angle;
    el.style.transform = "rotate(" + angle + "deg)";
    propRotate.value = angle;
  };

  document.onmouseup = function () {
    document.onmousemove = null;
    document.onmouseup = null;
    saveToLocal();
  };
}

function refreshLayers() {
  layerList.innerHTML = "";

  allElements.sort(function (a, b) {
    return b.zIndex - a.zIndex;
  });

  for (var i = 0; i < allElements.length; i++) {
    var obj = allElements[i];
    var li = document.createElement("li");
    li.className = "layerItem";
    li.innerText = obj.id;

    if (selectedAreaItem && selectedAreaItem.id === obj.id) {
      li.style.background = "#e8f4ff";
    }

    li.onclick = function () {
      selectElement(document.getElementById(this.innerText));
    };

    var up = document.createElement("button");
    up.innerText = "↑";
    up.onclick = (function (index) {
      return function (e) {
        e.stopPropagation();
        moveLayer(index, -1);
      };
    })(i);

    var down = document.createElement("button");
    down.innerText = "↓";
    down.onclick = (function (index) {
      return function (e) {
        e.stopPropagation();
        moveLayer(index, 1);
      };
    })(i);

    li.appendChild(up);
    li.appendChild(down);
    layerList.appendChild(li);
  }
}

function moveLayer(index, dir) {
  var target = index + dir;
  if (target < 0 || target >= allElements.length) return;

  var temp = allElements[index];
  allElements[index] = allElements[target];
  allElements[target] = temp;

  for (var i = 0; i < allElements.length; i++) {
    var z = allElements.length - i;
    allElements[i].zIndex = z;
    document.getElementById(allElements[i].id).style.zIndex = z;
  }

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

propWidth.oninput = function () {
  if (selectedAreaItem) selectedAreaItem.style.width = this.value + "px";
};

propHeight.oninput = function () {
  if (selectedAreaItem) selectedAreaItem.style.height = this.value + "px";
};

propBg.oninput = function () {
  if (selectedAreaItem) selectedAreaItem.style.background = this.value;
};

propText.oninput = function () {
  if (selectedAreaItem) selectedAreaItem.innerText = this.value;
};

propRotate.oninput = function () {
  if (!selectedAreaItem) return;
  selectedAreaItem.dataset.rotate = this.value;
  selectedAreaItem.style.transform = "rotate(" + this.value + "deg)";
  saveToLocal();
};

document.onkeydown = function (e) {
  if (!selectedAreaItem) return;

  var x = selectedAreaItem.offsetLeft;
  var y = selectedAreaItem.offsetTop;
  var step = 5;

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

  if (x < 0) x = 0;
  if (y < 0) y = 0;
  if (x > canvasArea.clientWidth - selectedAreaItem.offsetWidth) {
    x = canvasArea.clientWidth - selectedAreaItem.offsetWidth;
  }
  if (y > canvasArea.clientHeight - selectedAreaItem.offsetHeight) {
    y = canvasArea.clientHeight - selectedAreaItem.offsetHeight;
  }

  selectedAreaItem.style.left = x + "px";
  selectedAreaItem.style.top = y + "px";
  saveToLocal();
};

function saveToLocal() {
  var data = [];

  var items = document.querySelectorAll(".designItem");
  for (var i = 0; i < items.length; i++) {
    var el = items[i];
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
  }

  localStorage.setItem("figmaCloneData", JSON.stringify(data));
}

function loadFromLocal() {
  var saved = localStorage.getItem("figmaCloneData");
  if (!saved) return;

  var data = JSON.parse(saved);
  canvasArea.innerHTML = "";
  allElements = [];
  idCounter = 0;

  for (var i = 0; i < data.length; i++) {
    var obj = data[i];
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

    el.onmousedown = function (e) {
      e.stopPropagation();
      selectElement(this);
      dragStart(e, this);
    };

    canvasArea.appendChild(el);

    allElements.push({
      id: obj.id,
      type: obj.type,
      zIndex: obj.zIndex,
      rotate: obj.rotate,
    });

    idCounter++;
  }

  refreshLayers();
}

loadFromLocal();

/* export */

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

rectBtn.onclick = function () {
  addElement("rect");
};

textBtn.onclick = function () {
  addElement("text");
};

circleBtn.onclick = function () {
  addElement("circle");
};
