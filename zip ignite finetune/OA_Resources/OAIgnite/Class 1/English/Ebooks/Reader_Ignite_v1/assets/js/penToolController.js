/* =========================
   GLOBAL STATE
========================= */
var DInfo = {
  ArrDraw: [],
  LeftPageNo: null,
  RightPageNo: null,
  CanvasLeft: null,
  CanvasRight: null,
  CTXLeft: null,
  CTXRight: null,
  CanvWL: 0,
  CanvHL: 0,
  CanvWR: 0,
  CanvHR: 0,
  IsDrawing: false,
  Clr: "#000000",
  LineW: 3,
  IsEraser: false,
  EraseSize: 10,
  TransClr: "transparent",
  lastClr: "#000000"
};

var ArrDrawSteps = [];
var DrawPageNo = null;
var PageSide = null;
var IsLastPencil = true;

var P = { LeftX: 0, LeftY: 0, RightX: 0, RightY: 0 };

/* =========================
   INIT
========================= */
InitPenTool();

function InitPenTool() {
  for (let i = 0; i < config.bounds.length; i++) {
    DInfo.ArrDraw[i] = "";
    ArrDrawSteps[i] = [];
  }
  RegEventsColourPallete();
}

/* =========================
   UI FUNCTIONS
========================= */
function HandlePenTool(e) {
  $("#dropMenu, #IcMoreTools").removeClass("open");
  if ($("#ContClrPlt").hasClass("hide")) {
    OpenPenTool();
  } else {
    ClosePenTool();
    $("#IconPen").removeAttr("style");
    $("#IconEraser").removeAttr("style");
  }

  UnbindNoteEventFromPage(); // remove note crosshair cursor
}

function OpenPenTool() {
  HideButton("prEvBtn");
  HideButton("neXtBtn");
  SelectTool("IcPentool");
  CreateCanvas();

  $("#viewer").addClass("penTool");
  $("#ContClrPlt").css({ top: "105px", left: "10px" }).removeClass("hide").addClass("show");

  RemoveAllSelected('all');
  DInfo.IsEraser = false;
  DInfo.Clr = "#000000";
  DInfo.LineW = 1;
  $("#defaultColor").addClass("ClsSelected");
  $("#defaultThickness").addClass("ClsSelected");
}

function ClosePenTool() {
  ShowButton("prEvBtn");
  ShowButton("neXtBtn");
  EnableAllTool();
  DeselectAllTool();
  GetCanvasData();
  $("#viewer").removeClass("penTool");
  $("#ContClrPlt").removeAttr("style").removeClass("show").addClass("hide");
  PageSide = null;
}

/* =========================
   COLOR & ERASER
========================= */
function RegEventsColourPallete() {
  $('#ContClrPlt').draggable({ containment: "parent" });
}

function SelectColour(e, type) {
  e.preventDefault();
  e.stopPropagation();
  if (type === "thickness") {
    RemoveAllSelected('thickness');
    DInfo.LineW = +$(e.target).data("value");
    DInfo.Clr = DInfo.lastClr;
  } else {
    RemoveAllSelected('color');
    DInfo.Clr = $(e.target).data("colour");
    DInfo.lastClr = DInfo.Clr;
  }
  $(e.target).addClass("ClsSelected");
  DInfo.IsEraser = false;
  $("#pt_eraser_btn").removeClass("ClsSelected");
  syncCtxStyle();
}

function SelectEraser() {
  $("#pt_eraser_btn").addClass("ClsSelected");
  DInfo.IsEraser = true;
  DInfo.lastClr = DInfo.Clr;
  DInfo.LineW = DInfo.EraseSize;
  syncCtxStyle();
}

function RemoveAllSelected(type) {
  if (type === "thickness") $(".thickCell").removeClass("ClsSelected");
  else if (type === "color") $(".colorCell").removeClass("ClsSelected");
  else $(".ClsPCell").removeClass("ClsSelected");
}

function SelectReset() {
  DeleteLastStep();
}

function UpdateCanvasPageNo() {
  DInfo.LeftPageNo = AudConfig.CurrPageNo;
  DInfo.RightPageNo = AudConfig.CurrPageNo + 1;
}

/* =========================
   CANVAS CREATE / DESTROY
========================= */
function CreateCanvas() {
  DInfo.LeftPageNo = AudConfig.CurrPageNo;
  DInfo.RightPageNo = AudConfig.CurrPageNo + 1;

  createSingleCanvas("Left", DInfo.LeftPageNo);
  if (AudConfig.BookLayout === "magazine") createSingleCanvas("Right", DInfo.RightPageNo);

  PutCanvasData();
}

function createSingleCanvas(type, pageNo) {
  var page = document.getElementById("page" + pageNo);
  var canvas = document.createElement("canvas");
  canvas.id = "DrawCanv" + pageNo;
  canvas.width = page.clientWidth;
  canvas.height = page.clientHeight;
  canvas.style.cssText = "position:absolute;top:0;left:0;";
  canvas.dataset.pagenum = pageNo;
  canvas.dataset.pagetype = type;
  page.appendChild(canvas);
}

/* =========================
   CONTEXT HELPERS
========================= */
function syncCtxStyle() {
  [DInfo.CTXLeft, DInfo.CTXRight].forEach(ctx => {
    if (!ctx) return;
    ctx.lineWidth = DInfo.LineW;
    ctx.lineCap = "round";
    ctx.strokeStyle = DInfo.Clr;
    ctx.globalCompositeOperation = DInfo.IsEraser ? "destination-out" : "source-over";
  });
}

function getActiveCtx(side) {
  return side === "L" ? DInfo.CTXLeft : DInfo.CTXRight;
}

function getPointerPos(e, canvas) {
  if (e.touches) e = e.touches[0]; // touch support

  var rect = canvas.getBoundingClientRect();
  var panzoomScale = panzoom.getScale();   // current zoom from panzoom
  var zoomFactor = window.zoomFactor || 1; // fallback to 1 if undefined

  return {
    x: (e.clientX - rect.left) / panzoomScale / zoomFactor,
    y: (e.clientY - rect.top) / panzoomScale / zoomFactor
  };
}

/* =========================
   DRAW EVENTS
========================= */
function StartDrawing(e) {
  DInfo.IsDrawing = true;
  IsLastPencil = true;

  PageSide = e.target.dataset.pagetype === "Left" ? "L" : "R";
  DrawPageNo = +e.target.dataset.pagenum;

  var ctx = getActiveCtx(PageSide);
  syncCtxStyle();

  var pos = getPointerPos(e, ctx.canvas);
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);

  // Show correct tool icon
  if (DInfo.IsEraser) updateToolIcon(e, "eraser");
  else updateToolIcon(e, "pen");
}

function ContinueDraw(e) {
  if (!DInfo.IsDrawing) return;

  toggleCursor(true);

  var ctx = getActiveCtx(PageSide);
  var pos = getPointerPos(e, ctx.canvas);

  if (DInfo.IsEraser) {
    clearCircle(pos.x, pos.y, DInfo.EraseSize, ctx);
    updateToolIcon(e, "eraser");
  } else {
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    updateToolIcon(e, "pen");
  }
}

function clearCircle(x, y, r, ctx) {
  for (var i = 0; i < Math.round(Math.PI * r); i++) {
    var angle = (i / Math.round(Math.PI * r)) * 360;
    ctx.clearRect(x, y, Math.sin(angle * (Math.PI / 180)) * r, Math.cos(angle * (Math.PI / 180)) * r);
  }
}

function StopDrawing(e) {
  DInfo.IsDrawing = false;

  $("#IconPen, #IconEraser").removeClass("show").addClass("hide");
  toggleCursor(false);
  if (e.type !== 'pointerleave') AddDrawingStep();
}

function toggleCursor(bool) {
  if (DInfo.CanvasLeft) DInfo.CanvasLeft.style.cursor = bool ? "none" : "auto";
  if (DInfo.CanvasRight) DInfo.CanvasRight.style.cursor = bool ? "none" : "auto";
}

/* =========================
   DATA SAVE / RESTORE
========================= */
function PutCanvasData() {
  DInfo.CanvasLeft = document.getElementById("DrawCanv" + DInfo.LeftPageNo);
  DInfo.CTXLeft = DInfo.CanvasLeft.getContext("2d");
  if (DInfo.ArrDraw[DInfo.LeftPageNo]) DInfo.CTXLeft.putImageData(DInfo.ArrDraw[DInfo.LeftPageNo], 0, 0);

  if (AudConfig.BookLayout === "magazine") {
    DInfo.CanvasRight = document.getElementById("DrawCanv" + DInfo.RightPageNo);
    DInfo.CTXRight = DInfo.CanvasRight.getContext("2d");
    if (DInfo.ArrDraw[DInfo.RightPageNo]) DInfo.CTXRight.putImageData(DInfo.ArrDraw[DInfo.RightPageNo], 0, 0);
  }

  RegisterCanvasEvents();
  syncCtxStyle();
}

function GetCanvasData() {
  [DInfo.CanvasLeft, DInfo.CanvasRight].forEach(canvas => {
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    DInfo.ArrDraw[+canvas.dataset.pagenum] = ctx.getImageData(0, 0, canvas.width, canvas.height);
    canvas.remove();
  });
}

function AddDrawingStep() {
  var ctx = getActiveCtx(PageSide);
  var canvas = ctx.canvas;
  ArrDrawSteps[DrawPageNo].push(ctx.getImageData(0, 0, canvas.width, canvas.height));
}

function DeleteLastStep() {
  var ctx = getActiveCtx(PageSide);
  if (!ctx || !ArrDrawSteps[DrawPageNo].length) return;

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ArrDrawSteps[DrawPageNo].pop();

  if (ArrDrawSteps[DrawPageNo].length) {
    ctx.putImageData(ArrDrawSteps[DrawPageNo][ArrDrawSteps[DrawPageNo].length - 1], 0, 0);
  }
}

/* =========================
   EVENT BINDING
========================= */
function RegisterCanvasEvents() {
  ["Left", "Right"].forEach(side => {
    var canvas = side === "Left" ? DInfo.CanvasLeft : DInfo.CanvasRight;
    if (!canvas) return;
    canvas.onpointerdown = StartDrawing;
    canvas.onpointermove = ContinueDraw;
    canvas.onpointerup = StopDrawing;
    canvas.onpointerleave = StopDrawing;
  });
}

function updateToolIcon(e, type) {
  if (e.touches) e = e.touches[0]; // touch support

  var icon = type === "pen" ? $("#IconPen") : $("#IconEraser");

  // Add adjustments for icon to hover over pointer
  if (type === "pen") {
    icon.css({ left: e.clientX + "px", top: (e.clientY - 40) + "px" });
  } else {
    icon.css({ left: (e.clientX - 15) + "px", top: (e.clientY - 25) + "px" });
  }

  icon.removeClass("hide").addClass("show");
}
