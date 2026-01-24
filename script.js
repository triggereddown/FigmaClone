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
