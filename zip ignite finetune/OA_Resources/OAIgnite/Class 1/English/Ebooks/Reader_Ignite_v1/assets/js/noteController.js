// ================= GLOBALS =================
var ArrNoteBookmark = [];
var ArrNoteBookmarkLMS = [];
var sX, sY;
var closeCount = 0;

// ================= INIT =================
function InitNoteBookmark() {
  ArrNoteBookmark = [];
  for (var i = 0; i < config.pagecount; i++) {
    ArrNoteBookmark.push({ P: null, S: false, D: null, sX: null, sY: null });
  }
}
InitNoteBookmark();

// ================= IFRAME HELPER =================
function getFrame(idx) {
  return $("#page" + idx + " > iframe").contents();
}

// ================= NOTE PANEL HOST =================
function getNoteHost() {
  return $("#noteMessagePanel");
}

// ================= CLICK LAYER (inside iframe) =================
function addBookmarkLayer(idx, withFlag) {
  var html =
    "<div id='NoteBookmark" + idx +
    "' class='NoteClsBookmark' style='position:absolute;width:100%;height:100%;top:0;left:0;" +
    "z-index:10;cursor:crosshair' " +
    "onclick='parent.createNote(event" + (withFlag ? ", true" : "") + ")'></div>";

  getFrame(idx).find("#p" + idx).append(html);
}

// ================= SAVED ICON (inside iframe) =================
function addSavedIcon(idx) {
  var $f = getFrame(idx);
  $f.find("#noteSavedInfoID" + idx).remove();

  $f.find("#p" + idx).append(
    "<img src='../../ui/icons/noteIcon.svg' draggable='false' " +
    "class='noteSavedInfo" + idx + "' id='noteSavedInfoID" + idx +
    "' onclick='parent.openSavedNoteConent(" + idx + ")'/>"
  );

  var x = sX, y = sY, top = y, left = x - 32;
  if (x < 30) left = x + 10;
  if (y > 429) top = y - 75;

  $f.find("#noteSavedInfoID" + idx).css({
    top: top,
    left: left,
    position: "absolute",
    cursor: "pointer",
    "pointer-events": "auto",
    "z-index": 20
  });
}

// ================= BUILD NOTE UI (main page) =================
function buildNoteUI(idx, fromStore) {
  var host = getNoteHost();
  host.empty(); // one popup at a time

  var notesCreated = 1, noteCount = 1;
  parent.enableNotpadToggole = noteCount;

  var notecolor = "noteColor" + (Math.floor(Math.random() * 3) + 1);

  var sPath = window.location.pathname;
  var sPage = sPath.substring(sPath.lastIndexOf("/") + 1).replace(".html", "");

  host.append(
    "<div id='NotePanel_" + idx + "' class='notePage" + noteCount +
      "' data-noteID='" + sPage + "_" + notesCreated + "'>" +
      "<button class='closeID _closeBtn' tabindex='9' onclick='closeID(event," + idx + ")'></button>" +
      // "<span style='float:left;font-size:26px;font-weight:bold'>Note</span>" +
    "</div>"
  );

  var $panel = host.find("#NotePanel_" + idx);

  // ---- positioning logic (same as original) ----
  var left = sX, top = sY;
  if (sX < 30) left = sX + 41;
  else if (sX > 259) left = sX - 232;
  if (sY > 429) top = sY - 160;

  $panel
    // .css({ visibility: "visible", top: top, left: left })
    .addClass("notePanel " + notecolor);

  $panel.append(
    `<textarea tabindex='1' class='noteInput' maxlength='50' placeholder='Enter note description here
(max 50 characters)'></textarea>`
  );

  if (fromStore) {
    $panel.find(".noteInput").val(ArrNoteBookmark[idx].D);
  }

  $panel.append(
    "<div class='bottomButtonsBlock'>" +
      "<button onclick='parent.deleteNoteContent(event," + idx + ")'>Delete</button>" +
      "<button onclick='parent.saveNoteContent(event," + idx + ")'>Save</button>" +
    "</div>"
  );

  $panel.find(".noteInput").on("click", function (e) {
    e.stopPropagation();
  });
}

// ================= READ EXISTING NOTES =================
function readNoteBookMark() {
  var pages = AudConfig.BookLayout == "magazine"
    ? [AudConfig.CurrPageNo, AudConfig.CurrPageNo + 1]
    : [AudConfig.CurrPageNo];

  pages.forEach(function (idx) {
    if (!ArrNoteBookmark[idx] || ArrNoteBookmark[idx].P == null) return;

    // ensure click layer exists
    getFrame(idx).find("#NoteBookmark" + idx).remove();
    addBookmarkLayer(idx);

    sX = ArrNoteBookmark[idx].sX;
    sY = ArrNoteBookmark[idx].sY;

    addSavedIcon(idx);
  });
}

// ================= ADD NOTE MODE =================
function AddBlockNote() {
  activeAddNote();

  var pages = AudConfig.BookLayout == "magazine"
    ? [AudConfig.CurrPageNo, AudConfig.CurrPageNo + 1]
    : [AudConfig.CurrPageNo];

  pages.forEach(function (idx) {
    if (!getFrame(idx).find("#NoteBookmark" + idx).length) {
      addBookmarkLayer(idx, true);
    }
  });

  closeIconPopup();
}

// ================= CREATE NOTE =================
function createNote(e) {
  try {
    var NewIndex = Number(e.target.parentNode.id.substring(1));

    if (ArrNoteBookmark[NewIndex].S) {
      ShowNotePopup();
      deActiveAddNote();
      return;
    }

    sX = e.pageX;
    sY = e.pageY;

    buildNoteUI(NewIndex, false);
    deActiveAddNote();
  } catch (e) {}
}

// ================= TOGGLES =================
function deActiveAddNote() {
  [-1, 0, 1].forEach(function (d) {
    var idx = AudConfig.CurrPageNo + d;
    getFrame(idx).find("#NoteBookmark" + idx)
      .css({ "pointer-events": "none", cursor: "default" });
  });
}

function activeAddNote() {
  [-1, 0, 1].forEach(function (d) {
    var idx = AudConfig.CurrPageNo + d;
    getFrame(idx).find("#NoteBookmark" + idx)
      .css({ "pointer-events": "auto", cursor: "crosshair" });
  });
}

function noteInputFn(e) { e.stopPropagation(); }

// ================= CLOSE NOTE =================
function closeID(event, NewIndex) {
  event.stopPropagation();
  var host = getNoteHost();
  host.empty(); // hide popup
}

// ================= DELETE NOTE =================
function deleteNoteContent(event, NewIndex) {
  event.stopPropagation();
    // remove popup
    getNoteHost().empty();

    // remove icon + layer in iframe
    getFrame(NewIndex).find("#NoteBookmark" + NewIndex).remove();
    getFrame(NewIndex).find("#noteSavedInfoID" + NewIndex).remove();

    ArrNoteBookmark[NewIndex] = { P: null, S: false, D: null, sX: null, sY: null };
    SendSusData();
}

// ================= SAVE NOTE =================
function saveNoteContent(event, NewIndex) {
  event.stopPropagation();

  var host = getNoteHost();
  var noteData = host.find(".noteInput").val();

  if(noteData.length === 0) {
    host.empty();
    return;
  }

  ArrNoteBookmark[NewIndex].P = NewIndex;
  ArrNoteBookmark[NewIndex].S = true;
  ArrNoteBookmark[NewIndex].D = noteData;
  ArrNoteBookmark[NewIndex].sX = sX;
  ArrNoteBookmark[NewIndex].sY = sY;

  host.empty(); // hide popup
  addSavedIcon(NewIndex);

  SendSusData();
}

// ================= OPEN SAVED NOTE =================
function openSavedNoteConent(NewIndex) {
  closeCount = closeCount ? 1 : 1;

  if (closeCount) {
    sX = ArrNoteBookmark[NewIndex].sX;
    sY = ArrNoteBookmark[NewIndex].sY;
    buildNoteUI(NewIndex, true);
  } else {
    getNoteHost().empty();
  }
}

function ShowNotePopup() {
  $("#NotePopupCont").removeClass("hide").addClass("show");
  $("#NotePopupCont").animate({
    opacity: 1
  },
    {
      duration: 500,
      complete: function () {
        setTimeout(function () {
          $("#NotePopupCont").animate({
            opacity: 0
          },
            {
              duration: 500,
              complete: function () {
                $("#NotePopupCont").removeClass("show").addClass("hide");
              }
            });
        }, 2000);
      }
    });
}

// ================= UNBIND ON PAGE CHANGE =================
function UnbindNoteEventFromPage() {
  var LeftPageNo = AudConfig.CurrPageNo;
  var RightPageNo = AudConfig.CurrPageNo + 1;

  if (AudConfig.BookLayout == "magazine") {
    if (ArrNoteBookmark[RightPageNo] && ArrNoteBookmark[RightPageNo].S == false) {
      getFrame(RightPageNo).find("#NoteBookmark" + RightPageNo).remove();
    } else {
      getFrame(RightPageNo).find("#NoteBookmark" + RightPageNo)
        .css("pointer-events", "none");
    }
  }

  if (ArrNoteBookmark[LeftPageNo] && ArrNoteBookmark[LeftPageNo].S == false) {
    getFrame(LeftPageNo).find("#NoteBookmark" + LeftPageNo).remove();
  } else {
    getFrame(LeftPageNo).find("#NoteBookmark" + LeftPageNo)
      .css("pointer-events", "none");
  }
}

// ================= POPUP ICON LIST =================
function LoadPopupNoteIcon() {
  $("#IconPopupDataCont").html("");
  var NoteCounter = 0;

  for (var i = 0; i < ArrNoteBookmark.length; i++) {
    if (ArrNoteBookmark[i].S) {
      var pageNo = AudConfig.BookStartPrintPageNo + ArrNoteBookmark[i].P;
      $("#IconPopupDataCont").append(
        '<div class="ClsNoteElement" value="' + i + '">' + pageNo + "</div>"
      );
      NoteCounter++;
    }
  }

  $(".ClsNoteElement").off("click").on("click", function (e) {
    var PageID = Number($(e.currentTarget).attr("value"));

    if (AudConfig.BookLayout == "magazine") gotoSelectedPage(PageID);
    else gotoSelectedPage(PageID + 1);

    closeIconPopup();
  });

  if (NoteCounter > 0) {
    $("#MsgNote").removeClass("hide").addClass("show");
  }
}

// ================= LMS =================
function SendNoteDataToLMS() {
  ArrNoteBookmarkLMS = ArrNoteBookmark.map(function (n) {
    return n.S ? { D: n.D, X: n.sX, Y: n.sY } : 0;
  });
}

function RecvNoteDataFromLMS(arr) {
  ArrNoteBookmark = arr.map(function (n, i) {
    if (!n) return { P: null, S: false, D: null, sX: null, sY: null };
    return { P: i, S: true, D: n.D, sX: n.X, sY: n.Y };
  });
}
