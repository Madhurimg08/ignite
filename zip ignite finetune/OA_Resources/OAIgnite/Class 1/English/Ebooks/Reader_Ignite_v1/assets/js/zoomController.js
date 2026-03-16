var panzoom = Panzoom($("#viewerCont")[0], {
  noBind: false,
  contain: 'outside',
  transformOrigin: "50% 0%" // TOP CENTER
});

/* ================= LIMITS ================= */


var ZoomInfo = {
  Counter: 0,
  ArrVal: [1, 1.25, 1.5, 1.75, 2],
  IsZoomActive: false,
  AllowPan: false
};

/* ================= PAN RESTRICT ================= */
// $("#viewerCont")[0].addEventListener("panzoompan", function (e) {
//   if (!ZoomInfo.IsZoomActive) return;


//   console.log(ZoomInfo.ArrVal[ZoomInfo.Counter]);
  
//   let x = e.detail.x;
//   let y = e.detail.y;

//   // 🔒 X restriction
//   if (x > PAN_LIMIT_X) x = (PAN_LIMIT_X * ZoomInfo.ArrVal[ZoomInfo.Counter]);
//   if (x < -PAN_LIMIT_X) x = -(50);

//   // 🔒 Y restriction
//   if (y > PAN_LIMIT_Y_TOP) y = (PAN_LIMIT_Y_TOP* ZoomInfo.ArrVal[ZoomInfo.Counter]);
//   if (y < PAN_LIMIT_Y_BOTTOM) y = ( PAN_LIMIT_Y_BOTTOM* ZoomInfo.ArrVal[ZoomInfo.Counter]);

//   panzoom.pan(x, y, { force: true });
// });

/* ================= UI TOGGLE ================= */
function toggleZoomUI(isZoomed) {
  document.getElementById("wrapper")
    .classList.toggle("zoom-active", isZoomed);
}

/* ================= ZOOM IN ================= */
function GetZoomIn(){ 
  $("#dropMenu, #IcMoreTools").removeClass("open");
  panzoom.bind();

  if (ZoomInfo.Counter === 0) {
    MovePanClick();
  }

  if (ZoomInfo.Counter < ZoomInfo.ArrVal.length - 1) {
    ZoomInfo.Counter++;
  }

  panzoom.zoom(ZoomInfo.ArrVal[ZoomInfo.Counter], {
    focal: { x: 0.5, y: 0 } // TOP CENTER
  });

  ZoomInfo.IsZoomActive = true;

  $("#IcZoomIn").toggleClass("disable", ZoomInfo.Counter >= ZoomInfo.ArrVal.length - 1);
  $("#IcZoomOut").removeClass("disable");

  $("#panControlCont").removeAttr("class").addClass("show");
  panzoom.setOptions({ contain: "none" });

  toggleZoomUI(true);
  UnbindNoteEventFromPage();
}

/* ================= ZOOM OUT ================= */
function GetZoomOut(){
  $("#dropMenu, #IcMoreTools").removeClass("open");
  panzoom.bind();

  if (ZoomInfo.Counter > 0) {
    ZoomInfo.Counter--;
  }

  panzoom.zoom(ZoomInfo.ArrVal[ZoomInfo.Counter], {
    focal: { x: 0.5, y: 0 }
  });

  if (ZoomInfo.Counter <= 0) {
    ResetZoom();
  } else {
    $("#IcZoomIn").removeClass("disable");
    $("#IcZoomOut").removeClass("disable");
    $("#panControlCont").removeAttr("class").addClass("show");
  }

  UnbindNoteEventFromPage();
}

/* ================= RESET ================= */
function ResetZoom(){
  ZoomInfo.IsZoomActive = false;
  ZoomInfo.Counter = 0;

  $("#IcZoomIn").removeClass("disable");
  $("#IcZoomOut").addClass("disable");

  panzoom.reset();
  panzoom.zoom(1, { focal: { x: 0.5, y: 0 } });
  panzoom.setOptions({ contain: "outside" });

  $("#panControlCont").removeAttr("class").addClass("hide");
  toggleZoomUI(false);

  $("#viewer").removeClass("disable");
  $("#defaultPan, #movePan").removeAttr("class");
  $("#defaultPan").addClass("disable");
  $("#movePan").addClass("enable");
}

/* ================= PAN MODES ================= */
function DefaultPanClick(){
  $("#defaultPan, #movePan").removeAttr("class");
  $("#movePan").addClass("enable");
  ZoomInfo.AllowPan = false;
  panzoom.disablePan = false;
  $("#viewer").removeClass("disable");
}

function MovePanClick(){
  $("#defaultPan, #movePan").removeAttr("class");
  $("#defaultPan").addClass("enable");
  ZoomInfo.AllowPan = true;
  panzoom.disablePan = false;
  $("#viewer").addClass("disable");
}
