var canvasArea = document.getElementById("canvasArea");
var layerList = document.getElementById("layerList");

var rectBtn = document.getElementById("rectBtn");
var textBtn = document.getElementById("textBtn");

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
  } else {
    el.innerText = "Text Box";
    el.style.width = "100px";
    el.style.height = "40px";
    el.style.display = "flex";
    el.style.alignItems = "center";
    el.style.justifyContent = "center";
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
  }

  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", stop);
}

function addHandles(el) {
  // 4 Corner resize handles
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

function startRotate(e, el) {
  var rect = el.getBoundingClientRect();
  var centerX = rect.left + rect.width / 2;
  var centerY = rect.top + rect.height / 2;

  function move(ev) {
    var dx = ev.clientX - centerX;
    var dy = ev.clientY - centerY;

    var angle = Math.atan2(dy, dx) * (180 / Math.PI);

    var finalAngle = Math.round(angle + 90);

    el.dataset.rotate = finalAngle;
    el.style.transform = "rotate(" + finalAngle + "deg)";
    propRotate.value = finalAngle;
  }

  function stop() {
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", stop);
  }
  document.addEventListener("mousemove", move);
  document.addEventListener("mouseup", stop);
}

function startResize(e, el, pos) {
  var startW = el.offsetWidth;
  var startH = el.offsetHeight;
  var startX = e.clientX;
  var startY = e.clientY;
  var startLeft = el.offsetLeft;
  var startTop = el.offsetTop;

  function move(ev) {
    var dx = ev.clientX - startX;
    var dy = ev.clientY - startY;

    if (pos === "br") {
      el.style.width = Math.max(20, startW + dx) + "px";
      el.style.height = Math.max(20, startH + dy) + "px";
    } else if (pos === "bl") {
      var newW = Math.max(20, startW - dx);
      if (newW > 20) {
        el.style.width = newW + "px";
        el.style.left = startLeft + dx + "px";
      }
      el.style.height = Math.max(20, startH + dy) + "px";
    } else if (pos === "tr") {
      var newH = Math.max(20, startH - dy);
      if (newH > 20) {
        el.style.height = newH + "px";
        el.style.top = startTop + dy + "px";
      }
      el.style.width = Math.max(20, startW + dx) + "px";
    } else if (pos === "tl") {
      var newW = Math.max(20, startW - dx);
      var newH = Math.max(20, startH - dy);
      if (newW > 20 && newH > 20) {
        el.style.width = newW + "px";
        el.style.height = newH + "px";
        el.style.left = startLeft + dx + "px";
        el.style.top = startTop + dy + "px";
      }
    }
    updateProps(el);
  }

  function stop() {
    document.removeEventListener("mousemove", move);
    document.removeEventListener("mouseup", stop);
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
    if (selectedAreaItem && selectedAreaItem.id === obj.id) {
      li.style.background = "#e8f4ff";
      li.style.border = "1px solid #18a0fb";
    }

    li.innerText = obj.id;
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

function moveLayer(currentIndex, direction) {
  var targetIndex = currentIndex + direction;
  if (targetIndex < 0 || targetIndex >= allElements.length) return;

  // Array mein swap karo
  var temp = allElements[currentIndex];
  allElements[currentIndex] = allElements[targetIndex];
  allElements[targetIndex] = temp;

  allElements.forEach((obj, i) => {
    var actualZ = allElements.length - i;
    obj.zIndex = actualZ;
    document.getElementById(obj.id).style.zIndex = actualZ;
  });

  refreshLayers();
}

function updateProps(el) {
  propWidth.value = el.offsetWidth;
  propHeight.value = el.offsetHeight;
  propBg.value = rgbToHex(el.style.background) || "#4da6ff";
  propText.value = el.innerText || "";
  propRotate.value = el.dataset.rotate || 0;
}

function rgbToHex(col) {
  if (!col || col.indexOf("rgb") === -1) return col;
  var rgb = col.match(/\d+/g);
  return (
    "#" +
    (
      (1 << 24) +
      (parseInt(rgb[0]) << 16) +
      (parseInt(rgb[1]) << 8) +
      parseInt(rgb[2])
    )
      .toString(16)
      .slice(1)
  );
}

propWidth.oninput = () =>
  selectedAreaItem && (selectedAreaItem.style.width = propWidth.value + "px");
propHeight.oninput = () =>
  selectedAreaItem && (selectedAreaItem.style.height = propHeight.value + "px");
propBg.oninput = () =>
  selectedAreaItem && (selectedAreaItem.style.background = propBg.value);
propText.oninput = () =>
  selectedAreaItem && (selectedAreaItem.innerText = propText.value);
propRotate.oninput = function () {
  if (!selectedAreaItem) return;
  selectedAreaItem.dataset.rotate = propRotate.value;
  selectedAreaItem.style.transform = "rotate(" + propRotate.value + "deg)";
};

/* Keyboard*/
document.addEventListener("keydown", function (e) {
  if (!selectedAreaItem) return;

  var step = 5;
  var x = selectedAreaItem.offsetLeft;
  var y = selectedAreaItem.offsetTop;

  if (e.key === "Delete") {
    var idToRemove = selectedAreaItem.id;
    selectedAreaItem.remove();
    allElements = allElements.filter((obj) => obj.id !== idToRemove);
    selectedAreaItem = null;
    refreshLayers();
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
});

jsonExportBtn.onclick = function () {
  var data = [];
  document.querySelectorAll(".designItem").forEach(function (el) {
    data.push({
      id: el.id,
      x: el.offsetLeft,
      y: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      rotate: el.dataset.rotate,
      zIndex: el.style.zIndex,
      text: el.innerText || "",
      bg: el.style.background || "",
    });
  });
  download("design.json", JSON.stringify(data, null, 2));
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
