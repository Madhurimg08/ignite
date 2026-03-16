function SequencingNavigation(NavRequest) {
    //    try
    //    {
    //debugger
    var strTarget, strOrigRequest;
    if (TrackCurrentActivity == "0")
        if (TrackingModel[TrackCurrentActivity].GlobalStateInformation.SuspendedActivity != "false")
            NavRequest = "resumeall";
    if (NavRequest.toLowerCase().indexOf("choice") > -1) {
        strOrigRequest = NavRequest;
        NavRequest = NavRequest.substring(NavRequest.indexOf("=") + 1);
        strTarget = NavRequest.substring(0, NavRequest.indexOf("}"));
        NavRequest = "choice";
    }
    switch (NavRequest.toLowerCase()) {
        case "start":
            if (TrackCurrentActivity == "0")
                SequencingRequest(NavRequest);
            else
                return false;
            break;
        case "continue":
            if (TrackCurrentActivity == "0")
                return false;
            var objcontmode = getAttributeValue("objManifestSequencingInfo['" + contentStructure[TrackCurrentActivity].parent + "'].controlMode.flow")
            if (contentStructure[RootId].id != TrackCurrentActivity && ((objcontmode == undefined) ? "null" : objcontmode) == "true") {
                if (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive") == "true") {
                    if (TerminationRequest("exit"))
                        SequencingRequest(NavRequest);
                    else
                        return true;
                }
            }
            break;
        case "previous":
            if (TrackCurrentActivity == "0")
                return false;
            var objcontmode = getAttributeValue("objManifestSequencingInfo['" + contentStructure[TrackCurrentActivity].parent + "'].controlMode")
            if (contentStructure[RootId].id != TrackCurrentActivity) {
                if (((objcontmode == undefined) ? "null" : objcontmode.flow) == "true" && ((objcontmode == undefined) ? "null" : objcontmode.ForwardOnly) != "true") {
                    if (TerminationRequest("exit"))
                        SequencingRequest(NavRequest);
                    else
                        return true;
                }
            }
            break;
        case "forward":
            return false;
        case "backward":
            return false;
        case "choice":
            if (contentStructure[strTarget] == undefined)
                return false;
            if (strTarget == RootId || getAttributeValue("objManifestSequencingInfo['" + contentStructure[strTarget].parent + "'].controlMode.choice") == "true") {
                if (TrackCurrentActivity == "0") {
                    SequencingRequest(strOrigRequest);
                    return true;
                }
            }
            var objSearchNode = contentStructure[contentStructure[TrackCurrentActivity].parent].children
            if (objSearchNode.length == 0) {
                var objCommonAncestor = getCommonAncestor(TrackCurrentActivity, strTarget);
                var strActivityPath = getActivityPath(TrackCurrentActivity, objCommonAncestor, true, false);
                if (strActivityPath != "") {
                    var arrActivities = new Array();
                    arrActivities = strActivityPath.split(",");
                    var objActivity;
                    for (var i = 0; i < arrActivities.length; i++) {
                        if ((getAttributeValue("TrackingModel['" + arrActivities[i] + "'].ActivityStateInformation.ActivityIsActive") == "true") && (getAttributeValue("objManifestSequencingInfo['" + arrActivities[i] + "'].controlMode.choiceExit") == "false"))
                            return false;
                    }
                }
                else
                    return false;
            }
            if (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive") == "true") {
                if (TerminationRequest("exit"))
                    return SequencingRequest(strOrigRequest);
            }
            else {
                return SequencingRequest(strOrigRequest);
            }
            break;
        case "exit":
            return callTerminationRequest("exit", "TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive");
        case "exitall":
            callTerminationRequest("exitall");
            window.close();
        case "abondon":
            return callTerminationRequest("abondon", "TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive");
        case "abondonall":
            return callTerminationRequest("abondonall");
        case "suspendall":
            return callTerminationRequest("suspendall");
        case "resumeall":
            if (TrackCurrentActivity == "0")
                if (getAttributeValue("TrackingModel[0].GlobalStateInformation.SuspendedActivity") != "0") {
                    //TrackingModel[0].GlobalStateInformation.SuspendedActivity="false";
                    SequencingRequest(NavRequest);
                }
            break;
    }
    //    }
    //    catch(ex)
    //    {
    //        alert("exception in SequencingNavigation " + ex.message);
    //    }
}
function callTerminationRequest(strRequest, chkAttribute) {
    //    try
    //    {
    if (TrackCurrentActivity != "0") {
        if (chkAttribute != null)
            if (getAttributeValue(chkAttribute) != "true")
                return false;
        if (TerminationRequest(strRequest)) {
            SequencingRequest("exit");
            var strSeqAndNavJsonText = JSON.stringify(TrackingModel, function (key, value) { return value; });
            //PageMethods.GetUpdatedSeqAndNavJsonText(strSeqAndNavJsonText, updateSeqJsonCallBack);
            return false;
        }
        else
            return true;
    }
    //	}
    //	catch(ex)
    //	{
    //	    alert("exception in callTerminationRequest " + ex.message);
    //	}
}
function SequencingRequest(strrequest) {
    //    try
    //    {
    var strTarget, strOrigRequest;
    if (strrequest.toLowerCase().indexOf("choice") > -1) {
        strOrigRequest = strrequest;
        strrequest = strrequest.substring(strrequest.indexOf("=") + 1);
        strTarget = strrequest.substring(0, strrequest.indexOf("}"));
        strrequest = "choice";
    }
    switch (strrequest.toLowerCase()) {
        case "start":
            StartSequencingRequest();
            break;
        case "continue":
            continueSequencingRequest();
            break;
        case "previous":
            previousSequencingRequest();
            break;
        case "choice":
            choiceSequencingRequest(strTarget);
            break;
        case "exit":
            return ExitSequencingRequest();
            break;
        case "resumeall":
            ResumeAllSequencingRequest();
            break;
    }
    //    }
    //    catch(ex) 
    //    {
    //        alert("exception in SequencingRequest " + ex.message);
    //    }
}
function ResumeAllSequencingRequest() {

    //  try
    //	{	
    //debugger
    if (TrackCurrentActivity != "0")
        return false;//return this.setExceptionAndReturn(false, "SB.2.6-1")


    if (TrackingModel[0].GlobalStateInformation.SuspendedActivity == "0")
        return false;//return this.setExceptionAndReturn(false, "SB.2.6-2")

    return DeliveryRequest(TrackingModel[0].GlobalStateInformation.SuspendedActivity)
    //	}
    //	catch(ex)
    //	 {
    //	   alert("Error in Resume All Sequencing Request Process");
    //	 }

}
function StartSequencingRequest() {
    //    try
    //    {
    if (TrackCurrentActivity != "0")
        return false;
    if (contentStructure[RootId].children.length == 0)
        return DeliveryRequest(RootId);
    else {
        strDeliveryRequest = flowSubProcess(RootId, "forward", true);
        if (strDeliveryRequest != false)
            DeliveryRequest(strDeliveryRequest);
        else
            return false;
    }
    //    }
    //    catch(ex)
    //    {
    //        alert("exception in StartSequencingRequest " + ex.message);
    //    }
}
function continueSequencingRequest() {
    //    try
    //    {
    if (TrackCurrentActivity == "0")
        return false;
    if (TrackCurrentActivity != contentStructure[RootId].id) {
        if (getAttributeValue("objManifestSequencingInfo['" + RootId + "'].controlMode.flow") == "false")
            return false;
        strDeliveryRequest = flowSubProcess(TrackCurrentActivity, "forward", false)//contentStructure[TrackCurrentActivity].nextSibling
        if (strDeliveryRequest != "null") {
            if (strDeliveryRequest != false)
                DeliveryRequest(strDeliveryRequest);
        }
    }
    //    }
    //    catch(ex)
    //    {
    //        alert("exception in continueSequencingRequest " + ex.message);
    //    }
    return false;
}
function previousSequencingRequest() {
    //    try
    //    {
    if (TrackCurrentActivity == "0")
        return false;
    if (TrackCurrentActivity != contentStructure[RootId].id) {
        if (getAttributeValue("objManifestSequencingInfo['" + RootId + "'].controlMode.flow") == "false")
            return false;
        strDeliveryRequest = flowSubProcess(TrackCurrentActivity, "backward", false);//contentStructure[TrackCurrentActivity].prevSibling
        if (strDeliveryRequest != "null") {
            if (strDeliveryRequest != false)
                DeliveryRequest(strDeliveryRequest);
        }
    }
    //    }
    //    catch(ex)
    //    {
    //        alert("exception in previousSequencingRequest " + ex.message);
    //    }
    return false;
}
function choiceSequencingRequest(strTargetActivity) {
    var booleanCase = false;
    if (strTargetActivity == "")
        return false;
    strOrderedPath = getActivityPath(strTargetActivity, RootId, true, true);
    if (strOrderedPath != "") {
        arrActivity = new Array();
        arrActivity = strOrderedPath.split(",");
        for (var i = arrActivity.length - 1; i >= 0; i--) {
            if (SequencingRulesCheckProcess(arrActivity[i], "Hide") != "Nil") {
                return false; //return this.setExceptionAndReturn(false, "SB.2.9-4");				 
            }
        }
    }
    if (strTargetActivity != RootId)
        if (getAttributeValue("objManifestSequencingInfo['" + contentStructure[strTargetActivity].parent + "'].controlMode.flow") == "false")
            return false;
    if (TrackCurrentActivity != "0") {
        objCommonAncestor = getCommonAncestor(TrackCurrentActivity, strTargetActivity);
    }
    else
        objCommonAncestor = RootId;
    if (TrackCurrentActivity == strTargetActivity && (!booleanCase))
        return false;
    var strCurrentActivityParent;
    if (contentStructure[TrackCurrentActivity] == undefined)
        strCurrentActivityParent = "undefined";
    else
        strCurrentActivityParent = contentStructure[TrackCurrentActivity].parent;
    if (contentStructure[strTargetActivity].parent == strCurrentActivityParent && (!booleanCase)) {
        arrOrderPath = new Array();
        var strOrderPath = "";
        var strTraverse = "";
        strPath1 = getActivityPath(TrackCurrentActivity, objCommonAncestor, true, true);
        strPath2 = getActivityPath(strTargetActivity, objCommonAncestor, true, false);
        strOrderPath = getOrderedPath(strPath1, strPath2, strTraverse);
        strTraverse = getDirection(TrackCurrentActivity, strTargetActivity)
        if (strOrderPath != "") {
            arrOrderPath = strOrderPath.split(",");
            for (var i = 0; i < arrOrderPath.length; i++) {
                if (!ChoiceActivityTraversalSubprocess(arrOrderPath[i], strTraverse))
                    return false;
            }
        }
        else
            return false; //return this.setExceptionAndReturn(false, "SB.2.9-5");		
        booleanCase = true;
    }
    if (TrackCurrentActivity == objCommonAncestor || TrackCurrentActivity == "0" && (!booleanCase)) {
        var strActivityPath = getActivityPath(strTargetActivity, objCommonAncestor, true, false);
        if (strActivityPath != "") {
            var arrActivities = new Array();
            arrActivities = strActivityPath.split(",");
            for (var i = arrActivities.length - 1; i >= 0; i--) {
                if (!ChoiceActivityTraversalSubprocess(arrActivities[i], "forward"))
                    return false; //return this.setExceptionAndReturn(false, this.strException);				    
                var strseqchoice;
                if (getAttributeValue("objManifestSequencingInfo['" + RootId + "'].seqconstrainedChoiceConsiderations") == undefined)
                    strseqchoice = "false"
                else
                    strseqchoice = getAttributeValue("objManifestSequencingInfo['" + RootId + "'].constrainedChoiceConsiderations.preventActivation")
                if (getAttributeValue("TrackingModel['" + arrActivities[i] + "'].ActivityStateInformation.ActivityIsActive") == "false" && (arrActivities[i] == strTargetActivity && strseqchoice == "true"))
                    return false; //return this.setExceptionAndReturn(false, "SB.2.9-6");    				
            }
        }
        else
            return false; //return this.setExceptionAndReturn(false, "SB.2.9-5");    	
        booleanCase = true;
    }
    if (strTargetActivity == objCommonAncestor && (!booleanCase)) {
        var strActivityPath = getActivityPath(TrackCurrentActivity, strTargetActivity, true, true);
        if (strActivityPath != "") {
            var strConstrainedAct = "";
            var strDirection = "";
            var arrActivities = new Array();
            arrActivities = strActivityPath.split(",");
            for (var i = 0; i < arrActivities.length; i++) {
                if (arrActivities[i] != arrActivities[arrActivities.length - 1]) {
                    if (getAttributeValue("objManifestSequencingInfo['" + arrActivities[i] + "'].controlMode.choiceExit") == "false")
                        return false; //return this.setExceptionAndReturn(false, "SB.2.9-7");
                }
                if (strConstrainedAct != "")
                    if (getAttributeValue("objManifestSequencingInfo['" + arrActivities[i] + "'].constrainedChoiceConsiderations.constrainChoice") == "true")
                        strConstrainedAct = arrActivities[i];
            }
            if (strConstrainedAct != "") {
                for (var i = 0; i < arrActivities.length; i++) {
                    if (strTargetActivity == arrActivities[i]) {
                        strDirection = "forward";
                        break;
                    }
                    if (strConstrainedAct == arrActivities[i]) {
                        strDirection = "backward";
                        break;
                    }
                }
                strActivityConsider = choiceflowSubProcess(strConstrainedAct, strDirection);
                if ((strTargetActivity != strConstrainedAct || strTargetActivity != strActivityConsider) && contentStructure[strActivityConsider] == null)
                    return false;
            }
        }
        else
            return false; //return this.setExceptionAndReturn(false, "SB.2.9-5");    	
        booleanCase = true;
    }
    if (!booleanCase) {
        strActivityPath = getActivityPath(TrackCurrentActivity, objCommonAncestor, true, true);
        if (strActivityPath != "") {
            strConstrainedActivity = "";
            arrActivityPath = new Array();
            arrActivityPath = strActivityPath.split(",")
            for (var i = 0; i < arrActivityPath.length; i++) {
                if (i != arrActivityPath.length - 1) {
                    if (getAttributeValue("objManifestSequencingInfo['" + arrActivityPath[i] + "'].controlMode.choiceExit") == "false")
                        return false;
                }
                if (strConstrainedActivity != "")
                    if (getAttributeValue("objManifestSequencingInfo['" + arrActivityPath[i] + "'].constrainedChoiceConsiderations.constrainChoice") == "true")
                        strConstrainedActivity = arrActivities[i];
            }
            if (strConstrainedActivity != "") {
                for (var i = 0; i < arrActivityPath.length; i++) {
                    if (strTargetActivity == arrActivityPath[i]) {
                        strDirection = "forward"
                        break;
                    }
                    if (strConstrainedActivity == arrActivityPath[i]) {
                        strDirection = "backward"
                        break;
                    }
                }
                strActivityConsider = choiceflowSubProcess(strConstrainedActivity, strDirection)
                if ((strTargetActivity != strConstrainedActivity || strTargetActivity != strActivityConsider) && strActivityConsider == null)
                    return false; //return this.setExceptionAndReturn(false, "SB.2.9-8");    
            }
            strActivityPath = getActivityPath(strTargetActivity, objCommonAncestor, false, true);
            if (strActivityPath == "")
                return false;
            if (getDirection(TrackCurrentActivity, strTargetActivity) == "forward") {
                arrActivity = new Array();
                arrActivity = strActivityPath.split(",");
                for (var i = arrActivity.length - 1; i >= 0; i--) {
                    if (!ChoiceActivityTraversalSubprocess(arrActivity[i], "forward"))
                        return false;
                    if (getAttributeValue("TrackingModel['" + arrActivity[i] + "'].ActivityStateInformation.ActivityIsActive") == "false" && (arrActivity[i] == objCommonAncestor && getAttributeValue("objManifestSequencingInfo['" + arrActivity[i] + "'].constrainedChoiceConsiderations.preventActivation") == "true"))
                        return false;
                }
            }
            else {
                for (var i = arrActivity.length - 1; i >= 0; i--) {
                    if (getAttributeValue("TrackingModel['" + arrActivity[i] + "'].ActivityStateInformation.ActivityIsActive") == "false" && (arrActivity[i] == objCommonAncestor && getAttributeValue("objManifestSequencingInfo['" + arrActivity[i] + "'].constrainedChoiceConsiderations.preventActivation") == "true"))
                        return false;
                }
            }
        }
        else
            return false;
        booleanCase = true;
    }
    //if target Activity is the leaf activity
    if (contentStructure[strTargetActivity].children.length == 0)
        return DeliveryRequest(strTargetActivity);
    /*apply flow subprocess in forward direction*/
    strDelReq = flowSubProcess(strTargetActivity, "forward", true);
    if (strDelReq == false) {
        EndAttemptProcess(objCommonAncestor);
        strTargetActivity = TrackCurrentActivity;
        return false;
    }
    else
        return DeliveryRequest(strDelReq);

}
function getOrderedPath(strPath1, strPath2, strDirection) {   
    arrOrderedActivity = new Array();
    if (strDirection == "forward") {
        arrOrderedActivity = strPath2.split(",");
        arrOrderedActivity.reverse();
        strPath2 = arrOrderedActivity.toString(",");
        strOrderedPath = strPath1 + "," + strPath2;
    }
    if (strDirection == "backward") {
        arrOrderedActivity = strPath1.split(",");
        arrOrderedActivity.reverse();
        strPath1 = arrOrderedActivity.toString(",");
        strOrderedPath = strPath2 + "," + strPath1;
    }
    return strOrderedPath;
}
function ChoiceActivityTraversalSubprocess(ActivityId, strDirection) {
    if (strDirection == "forward") {
        if (SequencingRulesCheckProcess(ActivityId, "Pre") != "Nil")
            return false; //return this.setExceptionAndReturn(false, "SB.2.4-1");
        else
            return true;
    }
    if (strDirection == "backward") {
        if (contentStructure[ActivityId].parent != null) {
            if (getAttributeValue("objManifestSequencingInfo['" + contentStructure[ActivityId].parent + "'].controlMode.forwardOnly") == "true")
                return false; //return this.setExceptionAndReturn(false, "SB.2.4-2")					
        }
        else
            return false;//return this.setExceptionAndReturn(false, "SB.2.4-3");
        return true;
    }
}
function getDirection(SourceId, TargetId) {
  	
    var strDirection = "";
    objCommonNode = getCommonAncestor(SourceId, TargetId);
    strOrderedPath = objCommonNode;
    for (var i = 0; i < contentStructure[objCommonNode].children.length; i++) {
        objNode = contentStructure[objCommonNode].children[i];
        if (objNode == SourceId || strOrderedPath == SourceId) {
            strDirection = "forward";
            break;
        }
        if (objNode == TargetId || strOrderedPath == TargetId) {
            strDirection = "backward";
            break;
        }
    }
    return strDirection;
}
function ExitSequencingRequest() {   
    if (TrackCurrentActivity == "0")
        return false;
    if (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive") == "true")
        return false;
    if (TrackCurrentActivity == contentStructure[contentStructure.children[0]].id)
        return true;
}
function EndAttemptProcess(activityId) {
    if (contentStructure[activityId].children.length == 0) {
        if (getAttributeValue("objManifestSequencingInfo['" + activityId + "'].deliveryControls.tracked") == "true") {
            if (getAttributeValue("TrackingModel['" + activityId + "'].ActivityStateInformation.ActivityIsSuspended") != "true") {
                if (getAttributeValue("objManifestSequencingInfo['" + activityId + "'].deliveryControls.completionSetByContent") != "true") {
                    if (getAttributeValue("TrackingModel['" + activityId + "'].AttemptProgressInformation.ProgressStatus") != "true") {
                        TrackingModel[activityId].AttemptProgressInformation.ProgressStatus = "true"
                        TrackingModel[activityId].AttemptProgressInformation.CompletionStatus = "true"
                    }
                }
            }
        }
        if (getAttributeValue("objManifestSequencingInfo['" + activityId + "'].deliveryControls.objectiveSetByContent") == "false") {
            if (getAttributeValue("TrackingModel['" + activityId + "'].ObjectiveProgressInformation.ProgressStatus") == "false") {
                TrackingModel[activityId].ObjectiveProgressInformation.ProgressStatus = "true"
                TrackingModel[activityId].ObjectiveProgressInformation.SatisfiedStatus = "true"
            }
        }
    }
    else {
        for (var i = 0; i < contentStructure[activityId].children.length; i++) {
            if (getAttributeValue("TrackingModel['" + contentStructure[activityId].children[i] + "'].ActivityStateInformation.ActivityIsSuspended") == "true") {
                TrackingModel[contentStructure[activityId].children[i]].ActivityStateInformation.ActivityIsSuspended = "true"
                break;
            }
            else {
                TrackingModel[contentStructure[activityId].children[i]].ActivityStateInformation.ActivityIsSuspended = "false"
            }
        }
    }
    TrackingModel[TrackCurrentActivity].ActivityStateInformation.ActivityIsActive = "false";
    OverallRollupProcess();
}
function setTrackingData(ActivityId, strElementID, strAttributeName, strAttributeValue, strCheckConditionAttributeName, strCheckConditionAttributeValue) {
    TrackingModel[ActivityId].strElementID.strElementID = strAttributeValue;
    return true;
}
function SequencingExitActionRulesSubprocess() {
    var ExitTarget = "";
    strActivityPath = getActivityPath(TrackCurrentActivity, RootId);
    if (strActivityPath == "")
        return false;
    var arrActivities = new Array();
    arrActivities = strActivityPath.split(",");

    for (var i = arrActivities.length - 1; i >= 0; i--) {
        if (SequencingRulesCheckProcess(arrActivities[i], "Exit") != "Nil") {
            ExitTarget = arrActivities[i];
            break;
        }
    }
    if (ExitTarget != "") {
        TerminateDescendentAttemptsProcess(ExitTarget);
        EndAttemptProcess(ExitTarget);
        TrackingModel[0].GlobalStateInformation.CurrentActivity = ExitTarget;
        TrackCurrentActivity = ExitTarget;
    }
    return true;
}
function SequencingPostConditionRulesSubprocess() {
    if (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsSuspended") == "true")
        return false;
    var strReturn = SequencingRulesCheckProcess(TrackCurrentActivity, "Post");
    if (strReturn != "Nil") {
        strReturn = strReturn.toLowerCase();
        if (strReturn == "continue" || strReturn == "retry" || strReturn == "previous") {
            SequencingRequest(strReturn);
            return true;
        }
        if (strReturn == "exitparent" || strReturn == "exitall") {
            TerminationRequest(strReturn);
            return true;
        }
        if (strReturn == "retryall") {
            TerminationRequest("exitall");
            SequencingRequest("retry");
            blnSequencingRequest = true;
            return true;
        }
    }
    return true;
}
function SequencingRulesCheckProcess(ActivityId, strRule) {   
    var objseqrules = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "']");
    switch (strRule.toLowerCase()) {
        case "pre":
            objRuleNode = (objseqrules == undefined) ? null : objseqrules.preConditionRule;
            break;
        case "post":
            objRuleNode = (objseqrules == undefined) ? null : objseqrules.postConditionRule;
            break;
        case "exit":
            objRuleNode = (objseqrules == undefined) ? null : objseqrules.exitConditionRule;
            break;
        case "skip":
            objRuleNode = (objseqrules == undefined) ? null : objseqrules.preConditionRule;
            if (objRuleNode != null && objRuleNode.length != 0) {
                var action = "";
                if (objRuleNode[0].ruleAction.action != undefined) action = objRuleNode[0].ruleAction.action.toLowerCase()
                if (action == "skip") {
                    if (SequencingRulesCheckSubProcess(ActivityId, objRuleNode))
                        return objRuleNode[0].ruleAction.action;
                }
                return "Nil";
            }
            break;
        case "disabled":
            objRuleNode = (objseqrules == undefined) ? null : objseqrules.preConditionRule;
            if (objRuleNode != null && objRuleNode.length != 0) {
                var action = "";
                if (objRuleNode[0].ruleAction.action != undefined) action = objRuleNode[0].ruleAction.action.toLowerCase()
                if (action == "disabled") {
                    if (SequencingRulesCheckSubProcess(ActivityId, objRuleNode))
                        return objRuleNode[0].ruleAction.action;
                }
                return "Nil";
            }
            break;
        case "hide":
            objRuleNode = (objseqrules == undefined) ? null : objseqrules.preConditionRule;
            if (objRuleNode != null && objRuleNode.length != 0) {
                var action = "";
                if (objRuleNode[0].ruleAction.action != undefined) action = objRuleNode[0].ruleAction.action.toLowerCase()
                if (action == "hiddenfromchoice") {
                    if (SequencingRulesCheckSubProcess(ActivityId, objRuleNode))
                        return objRuleNode[0].ruleAction.action;
                }
                return "Nil";
            }
            break;
        default:
            return "Nil";
    }
    if (objRuleNode != null && objRuleNode.length != 0)
        if (SequencingRulesCheckSubProcess(ActivityId, objRuleNode))
            return objRuleNode[0].ruleAction.action;  
    return "Nil";
}
function TerminationRequest(strRequest) {
    if (TrackCurrentActivity == "0")
        return false;
    if ((strRequest == "Exit" || strRequest == "Abandon") && (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive") != "true"))
        return false;
    switch (strRequest.toLowerCase()) {
        case "exit":
            EndAttemptProcess(TrackCurrentActivity);
            SequencingExitActionRulesSubprocess();
            return SequencingPostConditionRulesSubprocess();
        case "exitparent":
            if (RootId != TrackCurrentActivity) {
                TrackingModel["0"].GlobalStateInformation.CurrentActivity = RootId;
                return TerminationRequest("exit");
            }
            else
                return false;
            break;
        case "exitall":
            if (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive") == "true")
                EndAttemptProcess(TrackCurrentActivity);
            TerminateDescendentAttemptsProcess(RootId);
            EndAttemptProcess(RootId);
            TrackingModel["0"].GlobalStateInformation.CurrentActivity = RootId;
            return true;//JR
        case "abondon":
            TrackingModel[TrackCurrentActivity].ActivityStateInformation.ActivityIsActive = "false";
            return true;
        case "abondonall":
            strActivityPath = getActivityPath(TrackCurrentActivity, RootId, true, true);
            if (strActivityPath == "")
                return false;
            var arrActivities = new Array();
            arrActivities = strActivityPath.split(",");
            for (var i = 0; i < arrActivities.length; i++)
                TrackingModel[arrActivities[i]].ActivityStateInformation.ActivityIsActive = "false";
            TrackingModel["0"].GlobalStateInformation.CurrentActivity = RootId;
            return true;
        case "suspendall":
            var strActivityPath = "";
            if (getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsActive") == "true" || getAttributeValue("TrackingModel['" + TrackCurrentActivity + "'].ActivityStateInformation.ActivityIsSuspended") == "true") {
                TrackingModel["0"].GlobalStateInformation.SuspendedActivity = TrackCurrentActivity;
                strActivityPath = getActivityPath(TrackCurrentActivity, RootId, true, true);
            }
            else if (TrackCurrentActivity != RootId) {
                TrackingModel["0"].GlobalStateInformation.SuspendedActivity = contentStructure[TrackCurrentActivity].parent
                strActivityPath = getActivityPath(contentStructure[TrackCurrentActivity].parent, RootId, true, true);
            }
            else
                return false;
            var arrActivities = new Array();
            if (strActivityPath == "") return false;
            arrActivities = strActivityPath.split(",");
            for (var i = 0; i < arrActivities.length; i++) {
                TrackingModel[arrActivities[i]].ActivityStateInformation.ActivityIsActive = "false"
                TrackingModel[arrActivities[i]].ActivityStateInformation.ActivityIsSuspended = "true"
            }
            TrackingModel["0"].GlobalStateInformation.CurrentActivity = "0";//JR
            return true;//JR
        default:
            return false;
    }
    return false;
}
function DeliveryRequest(strActivity) {
    if (contentStructure[RootId].children.length == 0)
        return false;
    strOrderedPath = getActivityPath(strActivity, RootId, true, true);
    if (strOrderedPath != "") {
        arrOrderedActivity = new Array();
        arrOrderedActivity = strOrderedPath.split(",");
        for (var i = arrOrderedActivity.length - 1; i >= 0; i--) {
            if (checkActivityProcess(arrOrderedActivity[i]))
                return false;
        }
    }
    else
        return false;
    ContentDeliveryEnvironmentProcess(strActivity);
}
function getActivityPath(SourceId, TargetId, blnIncludeSourceNode, blnIncludeTargetNode) {
  
    var strReturn = "";
    while (SourceId != TargetId) {
        if (blnIncludeSourceNode == true)
            strReturn = (strReturn == "") ? SourceId : strReturn + "," + SourceId;
        SourceId = contentStructure[SourceId].parent;
        blnIncludeSourceNode = true;
    }
    if (blnIncludeTargetNode == true)
        strReturn = (strReturn == "") ? TargetId : strReturn + "," + TargetId;
    return strReturn;
}
function checkActivityProcess(objActivity) {
    //	try
    //	{
    if (SequencingRulesCheckProcess(objActivity, "Disabled") != "Nil")
        return true;
    if (limitConditionCheckProcess())
        return true;
    //	}
    //    catch(ex)
    //	{
    //		alert("exception in checkActivityProcess " + ex.message);
    //	}
    return false;
}
function ContentDeliveryEnvironmentProcess(strIdentifiedActivity) {
    var curActiveStatus;
    if (getAttributeValue("TrackingModel['" + strIdentifiedActivity + "'].ActivityStateInformation") == undefined)
        curActiveStatus = "false";
    else
        curActiveStatus = getAttributeValue("TrackingModel['" + strIdentifiedActivity + "'].ActivityStateInformation.ActivityIsActive")
    if (curActiveStatus == "true")
        return false;
    if (TrackCurrentActivity != "0")
        TrackingModel[TrackCurrentActivity].ActivityStateInformation.ActivityIsActive = "false";
    TerminateDescendentAttemptsProcess(strIdentifiedActivity);
    strOrderedPath = getActivityPath(strIdentifiedActivity, RootId, true, true);
    if (strOrderedPath != "") {
        arrOrderedActivity = new Array();
        arrOrderedActivity = strOrderedPath.split(",");
        arrOrderedActivity.reverse();
        for (var i = arrOrderedActivity.length - 1; i >= 0; i--) {
            if (curActiveStatus == "false")
                var objconmode = getAttributeValue("objManifestSequencingInfo['" + arrOrderedActivity[i] + "'].deliveryControls")
            if (getAttributeValue("TrackingModel['" + arrOrderedActivity[i] + "'].ActivityStateInformation.ActivityIsActive") == "true")
                if ((objconmode == undefined) ? "null" : objconmode.tracked == "true")
                    if (TrackingModel[0].GlobalStateInformation.SuspendedActivity == "true")
                        TrackingModel[0].GlobalStateInformation.SuspendedActivity = "false"
                    else {
                        var attemptCount = getAttributeValue("TrackingModel['" + arrOrderedActivity[i] + "'].ActivityProgressInformation.AttemptCount")
                        attemptCount = parseInt(attemptCount) + 1;
                        TrackingModel[arrOrderedActivity[i]].ActivityProgressInformation.AttemptCount = attemptCount
                        if (attemptCount == "1")
                            TrackingModel[arrOrderedActivity[i]].ActivityProgressInformation.ProgressStatus = "true"
                    }
            TrackingModel[arrOrderedActivity[i]].ActivityStateInformation.ActivityIsActive = "true"
        }
    }
    TrackingModel[0].GlobalStateInformation.CurrentActivity = strIdentifiedActivity
    TrackCurrentActivity = strIdentifiedActivity;
    LaunchAsset(strIdentifiedActivity);
}
function TerminateDescendentAttemptsProcess(objActivityNodeInManifest) {
    if (TrackingModel["0"].GlobalStateInformation.CurrentActivity == "0")
        return true;
    var objCommonAncestor;
    if (TrackingModel["0"].GlobalStateInformation.CurrentActivity == RootId)
        objCommonAncestor = RootId;
    else
        objCommonAncestor = getCommonAncestor(TrackCurrentActivity, objActivityNodeInManifest);
    var strActivityPath = getActivityPath(TrackCurrentActivity, objCommonAncestor, false, false);
    if (strActivityPath != "") {
        var arrActivities = new Array();
        arrActivities = strActivityPath.split(",");
        for (var i = 0; i < arrActivities.length; i++)
            EndAttemptProcess(arrActivities[i]);
    }
    return true;
}
function SequencingRulesCheckSubProcess(ActivityId, objRule) {
    var arrRuleBag = new Array();
    var strObjectiveId, strRuleCondition;
    for (var i = 0; i < objRule[0].ruleCondition.length; i++) {
        objRuleConditon = objRule[0].ruleCondition[i];
        if (objRuleConditon.referenceObjectives != null)
            strObjectiveId = objRuleConditon.referenceObjectives;
        else
            strObjectiveId = "0";
        strRuleCondition = objRuleConditon.condition;
        if (strRuleCondition != undefined) strRuleCondition = strRuleCondition.toLowerCase()
        switch (strRuleCondition) {
            case "satisfied":
                var strSatisfiedStatus = TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus;
                if (strSatisfiedStatus != "true") {
                    strReadSatisfiedStatusFrom = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ReadSatisfiedStatusFrom");
                    if (strReadSatisfiedStatusFrom != null)
                        strSatisfiedStatus = getAttributeValue("TrackingModel['" + strReadSatisfiedStatusFrom + "'].ObjectiveProgressInformation.SatisfiedStatus");
                    else {
                        if (strSatisfiedStatusTemp != null)
                            strSatisfiedStatus = strSatisfiedStatusTemp;
                    }
                    if (strSatisfiedStatus == "true") {
                        strRuleCondition = true;
                        break;
                    }
                }
                var strProgressStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ProgressStatus");
                if (strProgressStatus == "true" && strSatisfiedStatus == "true")
                    strRuleCondition = true;
                else {
                    if (strProgressStatus == "false")
                        continue;
                    else
                        strRuleCondition = false;
                }
                break;
            case "objectivestatusknown":
                if (getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ProgressStatus") == "true")
                    strRuleCondition = true;
                else
                    strRuleCondition = false;
                break;
            case "objectivemeasureknown":
                if (getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ProgressStatus") == "true" && getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.MeasureStatus") == "true")
                    strRuleCondition = true;
                else
                    strRuleCondition = false;
                break;
            case "objectivemeasuregreaterthan":
                var fltRuleThreshold = parseFloat(objRuleConditon.measureThreshold);
                var strMeasureStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.MeasureStatus");
                var strNormalizedMeasure = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.NormalizedMeasure");
                if (strMeasureStatus != "true") {
                    strReadNormalizedMeasureFrom = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ReadNormalizedMeasureFrom");
                    if (strReadNormalizedMeasureFrom != null)
                        strNormalizedMeasure = getAttributeValue("TrackingModel['" + strReadNormalizedMeasureFrom + "'].ObjectiveProgressInformation.NormalizedMeasure");
                    else {
                        if (!isNaN(strNormalizedMeasure))
                            strMeasureStatus = "true";
                        else
                            strNormalizedMeasure = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.NormalizedMeasure");
                    }
                }
                strRuleCondition = true;
                break;
            case "objectivemeasurelessthan":
                var fltRuleThreshold = parseFloat(objRuleConditon.measureThreshold);
                var strMeasureStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.MeasureStatus");
                var strNormalizedMeasure = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.NormalizedMeasure");
                if (strMeasureStatus != "true") {
                    strReadNormalizedMeasureFrom = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ReadNormalizedMeasureFrom");
                    if (strReadNormalizedMeasureFrom != null)
                        strNormalizedMeasure = getAttributeValue(" TrackingModel['" + strReadNormalizedMeasureFrom + "'].ObjectiveProgressInformation.NormalizedMeasure")
                    else {
                        if (!isNaN(strNormalizedMeasure))
                            strMeasureStatus = "true";
                        else
                            strNormoalizedMeasure = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.NormalizedMeasure");
                    }
                }              
                strRuleCondition = true;                
                break;
            case "completed":
                var strProgressStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].AttemptProgressInformation.ProgressStatus");
                var strCompltionStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].AttemptProgressInformation.CompletionStatus");
                if (strProgressStatus == "true" && strCompltionStatus == "true")
                    strRuleCondition = true;
                else {
                    if (strProgressStatus == "false")
                        continue;
                    else
                        strRuleCondition = false;
                }
                break;
            case "activityprogressknown":
                var attemptprogstatus = getAttributeValue("TrackingModel['" + ActivityId + "'].AttemptProgressInformation.ProgressStatus");
                var activityProgstatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ActivityStateInformation.ProgressStatus");
                if (attemptprogstatus == "true" && activityProgstatus == "true")
                    strRuleCondition = true;
                else
                    strRuleCondition = false;
                break;
            case "attempted":
                var strProgressStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ActivityStateInformation.ProgressStatus");
                var strAttemptCount = getAttributeValue("TrackingModel['" + ActivityId + "'].ActivityStateInformation.AttemptCount");
                if (strProgressStatus == "true" && parseInt(strAttemptCount) > 0)
                    strRuleCondition = true;
                else {
                    if (strProgressStatus == "false")
                        continue;
                    else
                        strRuleCondition = false;
                }
                break;
            case "attemptlimitexceeded":
                var strAttemptCount = getAttributeValue("TrackingModel['" + ActivityId + "'].ActivityStateInformation.AttemptCount");
                var strAttemptlimit = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].limitconditions.attemptLimit");
                var strProgressStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].AttemptProgressInformation.ProgressStatus");
                if (strProgressStatus == "true" && parseInt(strAttemptCount) >= parseInt(strAttemptlimit))
                    strRuleCondition = true;
                else {
                    if (strProgressStatus == "false")
                        continue;
                    else
                        strRuleCondition = false;
                }
                break;
            case "always":
                strRuleCondition = true;
                break;
            default:
                strRuleCondition = true;
        }
        if (objRule[0].ruleCondition[i].operator == "not")
            arrRuleBag.push(strRuleCondition);//temprarly changed inverse
        else
            arrRuleBag.push(strRuleCondition);
    }
    var strCombination = "";
    if (arrRuleBag.length == 0)
        return false;
    if (strCombination == "all") {
        if (arrRuleBag.join().indexOf("false") > -1)
            return false;
        else
            return true;
    }
    else {
        if (arrRuleBag.join().indexOf("true") > -1)
            return true;
        else
            return false;
    }
}
function getCommonAncestor(SourceId, TargetId) {
    strRootID = RootId;
    var strAncestorPath = "," + SourceId;
    while (SourceId != strRootID) {
        SourceId = contentStructure[SourceId].parent;
        strAncestorPath = strAncestorPath + "," + SourceId;
    }
    strAncestorPath = strAncestorPath + ",";
    if (strAncestorPath.indexOf("," + TargetId + ",") > -1)
        return TargetId;
    while (TargetId != strRootID) {
        TargetId = contentStructure[TargetId].parent;
        if (strAncestorPath.indexOf("," + TargetId + ",") > -1)
            return TargetId;
    }
    return null;
}
function flowTreeTraversalSubprocess(strActivity, strDirection, flag, strPrevDirection) {
  
    strReversedDirection = false;
    arrReturnValue = new Array();
    if (strActivity != RootId) {
        objSiblings = contentStructure[contentStructure[strActivity].parent].children;
        if (strPrevDirection == "backward" && objSiblings[objSiblings.length - 1] == strActivity) {
            strDirection = "backward";
            strActivity = objSiblings[0];
            strReversedDirection = true;
        }
    }
    if (strDirection == "forward") {
        objNodes = contentStructure[strActivity].children;
        if (strActivity == objNodes[objNodes.length - 1]) {
            arrReturnValue.push("Nil");
            return arrReturnValue;
        }
        if (contentStructure[strActivity].children.length == 0 || strPrevDirection == "false") {
            if (objSiblings[objSiblings.length - 1] == strActivity)
                return flowTreeTraversalSubprocess(contentStructure[strActivity].parent, "forward", false, "false");
            else {
                for (var i = 0; i < objSiblings.length; i++) {
                    if (objSiblings[i] == strActivity)
                        break;
                }
                arrReturnValue.push(objSiblings[i + 1])
                arrReturnValue.push(strDirection);
                return arrReturnValue;
            }
        }
        else {
            arrReturnValue.push(contentStructure[strActivity].children[0])
            arrReturnValue.push(strDirection);
            return arrReturnValue;            
        }
    }
    if (strDirection == "backward") {
        if (strActivity == RootId) {
            arrReturnValue.push("Nil");
            return arrReturnValue; //return new ReturnObject("","",false,"SB.2.1-3");			
        }
        if (contentStructure[strActivity].children.length == 0 || strPrevDirection == "false") {
            if (strReversedDirection == false)
                if (getAttributeValue("objManifestSequencingInfo['" + contentStructure[strActivity].parent + "'].controlMode.forwardOnly") == "true") {
                    arrReturnValue.push("Nil");
                    return arrReturnValue;
                }
            if (strActivity == objSiblings[0])
                return flowTreeTraversalSubprocess(contentStructure[strActivity].parent, "backward", false, "false");
            else {
                for (var i = 0; i < objSiblings.length - 1; i++) {
                    if (objSiblings[i] == strActivity)
                        break;
                }
                arrReturnValue.push(objSiblings[i - 1]);
                arrReturnValue.push(strDirection);
                return arrReturnValue;
            }
        }
        else { 
            var objcontmode = getAttributeValue("objManifestSequencingInfo['" + strActivity + "'].controlMode.forwardOnly");
            if ((objcontmode == undefined) ? null : objcontmode == "true") {
                arrReturnValue.push(contentStructure[strActivity].children[0]);
                arrReturnValue.push("forward");
                return arrReturnValue;
            }
            else {
                arrReturnValue.push(contentStructure[strActivity].children[contentStructure[strActivity].children.length - 1]);
                arrReturnValue.push("backward");
                return arrReturnValue;
            }           
        }
    }    
}
function flowSubProcess(ActivityId, strDirection, flag) {    
    arrReturnValue = new Array();
    var strCandidateActivity = ActivityId;
    var strIdentifiedActivity = "";
    arrReturnValue = flowTreeTraversalSubprocess(strCandidateActivity, strDirection, flag, "");
    if (arrReturnValue[0] == "Nil") {
        strIdentifiedActivity = strCandidateActivity;
        return false;
    }
    else {
        strIdentifiedActivity = flowActivityTraversalSubprocess(arrReturnValue[0], strDirection, "");
        if (strIdentifiedActivity != null)
            return strIdentifiedActivity;
        else
            return false;
    }   
}
function flowActivityTraversalSubprocess(strActivity, strDirection, strPrevDirection) {
   
    arrValue = new Array();
    var objcontmode = getAttributeValue("objManifestSequencingInfo['" + contentStructure[strActivity].parent + "'].controlMode.flow");
    if ((objcontmode == undefined) ? "null" : objcontmode == "false")
        return null;
    if (SequencingRulesCheckProcess(strActivity, "Pre") != "Nil") {
        arrValue = flowTreeTraversalSubprocess(strActivity, strDirection, false, strPrevDirection);
        if (arrValue[0] == "Nil")
            return null;
        else {
            if (strDirection == "backward" && arrValue[1] == "backward")
                return flowActivityTraversalSubprocess(arrValue[0], strDirection, "");
            else
                return flowActivityTraversalSubprocess(arrValue[0], arrValue[1], strPrevDirection);
        }
    }
    if (checkActivityProcess(strActivity))
        return null;
    if (contentStructure[strActivity].children.length > 0) {
        arrValue = flowTreeTraversalSubprocess(strActivity, strDirection, true, "");
        if (arrValue[0] == "Nil")
            return null;
        else {
            if (strDirection == "backward" && arrValue[1] == "forward")
                return flowActivityTraversalSubprocess(arrValue[0], "forward", "backward");
            else
                return flowActivityTraversalSubprocess(arrValue[0], strDirection, "");
        }
    }
    return strActivity;
}
function choiceflowSubProcess(strActivity, strDirection) {   
    strActivity = choiceflowTreeTraversalSubProcess(strActivity, strDirection);
    if (strActivity != "Nil")
        return strActivity;
    else
        return objActivity.getAttribute("identifier");   
}
function choiceflowTreeTraversalSubProcess(strActivity, strDirection) {
    objSiblings = contentStructure[contentStructure[strActivity].parent].children;
   
    if (strDirection == "forward") {
        objAcitvityNodes = contentStructure[contentStructure.children[0]].children;
        if (objAcitvityNodes[objAcitvityNodes.length - 1] == strActivity)
            return "Nil";
        if (objSiblings[objSiblings.length - 1] == strActivity)
            return choiceflowTreeTraversalSubProcess(contentStructure[strActivity].parent, "forward");
        else {
            for (var i = 0; i < objSiblings.length; i++) {
                if (objSiblings[i] == strActivity)
                    break;
            }
            return objSiblings[i + 1];
        }
    }
    if (strDirection == "backward") {
        if (objActivity == contentStructure.children[0])
            return "Nil";
        if (objSiblings[0] == strActivity)
            return choiceflowTreeTraversalSubProcess(contentStructure[strActivity].parent, "backward");
        else {
            for (var i = 0; i < objSiblings.length; i++) {
                if (objSiblings[i] == strActivity)
                    break;
            }
            return objSiblings[i - 1];
        }
    }
}
function limitConditionCheckProcess() {
    return false;
}
function getAttributeValue(strSequencingNode) {  
    var attriarray = new Array()
    attriarray = strSequencingNode.split(".")
    var tempstr = attriarray[0]
    if (attriarray.length == 1)
        return eval(tempstr);
    for (i = 1; i <= attriarray.length - 1; i++) {
        if (eval(tempstr) == undefined)
            break;
        if (eval(tempstr + "." + String(attriarray[i])) != undefined) {
            tempstr = tempstr + "." + attriarray[i]
            if (i == attriarray.length - 1)
                return eval(tempstr);
        }
        else {
            break;
        }
    }
    switch (attriarray[attriarray.length - 1].toLowerCase()) {
        case "choice":
            return "true";
        case "choiceexit":
            return "true";
        case "flow":
            return "false";
        case "forwardonly":
            return "false";
        case "usecurrentattemptobjectiveinfo":
            return "true";
        case "usecurrentattemptprogressinfo":
            return "true";
        case "tracked":
            return "true";
        case "rollupprogresscompletion":
            return "true";
        case "requiredforsatisfied":
            return "always";
        case "requiredfornotsatisfied":
            return "always";
        case "requiredforincomplete":
            return "always";
        case "requiredforcompleted":
            return "always";
        case "measuresatisfactionifactive":
            return "true";
        case "satisfiedbymeasure":
            return "false";
        case "conditioncombination":
            return "all";
        case "completionsetbycontent":
            return "false";
        case "objectivesetbycontent":
            return "false";
        case "rollupobjectivesatisfied":
            return "true";
        case "objectivemeasureweight":
            return "1.0000"
        case "writesatisfiedstatus":
            return "false";
        case "readsatisfiedstatus":
            return "true";
        case "writenormalizedmeasure":
            return "false";
        case "normalizedmeasure":
            return "0.0";
        case "readnormalizedmeasure":
            return "true";
        case "satisfiedstatus":
            return "false";
        case "readsatisfiedstatusfrom":
            return null;
        case "measurethreshold":
            return "0.0";
        case "progressstatus":
            return "false";
        case "measurestatus":
            return "false";
        case "completionstatus":
            return "false";
        case "attemptcount":
            return "0";
        case "attemptlimit":
            return "0";
        case "activityissuspended":
            return "false";
        case "childactivityset":
            return "all";
        case "minimumcount":
            return "0";
        case "minimumpercent":
            return "0.0";
        case "activityisactive":
            return "false";
        case "readnormalizedmeasurefrom":
            return null;
        case "currentactivity":
            return "0";
        case "activityissuspended":
            return "false";
        case "preventactivation":
            return "false";
        case "constrainchoice":
            return "false";
        case "availablechildren":
            return "";
        case "suspendedactivity":
            return "0";
        default:
            return null;
    }
}
function OverallRollupProcess() {   
    var strActivityPath = getActivityPath(TrackCurrentActivity, RootId, true, true);
    if (strActivityPath == "")
        return true;
    else {
        var arrActivities = new Array();
        arrActivities = strActivityPath.split(",");
        for (var i = 0; i < arrActivities.length; i++) {
            if (i > 0)
                MeasureRollupProcess(arrActivities[i]);
            ObjectiveRollupProcess(arrActivities[i]);
            ActivityProgressRollupProcess(arrActivities[i]);
        }
    }
    return true;
}
function MeasureRollupProcess(ActivityId) {   
    var fltTotalWeightedMeasure = 0,
        objTargetObjective = null, strTargetObjective;
    var fltCountMeasures = 0;
    var objPrimaryObjective_ChildInManifest, fltCountMeasures_Child, strPrimaryObjective_Child, objPrimaryObjective_ChildInTrackingModel, strPrimaryObjective;
    var arrChildNodesInManifest = new Array();
    arrChildNodesInManifest = contentStructure[ActivityId].children;
    for (var i = 0; i < arrChildNodesInManifest.length; i++) {
        var objdelcontrol = getAttributeValue("objManifestSequencingInfo['" + arrChildNodesInManifest[i] + "'].deliveryControls.tracked");
        if (objdelcontrol == "true") {
            objmesureweight = getAttributeValue("objManifestSequencingInfo['" + arrChildNodesInManifest[i] + "'].rollupRules.objectiveMeasureWeight");
            fltCountMeasures_Child = parseFloat(objmesureweight);
            if (fltCountMeasures_Child >= 0) {
                fltCountMeasures = fltCountMeasures + fltCountMeasures_Child;
                strPrimaryObjective_Child = "0";
                objPrimaryObjective_ChildInTrackingModel = getAttributeValue("TrackingModel['" + arrChildNodesInManifest[i] + "'].ObjectiveProgressInformation");
                if (objPrimaryObjective_ChildInTrackingModel != null) {
                    if (objPrimaryObjective_ChildInTrackingModel.ProgressStatus == "true") {
                        var objInfo = objPrimaryObjective_ChildInTrackingModel;
                        var strMeasureStatus = objInfo.MeasureStatus;
                        if (strMeasureStatus != "true") {
                            strReadNormalizedMeasureFrom = objInfo.ReadNormalizedMeasureFrom;
                            if (strReadNormalizedMeasureFrom != null) {
                                strMeasureStatus = getAttributeValue("TrackingModel['" + strReadNormalizedMeasureFrom + "'].ObjectiveProgressInformation.MeasureStatus");
                                strNormalizedMeasure = getAttributeValue("TrackingModel['" + strReadNormalizedMeasureFrom + "'].ObjectiveProgressInformation.NormalizedMeasure");
                            }
                            else {
                                strNormalizedMeasure = null;
                                if (strNormalizedMeasure == null)
                                    strNormalizedMeasure = objInfo.NormalizedMeasure;
                            }
                        }
                        else
                            strNormalizedMeasure = objInfo.NormalizedMeasure;
                        fltTotalWeightedMeasure += parseFloat(strNormalizedMeasure) * fltCountMeasures_Child;
                    }
                }
            }
        }
    }
    strPrimaryObjective_Child = "0";
    if (fltCountMeasures == 0) {
        TrackingModel[ActivityId].ObjectiveProgressInformation.MeasureStatus = "false";
        return false;
    }
    else {
        TrackingModel[ActivityId].ObjectiveProgressInformation.MeasureStatus = "true";
        var strValue = fltTotalWeightedMeasure / fltCountMeasures;
        TrackingModel[ActivityId].ObjectiveProgressInformation.NormalizedMeasure = strValue.toString();
        objTargetObjective = objManifestSequencingInfo[ActivityId];
        if (objTargetObjective != undefined) {
            strTargetObjective = objTargetObjective.primaryObjective.mapInfo[0];
            if (strTargetObjective != undefined)
                objTargetObjective = strTargetObjective.targetObjectiveID;
            if (objTargetObjective == "true")
                TrackingModel[ActivityId].ObjectiveProgressInformation.NormalizedMeasure = strValue.toString();
        }
        return true;
    }
}
function ObjectiveRollupProcess(ActivityId) {
    if (getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].primaryobjectives.satisfiedbymesure") == "True")
        return ObjectiveRollupUsingMeasureProcess(ActivityId);
    else
        return ObjectiveRollupUsingRulesProcess(ActivityId); 
}
function ActivityProgressRollupProcess(ActivityId) {   
    var blnReturn = RollupRuleCheckSubprocess(ActivityId, "incomplete");
    var objActivityInTrackingModel = TrackingModel[ActivityId];
    if (blnReturn) {
        TrackingModel[ActivityId].AttemptProgressInformation.ProgressStatus == "true";
        TrackingModel[ActivityId].AttemptProgressInformation.CompletionStatus == "false";
    }
    blnReturn = RollupRuleCheckSubprocess(ActivityId, "completed");
    if (blnReturn) {
        TrackingModel[ActivityId].AttemptProgressInformation.ProgressStatus == "true";
        TrackingModel[ActivityId].AttemptProgressInformation.CompletionStatus == "true";
    }
    return true;
}
function ObjectiveRollupUsingMeasureProcess(ActivityId) {  
    var objActivityInTrackingModel = TrackingModel[ActivityId];
    if (getAttributeValue("objActivityInTrackingModel.ObjectiveProgressInformation.MeasureStatus") != "true")
        objActivityInTrackingModel.ObjectiveProgressInformation.ProgressStatus = "false";
    else {
        var strValue = getAttributeValue("objActivityInTrackingModel.ActivityStateInformation.ActivityIsActive");
        if ((strValue != "true") || ((strValue == "true") && (getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].rollupConsiderations.measureSatisfactionIfActive") == "true"))) {
            var objSearchNode = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].primaryObjective.minNormalizedMeasure");
            if (objSearchNode == null)
                strValue = 1.0;
            else
                strValue = objSearchNode;
            var strPrimaryObjective = "0", objTargetObjective = null, strTargetObjective;
            var objInfo = getAttributeValue("objActivityInTrackingModel.ObjectiveProgressInformation");
            var strMeasureStatus = getAttributeValue("objInfo.MeasureStatus");
            if (strMeasureStatus != "true") {
                strReadNormalizedMeasureFrom = getAttributeValue("objInfo.ReadNormalizedMeasureFrom");
                if (strReadNormalizedMeasureFrom != null) {
                    strMeasureStatus = getAttributeValue("TrackinModel['" + strReadNormalizedMeasureFrom + "'].ObjectiveProgressInformation.MeasureStatus");
                    strNormalizedMeasure = getAttributeValue("TrackinModel['" + strReadNormalizedMeasureFrom + "'].ObjectiveProgressInformation.NormalizedMeasure");
                }
                else {
                    if (strNormalizedMeasure == null)
                        strNormalizedMeasure = getAttributeValue("objInfo.NormalizedMeasure");
                }
            }
            else
                strNormalizedMeasure = getAttributeValue("objInfo.NormalizedMeasure");
            if (parseFloat(strNormalizedMeasure) >= parseFloat(strValue)) {
                getAttibuteValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ProgressStatus") = "true";
                getAttibuteValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.SatisfiedStatus") = "true";
                objTargetObjective = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].primaryObjective.mapInfo[0]");
                if (objTargetObjective != null) {
                    strTargetObjective = objTargetObjective.targetObjectiveID;
                    if (objTargetObjective.writeSatisfiedStatus == "true")
                        TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "true";
                }
            }
            else {
                TrackingModel[ActivityId].ObjectiveProgressInformation.ProgressStatus = "true";
                TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "false";
                objTargetObjective = getAttibuteValue("objManifestSequencingInfo['" + ActivityId + "'].primaryObjective.mapInfo[0]");
                if (objTargetObjective != null) {
                    strTargetObjective = objTargetObjective.targetObjectiveID;
                    if (objTargetObjective.writeSatisfiedStatus == "true")
                        TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "false";
                }
            }
        }
        else
            TrackingModel[ActivityId].ObjectiveProgressInformation.ProgressStatus = "false";
    }
    return true;
}
function ObjectiveRollupUsingRulesProcess(ActivityId) {    
    var blnReturn = false, objTargetObjective = null, strTargetObjective;
    var objActivityInTrackingModel = TrackingModel[ActivityId];
    blnReturn = RollupRuleCheckSubprocess(ActivityId, "notSatisfied");
    var strPrimaryObjective = "0";
    if (blnReturn) {
        TrackingModel[ActivityId].ObjectiveProgressInformation.ProgressStatus = "true";
        TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "false";
        objTargetObjective = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].primaryObjective.mapInfo[0]");
        if (objTargetObjective != null) {
            strTargetObjective = objTargetObjective.targetObjectiveID;
            if (objTargetObjective.writeSatisfiedStatus == "true")
                TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "false";
        }
    }
    blnReturn = false;
    blnReturn = RollupRuleCheckSubprocess(ActivityId, "Satisfied");
    if (blnReturn) {
        TrackingModel[ActivityId].ObjectiveProgressInformation.ProgressStatus = "true";
        TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "true";
        objTargetObjective = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].primaryObjective.mapInfo[0]");
        if (objTargetObjective != null) {
            strTargetObjective = objTargetObjective.targetObjectiveID;
            if (objTargetObjective.writeSatisfiedStatus == "true")
                TrackingModel[ActivityId].ObjectiveProgressInformation.SatisfiedStatus = "true";
        }
    }
    return true;
}
function CheckChildForRollupSubProcess(ActivtyId, strRollupAction) {    
    var blnIncluded = false, strReturn;
    var objActivityInTrackingModel = TrackingModel[ActivtyId];
    strRollupAction = strRollupAction.toLowerCase();
    if (strRollupAction == "satisfied" || strRollupAction == "notsatisfied") {
        if (getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupRules.rollupObjectiveSatisfied") == "true") {
            blnIncluded = true;
            if ((strRollupAction == "satisfied" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForSatisfied") == "ifNotSuspended") || (strRollupAction == "notsatisfied" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForNotSatisfied") == "ifNotSuspended")) {
                if ((parseInt(getAttributeValue("TrackingModel['" + ActivtyId + "'].ActivityProgressInformation.AttemptCount")) > 0) && (getAttributeValue("TrackinModel[ActivtyId].ActivityStateInformation.ActivityIsSuspended") == "true"))
                    blnIncluded = false;
            }
            else {
                if ((strRollupAction == "satisfied" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForSatisfied") == "ifAttempted") || (strRollupAction == "notsatisfied" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForNotSatisfied") == "ifAttempted")) {
                    if (parseInt(getAttributeValue("TrackingModel['" + ActivtyId + "'].ActivityProgressInformation.AttemptCount")) == 0)
                        blnIncluded = false;
                }
                else {
                    if ((strRollupAction == "satisfied" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForSatisfied") == "ifNotSkipped") || (strRollupAction == "notsatisfied" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForSatisfied") == "ifNotSkipped")) {
                        strReturn = SequencingRulesCheckProcess(ActivtyId, "Skip");
                        if (strReturn != "Nil")
                            blnIncluded = false;
                    }
                }
            }
        }
    }
    if (strRollupAction == "completed" || strRollupAction == "incomplete") {
        if (getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupRules.rollupProgressCompletion") == "true") {
            blnIncluded = true;
            if ((strRollupAction == "completed" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForCompleted") == "ifNotSuspended") || (strRollupAction == "incomplete" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForInComplete") == "ifNotSuspended")) {
                if ((parseInt(getAttributeValue("TrackingModel['" + ActivtyId + "'].ActivityProgressInformation.AttemptCount")) > 0) && ("TrackinModel['" + ActivtyId + "'].ActivityStateInformation.ActivityIsSuspended") == "true")
                    blnIncluded = false;
            }
            else {
                if ((strRollupAction == "completed" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForCompleted") == "ifAttempted") || (strRollupAction == "incomplete" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForInComplete") == "ifAttempted")) {
                    if (parseInt(getAttributeValue("TrackingModel['" + ActivtyId + "'].ActivityProgressInformation.AttemptCount")) == 0)
                        blnIncluded = false;
                }
                else {
                    if ((strRollupAction == "completed" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForCompleted") == "ifNotSkipped") || (strRollupAction == "incomplete" && getAttributeValue("objManifestSequencingInfo['" + ActivtyId + "'].rollupConsiderations.requiredForInComplete") == "ifNotSkipped")) {
                        strReturn = SequencingRulesCheckProcess(ActivtyId, "Skip");
                        if (strReturn != "Nil")
                            blnIncluded = false;
                    }
                }
            }
        }
    }
    return blnIncluded;
}
function RollupRuleCheckSubprocess(ActivityId, strAction) {
    var objRollupRules = getAttributeValue("objManifestSequencingInfo['" + ActivityId + "'].rolluprules");
    var blnStatusChange = false;
    if (objRollupRules != null) {
        if (objRollupRules.rolluprule.length > 0) {
            var objRollupRule = objRollupRules.rolluprule;
            for (var i = 0; i < objRollupRule.length; i++) {
                if (getAttributeValue("objRollupRule[i].roleupConditions.roleupAction.Action").toLowerCase() == strAction.toLowerCase()) {
                    var strContributingChildren = "";
                    var arrChildActivityNodesInManifest = contentStructure[ActivityId].children;
                    for (var j = 0; j < arrChildActivityNodesInManifest.length; j++) {
                        var objChildNodeInManifest = arrChildActivityNodesInManifest[j];
                        if ((objChildNodeInManifest.deliveryControls == undefined) ? "true" : (getAttributeValue("objChildNodeInManifest.deliveryControls.tracked")) == "true") {
                            blnReturn = CheckChildForRollupSubProcess(objChildNodeInManifest, strAction);
                            if (blnReturn) {
                                strReturn = EvaluateRollupConditionsSubprocess(objChildNodeInManifest, objRollupRule[i].roleupConditions);
                                strContributingChildren = (strContributingChildren == "") ? strReturn : strContributingChildren + "," + strReturn;
                            }
                        }
                    }
                    blnStatusChange = false;
                    strChildActivitySet = objRollupRule[i].ChildActivityset;
                    if (strContributingChildren == "")
                        return false;
                    switch (strChildActivitySet.toLowerCase()) {
                        case "all":
                            if (strContributingChildren != "" && strContributingChildren.indexOf("false") == -1 && strContributingChildren.indexOf("unknown") == -1)
                                blnStatusChange = true;
                            break;
                        case "any":
                            if (strContributingChildren.indexOf("true") > -1)
                                blnStatusChange = true;
                            break;
                        case "none":
                            if (strContributingChildren.indexOf("true") == -1 && strContributingChildren.indexOf("unknown") == -1)
                                blnStatusChange = true;
                            break;
                        case "atleastcount":
                            var strMinimumCount = objRollupRule[i].minimumCount;
                            if (strMinimumCount == null) {
                                blnStatusChange = true;
                                break;
                            }
                            var intCountTrue = 0, strTempContributingChildren = strContributingChildren;
                            while (strTempContributingChildren.indexOf("true") > -1) {
                                intCountTrue++;
                                strTempContributingChildren = strTempContributingChildren.replace("true", "");
                            }
                            if (intCountTrue >= parseInt(strMinimumCount))
                                blnStatusChange = true;
                            break;
                        case "atleastpercent":
                            var strMinimumPercent = objRollupRule[i].minimumPercent;
                            if (strMinimumPercent == null) {
                                blnStatusChange = true;
                                break;
                            }
                            var intCountTrue = 0, strTempContributingChildren = strContributingChildren;
                            while (strTempContributingChildren.indexOf("true") > -1) {
                                intCountTrue++;
                                strTempContributingChildren = strTempContributingChildren.replace("true", "");
                            }
                            if (parseFloat(intCountTrue / strContributingChildren.split(",").length) >= parseFloat(strMinimumPercent))
                                blnStatusChange = true;
                            break;
                        default:
                            blnStatusChange = false;
                    }
                }
                if (blnStatusChange)
                    return true;
            }
        }
    }
    else if (strAction.toLowerCase() == "satisfied" || strAction.toLowerCase() == "completed" || strAction.toLowerCase() == "incomplete" || strAction.toLowerCase() == "notsatisfied") {
        var strContributingChildren = "";
        var arrChildActivityNodesInManifest = contentStructure[ActivityId].children;
        for (var j = 0; j < arrChildActivityNodesInManifest.length; j++) {
            var objActivityInTrackingModel = TrackingModel[arrChildActivityNodesInManifest[j]];
            if (getAttributeValue("objManifestSequencingInfo['" + arrChildActivityNodesInManifest[j] + "'].deliveryControls.tracked") == "true") {
                blnReturn = CheckChildForRollupSubProcess(arrChildActivityNodesInManifest[j], strAction);
                if (blnReturn) {
                    strReturn = evaluateConditionOfActivity(arrChildActivityNodesInManifest[j], strAction);
                    strContributingChildren = (strContributingChildren == "") ? strReturn : strContributingChildren + "," + strReturn;
                }
            }
        }
        if (strContributingChildren == "")
            return false;
        if (strAction.toLowerCase() == "incomplete" || strAction.toLowerCase() == "notsatisfied")
            return !eval(strContributingChildren);
        if (strContributingChildren.indexOf("false") == -1 && strContributingChildren.indexOf("unknown") == -1)
            blnStatusChange = true;
        return blnStatusChange;
    }
    return false;
}
function evaluateConditionOfActivity(ActivityId, strCondition) {    
    strCondition = strCondition.toLowerCase();
    switch (strCondition.toLowerCase()) {
        case "satisfied":
            var strSatisfiedStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.SatisfiedStatus");
            if (strSatisfiedStatus != "true") {
                strReadSatisfiedStatusFrom = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ReadSatisfiedStatusFrom");
                if (strReadSatisfiedStatusFrom != null)
                    strSatisfiedStatus = getAttributeValue("TrackingModel['" + strReadSatisfiedStatusFrom + "'].ObjectiveProgressInformation.SatisfiedStatus");
                else {
                    var strSatisfiedStatusTemp = getAttributeValue("TrackingModel['" + ActivityId + "'].SatisfiedStatus.readSatisfiedStatus");
                    if (strSatisfiedStatus != null)
                        strSatisfiedStatus = strSatisfiedStatusTemp;
                }
                if (strSatisfiedStatus == "true")
                    return "true";
            }
            var strProgressStatus = getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ProgressStatus");
            if ((strProgressStatus == "true") && (strSatisfiedStatus == "true"))
                return "true";
            else {
                if (strProgressStatus == "false")
                    return "unknown";
                else
                    return "false";
            }
        case "objectivestatusknown":
            if (getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.ProgressStatus") == "true")
                return "true";
            else
                return "false";
        case "objectivemeasureknown":
            if ((getAttributeValue("TrackingModel[" + ActivityId + "].ObjectiveProgressInformation.ProgressStatus") == "true") && (getAttributeValue("TrackingModel['" + ActivityId + "'].ObjectiveProgressInformation.MeasureStatus") == "true"))
                return "true";
            else
                return "false";
        case "completed":
            var strProgressStatus = TrackingModel[ActivityId].AttemptProgressInformation.ProgressStatus;
            if ((strProgressStatus == "true") && (TrackingModel[ActivityId].AttemptProgressInformation.CompletionStatus == "true"))
                return "true";
            else {
                if (strProgressStatus == "false")
                    return "unknown";
                else
                    return "false";
            }
        case "activityprogressknown":
            if ((TrackingModel[ActivityId].AttemptProgressInformation.ProgressStatus == "true") && (TrackingModel[ActivityId].ActivityProgressInformation.ProgressStatus == "true"))
                return "true";
            else
                return "false";
        case "attempted":
            var strProgressStatus = TrackingModel[ActivityId].ActivityProgressInformation.ProgressStatus;
            if ((strProgressStatus == "true") && parseInt(TrackingModel[ActivityId].ActivityProgressInformation.AttemptCount) > 0)
                return "true";
            else {
                if (strProgressStatus == "false")
                    return "unknown";
                else
                    return "false";
            }
        case "attemptlimitexceeded":
            var strProgressStatus = TrackingModel[ActivityId].ActivityProgressInformation.ProgressStatus;
            if ((strProgressStatus == "true") && (parseInt(TrackingModel[ActivityId].ActivityProgressInformation.AttemptCount) >= parseInt(objManifestSequencingInfo[ActivityId].limitConditions.attemptLimit)))
                return "true";
            else {
                if (strProgressStatus == "false")
                    return "unknown";
                else
                    return "false";
            }
        case "timelimitexceeded":
            return "true";
        case "outsidetavailablerange":
            return "true";
        default:
            return "false";
    }
}
function EvaluateRollupConditionsSubprocess(ActivityId, objRollupConditions, strCondition) {   		
    var objActivityInTrackingModel = TrackingModel[ActivityId];
    var strRollupConditionBag = "", strReturnValue;
    var strOperator;
    var strOperator = objRollupConditions.ConditionalCombination;
    strConditionCombination = (strOperator == undefined) ? "any" : strOperator;
    for (var i = 0; i < objRollupConditions.roleupCondition.length; i++) {
        strReturnValue = evaluateConditionOfActivity(ActivityId, objRollupConditions.roleupCondition[i].Condition);
        strOperator = objRollupConditions.roleupCondition[i].operator;
        strOperator = (strOperator == undefined) ? "noOp" : strOperator;
        if (strReturnValue != "unknown") {
            if (strOperator == "not")
                strReturnValue = (strReturnValue == "true") ? "false" : "true";
            strRollupConditionBag = (strRollupConditionBag == "") ? strReturnValue : strRollupConditionBag + ((strConditionCombination == "any") ? "||" : "&&") + strReturnValue;
        }
    }
    if (strRollupConditionBag == "")
        return "unknown";
    return eval(strRollupConditionBag).toString();
}
