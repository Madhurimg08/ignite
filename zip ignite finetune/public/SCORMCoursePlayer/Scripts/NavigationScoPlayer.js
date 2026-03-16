var NodeDetails, CoursePreferences, ListOfTests, ModuleDetails, currentNodeId, currentNodeText, Nodehover, CurrentTestAssetId, CurrentActivityId, TimerCalled, TimeSpent, TypeOfNode, currentModuleId, Secure, Browser, PreReqHashTable;
var bComplete = false;
//var top.bComplete = new bCompletevar();
try { document.dir = "ltr"; var PageTitle = "Corporate 1.0.0.0"; document.onmouseup = function () { window.status = PageTitle; }; document.onmousedown = function () { window.status = PageTitle; }; document.onmousemove = function () { window.status = PageTitle; }; document.onmouseclick = function () { window.status = PageTitle; }; } catch (ex) { };

function d(id) { return document.getElementById(id); };

$(document).ready(function () {
    try {
        Secure = new SecureFunctions();
        Secure.DoEnforceSecurity();
        //d("progress").className = "ProgreeShowImg";
        var response = $.ajax({
            type: "POST",
            data: "{}",
            async: false,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/GetJsonTree",
            success: GetManifestTreeSuccess,
            error: GetManifestTreeFailure
        });
        d("frmEditNotes").src = requestPath + "/Utility/Calculator.htm";
    } catch (e) {// d("progress").className = "ProgreeHideImg"; 
    }
});


function closeandNavigate() {
    if (typeof (ICICICorp) != "undefined" && ICICICorp == "1") {
        if (window.confirm("Are you sure you want to close course ")) {
            window.close();

            if (isParticipant != null && isParticipant == "True") {
                if (Enrolled_CID != "" && Enrolled_CID == "1")
                    window.opener.location.href = "/ICICIPru/ICICIPro/CourseLanding.aspx?CourseId=" + Course_ID + "&EnrolledCourse=1";
                else
                    window.opener.location.href = "/ICICIPru/ICICIPro/CourseLanding.aspx?CourseId=" + Course_ID + "&Pid=" + Program_ID + "&CourseRef=1";
            }
        }
        else {
            return;
        }
    }
    else {
        if (!window.opener.closed) {
            if (CoursePreferences.Tracking.TrackingEnabled) {
                window.opener.location.href = window.opener.location.href;
            }
            window.close();
        }
    }
}

function UpdateTotalTime(EName, Evalue, ContentStructureId) {
    try {
        var myJson = { ElementName: EName, ElementValue: Evalue, CSId: ContentStructureId };
        var message = JSON.stringify(myJson, function (key, value) { return value; });
        var response = $.ajax({
            type: "POST",
            async: false,
            data: message,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/UpdateTotalTime",
            success: hlrUpdateTotalTimeSuccess,
            error: hlrUpdateTotalTimeFailure
        });
        if (response.status == 200 && response.readyState == 4) {
        }
    } catch (e) { alert(e); }
}

function hlrUpdateTotalTimeSuccess(objResponse) {

}
function hlrUpdateTotalTimeFailure(objResponse) {

}

function GetelementValue(CSId, SElementName) {
    try {
        var myJson = { csId: CSId, strElementName: SElementName };
        var message = JSON.stringify(myJson, function (key, value) { return value; });
        var msResponse = $.ajax({
            type: "POST",
            async: false,
            data: message,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/GetElementValue",
            success: hlrGetElementValueSuccess,
            error: hlrGetElementValueFailure
        });
        if (msResponse.status == 200 && msResponse.readyState == 4) {
            msResponse = eval('(' + msResponse.responseText + ')');
            return msResponse.d;
        }
        else {
            return "";
        }
    } catch (e) { alert(e); }
}

function hlrGetElementValueSuccess(objResponse) {

}
function hlrGetElementValueFailure(objResponse) {

}
function GetManifestTreeSuccess(response1) {
    response = (response1 != null) ? response1.d : response1;
    if (response != null) {
        if (response.IsSessionExpired) {
            alertandnavigate();
        }
        else {
            try {
                var Jsondata = response.TreeDetails;
                //alert("Jsondata" + Jsondata);
                //alert("JsonString" + response.JsonString);
                NodeDetails = eval('(' + response.JsonString + ')');
                //alert(NodeDetails);
                PreReqHashTable = eval('(' + response.PreReqHashTable + ')');
                CoursePreferences = response.Preferences;
                UpdateHashValues();
                if (typeof (IsAssignment) != "undefined" && IsAssignment == true)
                    CoursePreferences.Tracking.TrackingEnabled = false;

                if (response.Preferences.Tracking.TrackTimeRestriction && response.ModuleDetails != null) { ModuleDetails = response.ModuleDetails; }
                try {
                    generateMainDiv(ResId, CourseName);
                }
                catch (Ex) {
                }
                initializeObjects();
                if (CoursePreferences.DefaultNodeId != CoursePreferences.FirstScoId) {
                   // if (window.confirm("Do you want to continue from Last Browsed Chapter?"))
                        CurrentActivityId = currentNodeId = CoursePreferences.DefaultNodeId
//                    else
//                        CurrentActivityId = currentNodeId = CoursePreferences.FirstScoId
                }
                else
                    CurrentActivityId = currentNodeId = CoursePreferences.FirstScoId;

                //d("progress").className = "ProgreeHideImg";
            } catch (ex) {
                //d("progress").className = "ProgreeHideImg"; // alert("Exception in GetManifestTreeSuccess : " + ex.message); 
            }
            //            debugger;
            //            for (var eachnode in NodeDetails) {
            //                if (ResId == eachnode) {
            //                    CurrentActivityId = currentNodeId = eachnode;
            //                    selectedNodeChangeForAll(eachnode, NodeDetails[eachnode].title);
            //                }
            //            }
        }
    }
    else {
        //        d("progress").className = "ProgreeHideImg"; // alert("Exception in GetManifestTreeSuccess : null response"); 
        //        closeandNavigate();
    }
};

function GetManifestTreeFailure(data) {
    //    alert(data.responseText);
};

function UpdateHashValues() {
    try {

        for (var eachnode in NodeDetails) {
            var Eachobject = NodeDetails[eachnode];
            if (PreReqHashTable[NodeDetails[eachnode].Identifier] != null) {
                PreReqHashTable[NodeDetails[eachnode].Identifier].CompletedStatus = NodeDetails[eachnode].iscompleted;
                PreReqHashTable[NodeDetails[eachnode].Identifier].ContentStructureId = eachnode;
            }
        }
    }
    catch (Ex) {
    }
}

function initializeObjects() {
    if (!CoursePreferences.Tracking.TrackingEnabled) {
        var type = null;
        if (CoursePreferences.Version.toLowerCase() == "scorm 1.2" || CoursePreferences.Version.toLowerCase() == "scorm1p2")
            type = "scorm1p2";
        else
            type = "scorm1p3";
        switch (type) {
            case "scorm1p2":
                //top.API = new CommunicationSessionObject();
                top.API = new LMSAPI();
                //  LMSRetrieveFromDB();
                break
            case "scorm1p3":
                top.API_1484_11 = new CommunicationSessionObject();

                break
        }
    }
    else {
        switch (CoursePreferences.Version.toLowerCase()) {
            case "scorm1p2":
                top.API = new LMSAPI();
                break
            case "scorm1p3":
                top.GlobalObject = new GlobalObject();
                top.GlobalObject.getAllXMLObjects()
                top.API_1484_11 = new CommunicationSessionObject();
                top.API_1484_11.strCurrentSCOInstance = 121;
                break
        }
    }
};

function CheckForPreRequisities(NodeId) {

    try {
        if (!CoursePreferences.Tracking.TrackingEnabled)
            return true;
        else {
            if (PreReqHashTable[NodeDetails[NodeId].Identifier] != null && PreReqHashTable[NodeDetails[NodeId].Identifier].Adlcp != null && PreReqHashTable[NodeDetails[NodeId].Identifier].Adlcp.Identifiers.length > 0) {
                for (i = 0; i < PreReqHashTable[NodeDetails[NodeId].Identifier].Adlcp.Identifiers.length; i++) {
                    if (PreReqHashTable[PreReqHashTable[NodeDetails[NodeId].Identifier].Adlcp.Identifiers[i]].CompletedStatus == false)
                        return false;
                }
            }
        }
        return true;
    }
    catch (ex) {
    }
}

function selectedNodeChange(NODE, TREE_OBJ) {
    if (CheckForPreRequisities(NODE.id)) {
        //        HideToolImages();
        //        CheckNodeImageStatusandChange(currentNodeId);
        currentNodeText = (typeof (NODE.innerText) != "undefined") ? NODE.innerText : NODE.textContent;
        $.tree_reference('JQTreeview').toggle_branch($('#' + NODE.id));
        AssignBlankPageToScource();

        if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
            if (currentModuleId == "undefined" || currentModuleId == undefined) {
                SetModuleTimer(NODE.id); if (_currentSeconds <= 0) { return; } currentModuleId = NodeDetails[NODE.id].parentid;
            }
            else {
                if (currentModuleId != NodeDetails[NODE.id].parentid) {
                    if (NodeDetails[NODE.id].type == "item" && NodeDetails[NODE.id].ishavingchild == "False") {
                        ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                        SetModuleTimer(NODE.id);
                        if (_currentSeconds <= 0) { return; }
                        currentModuleId = NodeDetails[NODE.id].parentid;
                    }
                    else {
                        if (TypeOfNode != "undefined" && TypeOfNode != undefined) {
                            ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                            ActivateCountDown("CountDownPanel", 5000, 1);
                        }
                        TypeOfNode = currentModuleId = "undefined";
                    }
                }
                else {
                    if (currentNodeId == NODE.id)
                        ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                }
            }
        }

        if (NodeDetails[NODE.id].ishavingchild != "True") {
            ShowHide(1, NODE.id, CoursePreferences.UserId, CoursePreferences.CourseId, CoursePreferences.CourseName, currentNodeText);
            if (CoursePreferences.Tracking.TrackingEnabled && CoursePreferences.Tracking.TrackingMode == "Sequence") {
                if (NodeDetails[NODE.id].prevsibling != "" && NodeDetails[NODE.id].prevsibling != "null") {
                    if (NodeDetails[NodeDetails[NODE.id].prevsibling].iscompleted) {
                        LoadContentUrl(NODE.id);
                    }
                    else {
                        if (TypeOfNode != "undefined" && TypeOfNode != undefined)
                            ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                        if (NodeDetails[NodeDetails[NODE.id].prevsibling].istoolstagged || NodeDetails[NodeDetails[NODE.id].prevsibling].isprereq || NodeDetails[NodeDetails[NODE.id].prevsibling].resourceid == "0") {
                            if (!NodeDetails[NODE.id].iscompleted)
                                GetPreviousNodeStatus(NODE.id);
                            else
                                LoadContentUrl(NODE.id);
                        }
                        else {
                            ActivateCountDown("CountDownPanel", 5000, 1);
                            alert('Previous Lesson not Completed');
                        }
                    }
                }
                else {
                    if (CoursePreferences.FirstScoId == NODE.id) { LoadContentUrl(NODE.id); }
                    else { if (!NodeDetails[NODE.id].ishavingchild) { GetPreviousNodeStatus(NODE.id); } }
                }
            }
            else {
                LoadContentUrl(NODE.id);
            }
        }
    }
    else {
        alert("Please Complete the Prerequisities Chapter");
        AssignBlankPageToScource();
    }
};

function LoadContentUrl(NodeId) {
    try {
        //CheckNodeImageStatusandChange(currentNodeId);
        currentNodeId = NodeId;

        if (CoursePreferences.Tracking.TrackingEnabled) {
            if ((!NodeDetails[NodeId].iscompleted) && IsResoureActivity(NodeId)) { ChangeNodeColor(currentNodeId, "paper_last_inprog.gif"); }
        }

        if (typeof (NodeDetails[NodeDetails[NodeId].resourceid]) != "undefined") {
            if (IsVideo(NodeDetails[NodeDetails[NodeId].resourceid].url)) {
                d('testContent').src = requestPath + "/VideoStream/VideoStream.aspx?Name=" + NodeDetails[NodeDetails[NodeId].resourceid].url;
                if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                    if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                    CurrentActivityId = NodeId; TypeOfNode = "video";
                }
                ChangeNodeStatus(NodeId);
            }
            else if (IsResourceFile(NodeDetails[NodeDetails[NodeId].resourceid].url)) {
                d("testContent").src = requestPath + "/ContentFrame.htm?CURL=" + NodeDetails[NodeDetails[NodeId].resourceid].url;
                if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                    if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                    CurrentActivityId = NodeId; TypeOfNode = "resource";
                }
                ChangeNodeStatus(NodeId);
            }
            else {
                if (NodeDetails[NodeDetails[NodeId].resourceid].resourcetype == "imsqti_xmlv1p2" || NodeDetails[NodeDetails[NodeId].resourceid].resourcetype == "imsqti_xmlv2p0") {
                    d("testContent").src = requestPath + '/Test/QuestionAndTest.aspx?csid=' + NodeId;
                    if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                        if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                        CurrentActivityId = NodeId; TypeOfNode = "test";
                    }
                }
                else {

                    //  alert(requestPath + "/ContentFrame.htm?CURL=" + NodeDetails[NodeDetails[NodeId].resourceid].url);
                    try {
                        d("testContent").src = requestPath + "/ContentFrame.htm?CURL=" + NodeDetails[NodeDetails[NodeId].resourceid].url;
                        if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                            if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                            CurrentActivityId = NodeId; TypeOfNode = "sco";
                        }
                    }
                    catch (e) { }



                }

            }
            ToggleMenu();
        }
        else if ((typeof (NodeDetails[NodeId]) != "undefined") && NodeDetails[NodeId].isprereq) {
            d("divTestMessage").style.display = "block"; d("divTests").style.display = "none";
            if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                CurrentActivityId = NodeId; TypeOfNode = "test";
            }
            return Popup(700, 160, $('#divMessage'), "Test", false);
        }
        else if ((typeof (NodeDetails[NodeId]) != "undefined") && NodeDetails[NodeId].istoolstagged) {
            GetTools(NodeId);
            if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                CurrentActivityId = NodeId; TypeOfNode = "tools";
            }

        }
        //if (pauseTime == "true") {
        SetModuleTimer(NodeId)
        //}
    }
    catch (ex) {
    }
};
function ComputeTimeForActivities(obj, id, statusRequired) {
    if (TimerCalled == "true")
        ComputeTimerForActivity(id);

    SetTimerForActivity();
    if (TimeSpent != "" && TimeSpent != "undefined" && obj == "") {
        if (statusRequired == "test" || statusRequired == "sco" || statusRequired == "tools" || statusRequired == "undefined") { SetActivitiesBrowsedStatus(id, false); }
        else { SetActivitiesBrowsedStatus(id, true); }
    }
};
function IsResoureActivity(NodeId) {
    if ((NodeDetails[NodeId].istoolstagged || NodeDetails[NodeId].isprereq || NodeDetails[NodeId].resourceid != "0") && !NodeDetails[NodeId].ishavingchild)
        return true;
    else
        return false;
};
function GetPreviousNodeStatus(NodeId) {
    try {
        SetModuleTimer(NodeId);
        var myJson = { CurrentNodeID: NodeId, userId: CoursePreferences.UserId, courseAssetId: CoursePreferences.CourseAssetId, moduleDetails: ModuleDetails };
        var message = JSON.stringify(myJson, function (key, value) { return value; });
        var response = $.ajax({
            type: "POST",
            async: false,
            data: message,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/GetPreviousNodeStatus",
            success: GetPreviousNodeStatusSuccess,
            error: GetPreviousNodeStatusFailure
        });
    } catch (e) { }
};

function GetPreviousNodeStatusSuccess(objResponse) {
    objResponse = (objResponse != null) ? objResponse.d : objResponse;
    if (objResponse != null && objResponse[0] != null && objResponse[0] != "timeout") {
        if (objResponse[0] == "completed" && objResponse[1] != null) {
            if (objResponse[3] != null && objResponse[3] == "yes") { ChangeNodeStatus(objResponse[2]); }
            currentNodeId = objResponse[1];
            LoadContentUrl(currentNodeId);
        }
        else {
            if (TypeOfNode != undefined && TypeOfNode != "undefined" && CurrentActivityId != undefined && CurrentActivityId != "undefined")
                ComputeTimerForActivity(CurrentActivityId);
            ActivateCountDown("CountDownPanel", 5000, 1); alert('Previous Lesson not Completed');
        }
    }
    else {
        alertandnavigate();
    }
};

function GetPreviousNodeStatusFailure(objStatus) {// alert(objStatus.responseText);

};

function GetTools(NodeId) {
    try {
        currentNodeId = NodeId;
        var myJson = { strContentStructureId: NodeId, courseAssetId: CoursePreferences.CourseAssetId };
        var message = JSON.stringify(myJson, function (key, value) { return value; });
        var response = $.ajax({
            type: "POST",
            async: false,
            data: message,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/GetTaggedTools",
            success: GetToolsSuccess,
            error: GetToolsFailure
        });
    } catch (e) { alert("Error in GetTools"); }
};

function GetToolsSuccess(objResponse) {
    objResponse = (objResponse != null) ? objResponse.d : objResponse;
    if (objResponse != null) {
        try {
            for (i = 0; i < objResponse.length; i++) {
                switch (objResponse[i].WebToolType) {
                    case "Blog":
                        d("liBlog").style.display = "block";
                        return Popup(700, 160, $('#divBlogMessage'), "Activity", false);
                        break;
                    case "Collaboration":
                        break;
                    case "DiscussionForum":
                        d("liDF").style.display = "block";
                        return Popup(700, 160, $('#divDFMessage'), "Activity", false);
                        break;
                    case "Podcast":
                        d("liPodcast").style.display = "block";
                        break;
                    case "RSS":
                        d("liRSS").style.display = "block";
                        break;
                    case "Wiki":
                        d("liWiki").style.display = "block";
                        break;
                }
            }
        } catch (e) { alert("Exception in GetToolsSuccess"); }
    }
};

function GetToolsFailure(data) {
    //    alert(data.ResponseText); 
};

function GetPreTests() {
    try {
        var myJson = { ContentstructureId: currentNodeId };
        var message = JSON.stringify(myJson, function (key, value) { return value; });
        var response = $.ajax({
            type: "POST",
            async: false,
            data: message,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/GetPreRequisites",
            success: GetPreTestsSuccess,
            error: GetPreTestsFailure
        });
    } catch (e) { alert("Exception in GetPreTests"); }
};

function GetPreTestsSuccess(ListOfTests) {
    ListOfTests = (ListOfTests != null) ? ListOfTests.d : ListOfTests;
    if (ListOfTests != null) {
        d("divTests").style.display = "block";
        d("divTestMessage").style.display = "none";
        var table = document.createElement("table"); var tbody = document.createElement("tbody"); table.setAttribute("cellPadding", "0px"); table.setAttribute("cellSpacing", "0px"); table.setAttribute("width", "100%"); table.setAttribute("border", 1);
        var thMinScore = "";
        var tr = document.createElement("tr");
        var thTestName = document.createElement("th"); thTestName.setAttribute("width", "40%"); thTestName.setAttribute("align", "center"); thTestName.innerHTML = "Name"; tr.appendChild(thTestName);
        thMinScore = document.createElement("th"); thMinScore.setAttribute("width", "20%"); thMinScore.setAttribute("align", "center"); thMinScore.innerHTML = "Minimum score in %"; tr.appendChild(thMinScore);
        thMinScore = document.createElement("th"); thMinScore.setAttribute("width", "15%"); thMinScore.setAttribute("align", "center"); thMinScore.innerHTML = "No.of attempts left"; tr.appendChild(thMinScore);
        thMinScore = document.createElement("th"); thMinScore.setAttribute("width", "10%"); thMinScore.setAttribute("align", "center"); thMinScore.innerHTML = "Completed"; tr.appendChild(thMinScore); tbody.appendChild(tr);
        for (i = 0; i < ListOfTests.length; i++) {
            tr = document.createElement("tr"); var tdTestName = document.createElement("td"); tdTestName.setAttribute("width", "40%"); tdTestName.setAttribute("align", "center"); tdTestName.setAttribute("id", ListOfTests[i][0]);
            var aTestName = document.createElement("a"); aTestName.setAttribute("id", "aTestName" + ListOfTests[i][0]); aTestName.setAttribute("href", "#"); aTestName.setAttribute("onclick", "javascript:TakeNodeTest('" + ListOfTests[i][0] + "','" + ListOfTests[i][6] + "','" + ListOfTests[i][7] + "',this)"); anchortext = document.createTextNode(ListOfTests[i][7]); aTestName.appendChild(anchortext);

            if (ListOfTests[i][2] == "True") { disableAnchor(aTestName, true) }
            tdTestName.appendChild(aTestName);
            tr.appendChild(tdTestName);
            var tdMinScore = document.createElement("td"); tdMinScore.setAttribute("width", "20%"); tdMinScore.setAttribute("align", "center"); tdMinScore.setAttribute("id", "tdscore" + ListOfTests[i][0]); tdMinScore.innerHTML = ListOfTests[i][3]; tr.appendChild(tdMinScore);
            var tdNoOfAttempt = document.createElement("td"); tdNoOfAttempt.setAttribute("width", "20%"); tdNoOfAttempt.setAttribute("align", "center"); tdNoOfAttempt.setAttribute("id", "tdattempts" + ListOfTests[i][0]); tdNoOfAttempt.innerHTML = ListOfTests[i][5]; tr.appendChild(tdNoOfAttempt);
            var tdStatus = document.createElement("td"); tdStatus.setAttribute("width", "10%"); tdStatus.setAttribute("align", "center"); tdStatus.setAttribute("id", ListOfTests[i][0]);
            if (ListOfTests[i][2] == "True") tdStatus.innerHTML = "<img id='imgstatus" + ListOfTests[i][0] + "' src='" + requestPath + "/Images/icn_success.gif'/>"; else tdStatus.innerHTML = "<img id='imgstatus" + ListOfTests[i][0] + "' src='" + requestPath + "/Images/Icon_wrong.gif'/>"; tr.appendChild(tdStatus); tbody.appendChild(tr);
            if (ListOfTests[i][2] == "True")
                ChangeNodeStatus(currentNodeId);
            //var tdReport = document.createElement("td");tdReport.setAttribute("width", "10%");tdReport.setAttribute("align", "center");tdReport.setAttribute("id", ListOfTests[i][0]);                                                                                                                                                                        
            //var aReport = document.createElement("a");aReport.setAttribute("PrereqId", ListOfTests[i][6]);aReport.setAttribute("id", "aReport"+ListOfTests[i][0]);aReport.setAttribute("href", "#");aReport.setAttribute("onclick", "javascript:GetTestReport('"+ListOfTests[i][0]+"','"+ListOfTests[i][6]+"',this)");anchortext = document.createTextNode('Report');aReport.appendChild(anchortext);
            //if(ListOfTests[i][2] != "True") { disableAnchor(aReport, true) }
            //tdReport.appendChild(aReport); 
            //tr.appendChild(tdReport);
        }
        table.appendChild(tbody);
        d("divTests").innerHTML = '<table cellPadding="3px" cellSpacing="0px" width="100%" border="1">' + table.innerHTML + '</table><br/><div style="text-align: center"><input type="button" id="btnTestCancel" value="Cancel" onclick="javascript:return closePopup(false, $(\'#divMessage\'));"/></div>';
    }
};
function GetPreTestsFailure(data) { //alert(data.responseText); 
};

function BookMarkNode() {
    if (CoursePreferences.BookMarkEnabled) {
        try {
            var nodeImageSplit = $("#" + currentNodeId).find("a").get()[0].style.backgroundImage.split("/")
            //if(nodeImageSplit[nodeImageSplit.length-1].replace(")", "") != "paper_last_inprog.gif")
            //{
            var myJson = { strContentStructureId: currentNodeId, strContentStructureName: currentNodeText, strCourseName: CoursePreferences.CourseName, packageAssetId: CoursePreferences.PackageAssetId };
            var message = JSON.stringify(myJson, function (key, value) { return value; });
            var response = $.ajax({
                type: "POST",
                async: false,
                data: message,
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                url: requestPath + "/AjaxMethods.aspx/CreateBookMark",
                success: OnBookMarkSuccess,
                error: OnBookMarkFailure
            });
            //}
            //else
            //{
            //   alert("Bookmark cannot be created until you complete the topic.");
            //}
        } catch (e) { alert("Exception in BookMarkNode"); }
    }
    else { alert("Bookmark preference not enabled"); }
};

function OnBookMarkSuccess(objBookMarkSuccess) {
    objBookMarkSuccess = (objBookMarkSuccess != null) ? objBookMarkSuccess.d : objBookMarkSuccess;
    if (objBookMarkSuccess != null) {
        if (objBookMarkSuccess == "timeout") {
            alertandnavigate();
        }
        else {
            var nodeImageSplit = $("#" + currentNodeId).find("a").get()[0].style.backgroundImage.split("/")
            switch (nodeImageSplit[nodeImageSplit.length - 1].replace(")", "")) {
                case "paper_last_comp.gif": ChangeNodeColor(currentNodeId, "paper_last_comp_bkm.gif"); break;
                case "paper_last_incomp.gif": ChangeNodeColor(currentNodeId, "paper_last_incomp_bkm.gif"); break;
                case "paper_last_inprog.gif": ChangeNodeColor(currentNodeId, "paper_last_inprog_bkm.gif"); break;
                case "paper_last.gif": ChangeNodeColor(currentNodeId, "paper_last_bkm.gif"); break;
                default: ChangeNodeColor(currentNodeId, "paper_last_bkm.gif"); break;
            }
            d("lblmessage").className = objBookMarkSuccess.split(',')[0];
            d("lblmessage").innerHTML = objBookMarkSuccess.split(',')[1];
            d("lblmessage").style.display = "block";
            d("MessageHolder").className = "FS_messageBox";
        }
    }
};

function OnBookMarkFailure(objBookMarkFailure) { //alert(objBookMarkFailure.ResponseText); 
};

function GetScorefromtest(TestScore, TestGrade) {
    var ResponseImg;
    var maxattempt = parseInt(d("tdattempts" + CurrentTestAssetId).innerHTML);
    maxattempt = maxattempt - 1;
    d("tdattempts" + CurrentTestAssetId).innerHTML = maxattempt;
    if (parseInt(TestScore) >= parseInt(d("tdscore" + CurrentTestAssetId).innerHTML)) {
        SetDefaultBrowsedStatus();
        disableAnchor(d("aTestName" + CurrentTestAssetId), true);
        //        var areport = d("aReport" + CurrentTestAssetId);     
        //        disableAnchor(areport,false);
        //        areport.setAttribute("onclick", "javascript:GetTestReport('"+CurrentTestAssetId +"','"+ areport.attributes["PrereqId"].value+"',this)")
        d("imgstatus" + CurrentTestAssetId).src = requestPath + "/Images/icn_success.gif";
        alert("Well done! You can move on to the next Topic now.");
        closePopup(false, $('#divMessage'));
    }
    else {
        switch (maxattempt) {
            case 0:
                disableAnchor(d("aTestName" + CurrentTestAssetId), true);
                d("imgstatus" + CurrentTestAssetId).src = requestPath + "/Images/icn_success.gif";
                //var areport = d("aReport" + CurrentTestAssetId);     
                //disableAnchor(areport,false);                
                //areport.setAttribute("onclick", "javascript:GetTestReport('"+CurrentTestAssetId +"','"+ areport.attributes["PrereqId"].value+"',this)")
                SetDefaultBrowsedStatus();
                alert("Sorry, you can move on to the next Topic now.");
                closePopup(false, $('#divMessage'));
                break;
            case 1:
                alert("Sorry! Your score is still below the required level. You need to go through the Course again and then attempt the Assessment.");
                break;
            default:
                alert("Sorry! Your score was below the required level. Please click on test name to take the Assessment again.");
                break;
        }
    }
};
function SetActivitiesBrowsedStatus(nodeId, statusRequired) {
    try {
        if (CoursePreferences.Tracking.TrackingEnabled) {
            if (nodeId != undefined && nodeId != "undefined" && nodeId != "") {
                var myJson = { contentstructureAssetId: nodeId, userId: CoursePreferences.UserId, courseId: CoursePreferences.CourseId, packageAssetId: CoursePreferences.PackageAssetId, timeSpent: TimeSpent, isStatusRequired: statusRequired, strVersion: CoursePreferences.Version };
                var objScheduleRequest = JSON.stringify(myJson, function (key, value) { return value; });
                var response = $.ajax({
                    type: "POST",
                    data: objScheduleRequest,
                    async: false,
                    contentType: "application/json; charset=utf-8",
                    dataType: "json",
                    url: requestPath + "/AjaxMethods.aspx/SetDefaultBrowsedStatus"
                });
                if (response.status == 200 && response.readyState == 4) {
                    if (response.responseText.toLowerCase() == "timeout") {
                        alertandnavigate();
                    }
                }
            }
        }
    } catch (ex) {// alert("Exception in SetDefaultBrowsedStatus : " + ex.message);
    } TimeSpent = "";
};

function SetDefaultBrowsedStatus() {
    try {
        if (CoursePreferences.Tracking.TrackingEnabled) {
            var myJson = { contentstructureAssetId: currentNodeId, userId: CoursePreferences.UserId, courseId: CoursePreferences.CourseId, packageAssetId: CoursePreferences.PackageAssetId, timeSpent: TimeSpent, isStatusRequired: true, strVersion: CoursePreferences.Version };
            var objScheduleRequest = JSON.stringify(myJson, function (key, value) { return value; });
            var response = $.ajax({
                type: "POST",
                data: objScheduleRequest,
                async: false,
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                url: requestPath + "/AjaxMethods.aspx/SetDefaultBrowsedStatus"
            });
            if (response.status == 200 && response.readyState == 4) {
                if (response.responseText.toLowerCase() == "timeout") {
                    alertandnavigate();
                }
                if (response.responseText.toLowerCase() == "true")
                    ChangeNodeStatus(currentNodeId);
            }
        }
    } catch (ex) {// alert("Exception in SetDefaultBrowsedStatus : " + ex.message); 
    }
};

function alertandnavigate() {
    try {
        if (window.opener != null) {
            window.opener.KillSession();
        }
        closeandNavigate();
    }
    catch (ex)
    { }
}

function TakeNodeTest(testAssetId, PreReqId, TestTitle, objanchorTest) {
    try {
        if (objanchorTest.style.color == "gray") {
            return false; //GetTestReport(testAssetId,PreReqId);
        }
        else {
            var d1 = new Date()
            var gmtHours = d1.getTimezoneOffset() / 60;
            CurrentTestAssetId = testAssetId;
            var myJson = { TestAssetid: testAssetId, strTimeZone: gmtHours, assessmentId: PreReqId };
            var objScheduleRequest = JSON.stringify(myJson, function (key, value) { return value; });
            var response = $.ajax({
                type: "POST",
                data: objScheduleRequest,
                async: false,
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                url: requestPath + "/AjaxMethods.aspx/ScheduleTest",
                success: ScheduleTestSuccess,
                error: ScheduleTestFailure
            });
        }
    } catch (e) { //d("progress").className = "ProgreeHideImg"; 
    }
};

function ScheduleTestSuccess(objResponseUrl) {
    objResponseUrl = (objResponseUrl != null) ? objResponseUrl.d : objResponseUrl;
    x = screen.width; y = screen.height; wth = x - 20; ht = y - 20; lft = 0; tp = 0;
    window.open(objResponseUrl, '', 'width=' + wth + ',height=' + ht + ',top=0,left=0,fullscreen=yes,toolbars=no,resizable=yes,scrollbars=yes,minimize=no,maximize=yes,border=thin,status=no,menubars=no', "_self");
};

function ScheduleTestFailure(data) { //alert("ScheduleTestFailure" + data.d.responseText);
};

//function GetTestReport(testAssetId, PreReqId)
//{       
//    try
//    {
//        var myJson = { strAssessmentId : testAssetId, userId : CoursePreferences.UserId, strPrerequisiteId : PreReqId};
//        var message = JSON.stringify(myJson, function(key, value) { return value; });
//        var response=$.ajax({
//            type: "POST",
//            data: "{}",
//            async: false,
//            data: message,
//            contentType: "application/json; charset=utf-8",
//            dataType: "json",
//            url: requestPath + "/AjaxMethods.aspx/GetParticipantTestReport",
//            success: OnSuccessGetTestReport,
//            error: OnFailureGetTestReport
//        });
//        
//     }catch(e){alert("Exception in GetTestReport");};
//};

//function OnSuccessGetTestReport(ObjResponseStatus)
//{
//    try {
//        if(ObjResponseStatus != null)
//        {
//            var wth = screen.width - 15;  var hgt = screen.height - 15;
//            ftures = "menubar=0,status=no,toolbar=0,resizable=yes,scrollbars=yes,width=" + wth + ",height=" + hgt + ",left="+ 0 +",top=" + 0
//            ReportURL = requestPath + "/Report/ParticipantReport.aspx?cboContent=" + ObjResponseStatus[1] +'&cboAssessment='+ ObjResponseStatus[2] +'&cboSchedule='+ ObjResponseStatus[0] +'&Participants='+ CoursePreferences.UserId;  
//            window.open(ReportURL,"",ftures);
//        }
//        else
//        {
//            alert("No Record(s) found in OnSuccessGetTestReport");
//        }
//    }catch(ex){}                
//};
//    
//function OnFailureGetTestReport(ObjResponseStatus){alert(ObjResponseStatus.responseText);};

function ChangeNodeColor(NodeId, NodeImage) { $("#" + NodeId).find("a").get()[0].style.backgroundImage = 'url(' + "/" + VDname + "/images/" + NodeImage + ')'; };

function ChangeNodeStatus(NodeId) {
    NodeDetails[NodeId].iscompleted = true;
    PreReqHashTable[NodeDetails[NodeId].Identifier].CompletedStatus = true;
    if (CoursePreferences.Tracking.TrackingEnabled) {
        //CheckNodeImageStatusandChange(NodeId);
    }
};

function IsVideo(Url) {
    if (Url.toLowerCase().lastIndexOf('.flv') > 0) { return true; } else { return false; }
};

function IsResourceFile(Url) {
    if (Url.toLowerCase().lastIndexOf('.doc') > 0 || Url.toLowerCase().lastIndexOf('.pdf') > 0 || Url.toLowerCase().lastIndexOf('.ppt') > 0 || Url.toLowerCase().lastIndexOf('.txt') > 0) { return true; } else { return false; }
};

//function CheckNodeImageStatusandChange(NodeId) {
//    try {
//        var nodeImageSplit = $("#" + NodeId).find("a").get()[0].style.backgroundImage.split("/")
//        switch (nodeImageSplit[nodeImageSplit.length - 1].replace(")", "")) {
//            case "paper_last_inprog_bkm.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(NodeId, "paper_last_comp_bkm.gif") } else ChangeNodeColor(currentNodeId, "paper_last_incomp_bkm.gif"); break;
//            case "paper_last_inprog.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(NodeId, "paper_last_comp.gif") } else ChangeNodeColor(currentNodeId, "paper_last_incomp.gif"); break;
//            case "paper_last_incomp.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(NodeId, "paper_last_comp.gif") } else ChangeNodeColor(currentNodeId, "paper_last_incomp.gif"); break;
//            case "paper_last_comp.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(NodeId, "paper_last_comp.gif") } else ChangeNodeColor(currentNodeId, "paper_last_incomp.gif"); break;
//            case "paper_last_comp_bkm.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(NodeId, "paper_last_comp_bkm.gif") } else ChangeNodeColor(currentNodeId, "paper_last_comp_bkm.gif"); break;
//            case "paper_last_incomp_bkm.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(NodeId, "paper_last_comp_bkm.gif") } else ChangeNodeColor(currentNodeId, "paper_last_incomp_bkm.gif"); break;
//            //            case "paper_last_inprog_bkm.gif": if (NodeDetails[NodeId].iscompleted) { ChangeNodeColor(currentNodeId, "paper_last_comp_bkm.gif") } else ChangeNodeColor(currentNodeId, "paper_last_inprog_bkm.gif"); break;          
//            default: break;
//        }
//    } catch (ex) { }
//};

function disableAnchor(obj, disable) {
    if (disable) {
        var href = obj.getAttribute("href");
        if (href && href != "" && href != null) { obj.setAttribute('href_bak', href); }
        obj.removeAttribute('href'); obj.removeAttribute('onclick');
        obj.style.color = "gray";
        obj.style.cursor = "default";
    }
    else {
        obj.setAttribute('href', obj.attributes['href_bak'].nodeValue);
        obj.style.color = "blue";
        obj.style.cursor = "pointer";
    }
};

function OpenPopUp() { Popup(300, 150, $('#divMessage'), "Title", false) };

function OpenPreferences(preferenceType) {
    try {
        switch (preferenceType) {
            case 'relatedlink': OpenToolsWindow('rl', 2); break;
            case 'files': OpenToolsWindow('ref', 2); break;
            case 'cmail': OpenToolsWindow('cmail', 0); break;
            case 'email': OpenToolsWindow('email', 0); break;
            case 'notes': OpenToolsWindow('notes', 2); break;
            case 'wiki': OpenToolsWindow('w', 1); break;
            case 'blog': OpenToolsWindow('b', 1); break;
            case 'discussionforum': OpenToolsWindow('d', 1); break;
            case 'rss': OpenToolsWindow('r', 1); break;
            case 'podcast': OpenToolsWindow('p', 1); break;
            case 'bookmark': BookMarkNode(); break;

        }
    } catch (e) { }
};

function OpenToolsWindow(assetType, ToolType) {
    var string = null;
    if (ToolType == 1) {
        if (assetType == "w")
            string = "Wiki";
        else if (assetType == "b")
            string = "Blog";
        else if (assetType == "d")
            string = "Discussionforum";
        else if (assetType == "p")
            string = "Podcast";
        else
            string = "RSS";
        AssignBlankPageToScource();
        return Popup(780, 600, requestPath + '/DisplayTools.aspx?csid=' + currentNodeId + "&assetType=" + assetType + "&courseassetid=" + CoursePreferences.CourseAssetId + "&IsViewTool=0", string, true);
    }
    else if (ToolType == 0) {
        if (CheckPreferenceExistence(assetType)) {
            if (assetType == "cmail")
                string = "Cmail";
            else
                string = "Email";
            AssignBlankPageToScource();
            return Popup(450, 300, requestPath + '/Mail/SendMail.aspx?mailType=' + assetType + '&userid=' + CoursePreferences.UserId, string, true);
        }
        else {
            alert("Preference not enabled");
        }
    }
    else {
        if (CheckPreferenceExistence(assetType)) {

            if (assetType == "rl")
                string = "Related Links";
            else if (assetType == "ref")
                string = "Files";
            else
                string = "Notes";
            AssignBlankPageToScource();
            return Popup(700, 500, requestPath + '/StudentLinks.aspx?Type=' + assetType + "&csid=" + currentNodeId, string, true);
        }
        else {
            alert("Preference not enabled");
        }
    }
};

function CheckPreferenceExistence(assetType) {
    var status = false;
    switch (assetType) {
        case "notes": status = CoursePreferences.ReferenceNotesEnabled; break;
        case "rl": status = CoursePreferences.RelatedlinksEnabled; break;
        case "ref": status = CoursePreferences.ReferencefilesEnabled; break;
        case "cmail": status = CoursePreferences.CmailEnabled; break;
        case "email": status = CoursePreferences.EmailEnabled; break;
    }
    return status;
};

function HideToolImages() {
    if (CoursePreferences.Player == 1) {
        d("liBlog").style.display = "none";
        d("liDF").style.display = "none";
        d("liPodcast").style.display = "none";
        d("liRSS").style.display = "none";
        d("liWiki").style.display = "none";
    }
};

function messageCloseRef() { d("MessageHolder").className = "FS_messageClosed"; d("lblmessage").innerHTML = ""; };

function AssignBlankPageToScource() { d("testContent").src = requestPath + "/blank.htm"; };

function SetTimerForActivity() { startTimer(); TimerCalled = "true"; };

function ComputeTimerForActivity(NodeId) { computeTime(NodeId); TimerCalled = "false"; };

function startTimer() { startDate = new Date().getTime(); };

function computeTime(NodeId) {
    if (startDate != 0) {
        var currentDate = new Date().getTime();
        var elapsedSeconds = Math.floor(((currentDate - startDate) / 1000));
        TimeSpent = convertTotalSeconds(elapsedSeconds);
        for (i = 0; i < ModuleDetails.length; i++) {
            if (ModuleDetails[i].ModuleAssetId == NodeDetails[NodeId].parentid) {
                ModuleDetails[i].TimeRemainingInSeconds = parseInt(ModuleDetails[i].TimeRemainingInSeconds) - parseInt(elapsedSeconds);
                ActivateCountDown("CountDownPanel", ModuleDetails[i].TimeRemainingInSeconds);
                break;
            }
        }
    } else { TimeSpent = "00:00:00"; }
};

function SetModuleTimer(NodeId) {
    if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
        for (i = 0; i < ModuleDetails.length; i++) {
            if (ModuleDetails[i].ModuleAssetId == NodeDetails[NodeId].parentid) {
                ActivateCountDown("CountDownPanel", ModuleDetails[i].TimeRemainingInSeconds); break;
            }
        }
    }
};

function convertTotalSeconds(timeSpent) {
    var strTime = "";
    var Hour = Math.floor(timeSpent / 3600);
    var Min = Math.floor((timeSpent - (Hour * 3600)) / 60);
    var Sec = timeSpent - (Hour * 3600) - (Min * 60);
    if (Hour < 10) { strTime += "0"; }; strTime += Hour + ":";
    if (Min < 10) { strTime += "0"; }; strTime += Min + ":";
    if (Sec < 10) { strTime += "0"; }; strTime += Sec;
    return strTime;
};
function CommitPreviousStatus() {
    if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
        if (currentModuleId != "undefined" && currentModuleId != undefined && CurrentActivityId != "undefined" && CurrentActivityId != undefined && TypeOfNode != "undefined" && TypeOfNode != undefined)
            ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
    }
    window.opener.CPWindow = null;
    var selTab = null;
    if (window.opener.selectedTab != null) {
        selTab = window.opener.selectedTab;
        if (selTab == '1')
            window.opener.location.href = window.opener.location.href;
        else
            window.opener.location.reload();
    }
    else
        window.opener.location.reload();
};
var listener = function () {
    if (window.opener.closed) {
        alert("As the main application is closed intentionally; you cannot continue to browse the course. Please relogin again!!!");
        window.close();
    }
};
//var interval = setInterval(listener, 10000);

//var listener1 = function () {
//CheckSessionExpiry()
//};
//var interval1 = setInterval(listener1, 180000);

function CheckSessionExpiry() {
    try {
        if (window.confirm("Your session is getting timedout Do you want to continue")) {
            var message = "{}";
            var response = $.ajax({
                type: "POST",
                data: message,
                async: false,
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                url: requestPath + "/AjaxMethods.aspx/CheckSessionExpiry"
            });
            if (response.status == 200 && response.readyState == 4) {
                var res = eval('(' + response.responseText + ')')
                if (res.d == "timeout") {
                    alertandnavigate();
                }
            }
        }
        else {
            alertandnavigate();
        }
    }
    catch (ex) {
    }
}
//setAwayTimeout(1800000); // 3 minutes
document.onAway = function () { CheckSessionExpiry() }
document.onBack = function (isIdle, isAway) {
}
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

window.onkeypress = keypress;

function keypress() {
   // alert("keypress event detected!");
}
function OpenSarasLMSTestClass() {
    this.OpenSarasLMSTest = OpenSarasLMSTest;
}
top.openpop = new OpenSarasLMSTestClass();
function OpenSarasLMSTest() {
    url1 = "/FutureGen/Corporate/TestsPopUp.aspx?PackageId=" + CoursePreferences.PackageAssetId + "&IsDashbord=1";
    Popup(500, 545, url1, 'Assessments', true);
}
function selectedNodeChangeForAll(NODE_Id, Title) {

    if (CheckForPreRequisities(NODE_Id)) {
        //HideToolImages();
        //CheckNodeImageStatusandChange(currentNodeId);
        //      currentNodeText = (typeof (NODE.innerText) != "undefined") ? NODE.innerText : NODE.textContent;
        currentNodeText = Title;

        AssignBlankPageToScource();

        if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
            if (currentModuleId == "undefined" || currentModuleId == undefined) {
                SetModuleTimer(NODE_Id); if (_currentSeconds <= 0) { return; } currentModuleId = NodeDetails[NODE_Id].parentid;
            }
            else {
                if (currentModuleId != NodeDetails[NODE_Id].parentid) {
                    if (NodeDetails[NODE_Id].type == "item" && NodeDetails[NODE_Id].ishavingchild == "False") {
                        ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                        SetModuleTimer(NODE_Id);
                        if (_currentSeconds <= 0) { return; }
                        currentModuleId = NodeDetails[NODE_Id].parentid;
                    }
                    else {
                        if (TypeOfNode != "undefined" && TypeOfNode != undefined) {
                            ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                            ActivateCountDown("CountDownPanel", 5000, 1);
                        }
                        TypeOfNode = currentModuleId = "undefined";
                    }
                }
                else {
                    if (currentNodeId == NODE_Id)
                        ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                }
            }
        }

        if (NodeDetails[NODE_Id].ishavingchild != "True") {

            if (CoursePreferences.Tracking.TrackingEnabled && CoursePreferences.Tracking.TrackingMode == "Sequence") {
                if (NodeDetails[NODE_Id].prevsibling != "" && NodeDetails[NODE_Id].prevsibling != "null") {
                    if (NodeDetails[NodeDetails[NODE_Id].prevsibling].iscompleted) {
                        LoadContentUrl(NODE_Id);
                    }
                    else {
                        if (TypeOfNode != "undefined" && TypeOfNode != undefined)
                            ComputeTimeForActivities('', CurrentActivityId, TypeOfNode);
                        if (NodeDetails[NodeDetails[NODE_Id].prevsibling].istoolstagged || NodeDetails[NodeDetails[NODE_Id].prevsibling].isprereq || NodeDetails[NodeDetails[NODE_Id].prevsibling].resourceid == "0") {
                            if (!NodeDetails[NODE_Id].iscompleted)
                                GetPreviousNodeStatus(NODE_Id);
                            else
                                LoadContentUrl(NODE_Id);
                        }
                        else {
                            ActivateCountDown("CountDownPanel", 5000, 1);
                            alert('Previous Lesson not Completed');
                        }
                    }
                }
                else {
                    if (CoursePreferences.FirstScoId == NODE_Id) { LoadContentUrl(NODE_Id); }
                    else { if (!NodeDetails[NODE_Id].ishavingchild) { GetPreviousNodeStatus(NODE_Id); } }
                }
            }
            else {
                LoadContentUrl(NODE_Id);
            }
        }
    }
    else {
        alert("Please Complete the Prerequisities Chapter");
        AssignBlankPageToScource();
    }
};

function generateMainDiv(ResId, title) {
    $("#lblChapter").text(title);
    LoadContentUrl1(ResId);
}

function LoadContentUrl1(NodeId) {
    try {
        if (ISSessionOut()) {
            sessionOut = true;
            fnDialog("Sorry your session has been completed", 'alert', 150);
        }
        currentNodeId = NodeId;
        var framename = 'testContent';
        if (typeof (NodeDetails[NodeId].resourceid) != "undefined") {

            if (NodeDetails[NodeId].resourcetype == "imsqti_xmlv1p2" || NodeDetails[NodeId].resourcetype == "imsqti_xmlv2p0" || NodeDetails[NodeId].resourcetype == "QTI" || NodeDetails[NodeId].resourcetype == "imsqti_item_xmlv2p0") {
                d(framename).src = requestPath + '/Test/QuestionAndTest.aspx?csid=' + GetEncryptedData(NodeId) + "&ishomeworkVal=" + ishomework + "&roleVal=" + role + "&testSuid=" + GetEncryptedData(testSuid) + "&testSchid=" + GetEncryptedData(testSchid);
                d(framename).className = "frmWdth_vas";
                if (ModuleDetails != null && ModuleDetails != "undefined" && ModuleDetails != undefined) {
                    if (CurrentActivityId != NodeId) { ComputeTimeForActivities('', CurrentActivityId, TypeOfNode); }
                    CurrentActivityId = NodeId; TypeOfNode = "test";
                }
            }
            else {
                try {
                    if (NodeDetails[NodeId].url.indexOf('http') == -1) {
                        d(framename).src = requestPath + "/ContentFrame.htm?CURL=" + 'http://' + location.hostname + NodeDetails[NodeId].url;
                    }
                    else {
                        d(framename).src = requestPath + "/ContentFrame.htm?CURL=" + NodeDetails[NodeId].url;
                    }
                    ComputeTimeForActivities('', CurrentActivityId, "sco");
                }
                catch (e) { }
            }
        }
        SetModuleTimer(NodeId)
    }
    catch (ex) {
    }
};

function ISSessionOut() {

    try {
        var message = "{}";
        var response = $.ajax({
            type: "POST",
            data: message,
            async: false,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath + "/AjaxMethods.aspx/CheckSessionExpiry"
        });
        if (response.status == 200 && response.readyState == 4) {
            var res = eval('(' + response.responseText + ')')
            if (res.d == "timeout") {

                return true;
            }
            else {

                return false;
            }

        }
    }
    catch (ex) {
    }
}

