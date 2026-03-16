var NodeDetails, CoursePreferences, ListOfTests, ModuleDetails, currentNodeId, currentNodeText, Nodehover, CurrentTestAssetId, CurrentActivityId, TimerCalled, TimeSpent, TypeOfNode, currentModuleId, Secure, Browser, PreReqHashTable;
var bComplete = false;
//var top.bComplete = new bCompletevar();
try { document.dir = "ltr"; var PageTitle = "Edukate"; document.onmouseup = function () { window.status = PageTitle; }; document.onmousedown = function () { window.status = PageTitle; }; document.onmousemove = function () { window.status = PageTitle; }; document.onmouseclick = function () { window.status = PageTitle; }; } catch (ex) { };

function d(id) { return document.getElementById(id); };

$(document).ready(function () {

    var myJson = { assetId: ResId };
    var message = JSON.stringify(myJson, function (key, value) { return value; });
    try {
        if ($('#' + IsShare).val() == "True") {
            Secure = new SecureFunctions();
            Secure.DoEnforceSecurity();
            var response = $.ajax({
                type: "POST",
                data: message,
                async: false,
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                url: requestPath + "/ViewSharedResource.aspx/GetAssetDetails",
                success: GetAssetDetailsSuccess,
                error: GetAssetDetailsFailure
            });

        }
        else {
            alert("Cannot view the resource");
           window.close();
        }
    } catch (e) {
    }
});

var Node;
function GetAssetDetailsSuccess(response1) {
    if (response1 != null && response1.d != null) {
        Node = response1.d;
        if (Node.AssetPath.indexOf("http") > 1) {
            Node.AssetPath = Node.AssetPath.replace(Node.AssetPath.substring(0, Node.AssetPath.indexOf("http")), "");
        }
        generateMainDiv(ResId, CourseName);
        initializeObjects();
    }
}

function GetAssetDetailsFailure(ex) {
    alert(ex);
}

function initializeObjects() {
    top.API = new LMSAPI();

};


// Security class
SecureFunctions = function () { }
SecureFunctions.prototype = {
    screenPurge: null,
    EnableCopyPaste: function (IsSecurityEnabled) {
        if (IsSecurityEnabled) {
            if (Test.TestInfo.Browser == Browser.Types.FFV1) {
                document.body.attributes["class"].textContent = "bg_move protectedText";
                Secure.AddEventHandler(document.body, "keypress", Secure.DisableKey);
                Secure.AddEventHandler(window, "keypress", Secure.DisableKey);
            }
            else {
                Secure.AddEventHandler(document.body, "keydown", Secure.DisableKey);
                Secure.AddEventHandler(window, "keydown", Secure.DisableKey);
            }
            Secure.DisableClipboard();
            document.onselectstart = function () { return false; }
            document.ondragstart = function () { return false; }
            document.oncontextmenu = function () { return false; }
        }
        else {
            if (Test.TestInfo.Browser == Browser.Types.FFV1)
                document.body.attributes["class"].textContent = "bg_move";
            Secure.RemoveEventHandler(document.body, "keydown", Secure.DisableKey, true);
            Secure.RemoveEventHandler(window, "keydown", Secure.DisableKey, true);
            Secure.AddEventHandler(document.body, "keydown", Secure.NullFunction);
            Secure.AddEventHandler(window, "keydown", Secure.NullFunction);
            document.onselectstart = function () { return true; }
            document.ondragstart = function () { return true; }
            document.oncontextmenu = function () { return true; }
            clearTimeout(Secure.screenPurge);
        }
    },

    NullFunction: function () {
        return true;
    },

    ClearClipboard: function () {
        window.clipboardData.setData("text", "");
    },

    DisableClipboard: function () {
        if (Test.TestInfo.Browser == Browser.Types.IEV1)
            Secure.screenPurge = setInterval(Secure.ClearClipboard, 100);
    },

    RemoveEventHandler: function (obj, evType, fn, useCapture) {
        if (obj.removeEventListener) {
            obj.removeEventListener(evType, fn, useCapture);
            return true;
        }
        else if (obj.detachEvent) {
            var r = obj.detachEvent("on" + evType, fn);
            return r;
        }
        else
            Summary.ShowMessage(["Handler", Test.Msg32]);
    },

    AddEventHandler: function (ct, strEvent, hlrFunction) {
        try {
            if (ct.addEventListener)
                ct.addEventListener(strEvent, hlrFunction, false);
            else {
                if (ct.attachEvent) {
                    switch (strEvent) {
                        case "click": ct.onclick = hlrFunction; break;
                        case "keydown": ct.onkeydown = hlrFunction; break;
                    }
                }
                else {
                    ct.onkeydown = hlrFunction;
                }
            }
            return true;
        }
        catch (e) {
        }
    },

    DisableKey: function (e) {
        if (e == undefined) e = window.event;
        // if (e.type != "keydown") return;
        var forbiddenKeys = new Array("a", "n", "c", "x", "v", "j", "s", "t", "p", "w");
        var key, isCtrl, isAlt;
        key = (e.which) ? e.which : e.keyCode;
        isAlt = (e.altKey) ? true : false;
        isCtrl = (e.ctrlKey) ? true : false;
        var srcCtrl;
        if (Test.TestInfo.Browser == Browser.Types.IEV1) srcCtrl = e.srcElement.tagName;
        else srcCtrl = e.target.tagName;
        if (srcCtrl == "TEXTAREA" || srcCtrl == "INPUT") return true;
        if (isCtrl) {
            for (var mnIndex = 0; mnIndex < forbiddenKeys.length; mnIndex++) {
                if (forbiddenKeys[mnIndex].toLowerCase() == String.fromCharCode(key).toLowerCase()) {
                    if (Test.TestInfo.Browser == Browser.Types.IEV1) {
                        e.keyCode = 0;
                        e.cancelBubble = true; // Print screen is working if page is with alert ... so do not display any alert/confirm window.
                        //alert("Do not use any shortcut keys.");
                        return false;
                    }
                    else {
                        //alert("Do not use any shortcut keys.");
                        try {
                            if (e.stopPropagation) {
                                e.stopPropagation();
                                e.preventDefault();
                            }
                        }
                        catch (e) { }
                        e.cancelBubble = true;
                        return false;
                    }
                }
            }
            //alert("Do not use any shortcut keys.");
            return false;
        }

        if ((isAlt && key == 115) || isAlt) {
            return true;
        }
        //alert("Do not use any keys."); // Use Navigation.DoPopUpMessage, instead of alert.
        return false;
    },

    DisableSelection: function (strCtrlList) {
        try {
            for (var mnIndex = strCtrlList.length - 1; mnIndex >= 0; mnIndex--) {
                var msText = "$(\"" + strCtrlList[mnIndex] + "\")", ctrls = eval(msText);
                for (var j = ctrls.length - 1; j >= 0; j--)
                    ctrls[j].unselectable = "on";
            }
        }
        catch (e) {
        }
    },

    DisableShortcuts: function () {
        try {
            Secure.RemoveEventHandler(document.body, "keydown", Secure.DisableKey, true);
            Secure.RemoveEventHandler(window, "keydown", Secure.DisableKey, true);
            Secure.RemoveEventHandler(document.body, "keypress", Secure.DisableKey, true);
            Secure.RemoveEventHandler(window, "keypress", Secure.DisableKey, true);
        }
        catch (e) {
        }
    },

    DoEnforceSecurity: function () {
        try {
            if (Browser == "IE" || Browser == "SA") {
                document.onkeydown = function () {
                    if (event.ctrlKey) return false;
                    else if (event.altKey || event.altLeft) {
                        //Secure.HandleShourtcuts(event);
                        return false;
                    }
                    if (event.keyCode == 116 || event.keyCode == 8 && (event.srcElement.type != "text" && event.srcElement.type != "textarea")) {
                        event.keyCode = 0;
                        return false;
                    }
                }
            }
            else {
                document.onkeypress = function (evt) {
                    if (evt == null) evt = window.event;
                    if (evt.ctrlKey) {
                        return evt.preventDefault();
                    }
                    else if (evt.altKey || evt.altLeft || evt.metaKey) {
                        //Secure.HandleShourtcuts_CrossBrowser(evt);
                        return false;
                    }
                    if (evt.keyCode == 116 || evt.keyCode == 8 && (evt.target.type != "text" && evt.target.type != "textarea")) {
                        evt.preventDefault();
                        return false;
                    }
                }
            }
        }
        catch (e) {
        }
    }
}
try {
    if (navigator.userAgent.indexOf("Safari") >= 0) Browser = "SA";
    else if (navigator.userAgent.indexOf("Firefox") >= 0) Browser = "FF";
    else if (navigator.userAgent.indexOf("Netscape") >= 0) Browser = "NS";
    else Browser = "IE";
}
catch (err) {
}


function OpenSarasLMSTestClass() {
    this.OpenSarasLMSTest = OpenSarasLMSTest;
}
top.openpop = new OpenSarasLMSTestClass();
function OpenSarasLMSTest() {
    url1 = "/FutureGen/Corporate/TestsPopUp.aspx?PackageId=" + CoursePreferences.PackageAssetId + "&IsDashbord=1";
    Popup(500, 545, url1, 'Assessments', true);
}

function generateMainDiv(ResId, title) {
    $("#lblChapter").text(title);
    LoadContentUrl1(ResId);
}

function LoadContentUrl1(NodeId) {
    try {
      //  repositoryPath = "http://192.168.5.88/School_RootRepository/";
        var framename = 'testContent';
        var Url = requestPath + "/ContentFrame.htm?CURL=" + repositoryPath + Node.AssetPath;
        if (Node.AssetPath.indexOf('http') > -1 || Node.AssetPath.indexOf('www') > -1)
            d(framename).src = Node.AssetPath;
        else if (Url.indexOf(".flv") > 0 || Url.indexOf(".mp3") > 0 || Url.indexOf(".rm") > 0 || Url.indexOf(".wma") > 0)
            d(framename).src = requestPath + "/MediaPlayer.htm?" + repositoryPath + Node.AssetPath;
        else
            d(framename).src = Url;

    } catch (e) {

    }
};



