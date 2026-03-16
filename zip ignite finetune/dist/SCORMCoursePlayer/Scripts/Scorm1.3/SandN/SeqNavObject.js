
	var HdnCourseRef;
function SequenceNavigationObject()
{
	try 
	{
		this.strNoActivity = "0";
		this.strRootID = this.strNoActivity;
		this.blnInitialData = false;
		this.blnSequencingRequest=false;
		
		this.objCurrentActivityInManifest = null;
		this.objCurrentActivityInTrackingModel = null;

		this.objSuspendedActivityInManifest = null;
		this.objSuspendedActivityInTrackingModel = null;


		this.NavigationRequest = handleNavigationRequest;
		this.TerminationRequest = handleTerminationRequest;
		this.SequencingRequest = handleSequencingRequest;
		this.EndAttemptProcess = handleEndAttemptProcess;
		this.TerminateDescendentAttemptsProcess = handleTerminateDescendentAttemptsProcess;
		this.SequencingExitActionRulesSubprocess = handleSequencingExitActionRulesSubprocess;		
		this.SequencingPostConditionRulesSubprocess = handleSequencingPostConditionRulesSubprocess;
		
		this.startSequencingRequest=startSequencingRequest;
		this.continueSequencingRequest=continueSequencingRequest;
		this.previousSequencingRequest=previousSequencingRequest;
		this.choiceSequencingRequest=choiceSequencingRequest;
		this.exitSequencingRequest=exitSequencingRequest;
		this.resumeAllSequencingRequest=resumeAllSequencingRequest;
		this.retrySequencingRequest=retrySequencingRequest;
		
		this.DeliveryRequest=DeliveryRequest;
		
		this.OverallRollupProcess = handleOverallRollupProcess;
		this.MeasureRollupProcess = handleMeasureRollupProcess;
		this.ObjectiveRollupProcess = handleObjectiveRollupProcess;
		this.ObjectiveRollupUsingMeasureProcess = handleObjectiveRollupUsingMeasureProcess;
		this.ObjectiveRollupUsingRulesProcess = handleObjectiveRollupUsingRulesProcess;
		this.RollupRuleCheckSubprocess = handleRollupRuleCheckSubprocess;
		this.checkChildForRollupSubProcess = handleCheckChildForRollupSubProcess;
		this.EvaluateRollupConditionsSubprocess = handleEvaluateRollupConditionsSubprocess;
		this.ActivityProgressRollupProcess = handleActivityProgressRollupProcess;
		
		this.ContentDeliveryEnvironmentProcess=ContentDeliveryEnvironmentProcess;
		this.ClearSuspendedActivitySubprocess=ClearSuspendedActivitySubprocess
	
		
	}
	catch(ex)
	{
		alert("exception in SequenceNavigationObject");
	}
}


function handleActivityProgressRollupProcess(objActivityInManifest)
{
	try
	{
		var blnReturn = this.RollupRuleCheckSubprocess(objActivityInManifest, "incomplete");
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
			
		if(blnReturn)
		{
			setTrackingData(objActivityInTrackingModel, "AttemptProgressInformation", "ProgressStatus", "true");
			setTrackingData(objActivityInTrackingModel, "AttemptProgressInformation", "CompletionStatus", "false");
		}
		
		blnReturn = this.RollupRuleCheckSubprocess(objActivityInManifest, "completed");
			
		if(blnReturn)
		{
			setTrackingData(objActivityInTrackingModel, "AttemptProgressInformation", "ProgressStatus", "true");
			setTrackingData(objActivityInTrackingModel, "AttemptProgressInformation", "CompletionStatus", "true");
		}
		return true;
	}
	catch(ex)
	{
		alert("Exception in ActivityProgressRollupProcess");
		return false;
	}
}



function evaluateConditionOfActivity(objActivityInTrackingModel, strCondition)
{
	try
	{
		strCondition=strCondition.toLowerCase();
		switch(strCondition)
		{
			case "satisfied" :
				var strSatisfiedStatus = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "SatisfiedStatus");
				if(strSatisfiedStatus != "true")
				{
					strReadSatisfiedStatusFrom = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "ReadSatisfiedStatusFrom");
					if(strReadSatisfiedStatusFrom != null)
					{
						strSatisfiedStatus = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadSatisfiedStatusFrom), "SatisfiedStatus");
					}
					else
					{
						var strSatisfiedStatusTemp = getValueFromTargetObjective(objActivityInTrackingModel.getAttribute("ID"), "SatisfiedStatus", "readSatisfiedStatus");
						if(strSatisfiedStatus != null)
							strSatisfiedStatus = strSatisfiedStatusTemp;
												
							
					}
					
					// the below block of code to skip checking progress status if the target objective is already satisfied
					if(strSatisfiedStatus == "true")
						return "true";
				}
				
				var strProgressStatus = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "ProgressStatus");
				if((strProgressStatus == "true") && (strSatisfiedStatus == "true"))
					return "true";
				else
				{
					if(strProgressStatus == "false")
						return "unknown";
					else
						return "false";
				}
				
			case "objectivestatusknown" :
				if(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "ProgressStatus") == "true")
					return "true";
				else
					return "false"
				
			case "objectivemeasureknown" :
				if((getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "ProgressStatus") == "true") && (getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "MeasureStatus") == "true"))
					return "true";
				else
					return "false";
					
			case "completed" :
				var strProgressStatus = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation"), "ProgressStatus");
				if((strProgressStatus == "true") && (getAttributeValue(getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation"), "CompletionStatus") == "true"))
					return "true";
				else
				{
					if(strProgressStatus == "false")
						return "unknown";
					else
						return "false";
				}
					
			case "activityprogressknown" :
				if((getAttributeValue(getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation"), "ProgressStatus") == "true") && (getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "ProgressStatus") == "true"))
					return "true";
				else
					return "false";
					
			case "attempted" :
				var strProgressStatus = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "ProgressStatus");
				if((strProgressStatus == "true") && parseInt(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "AttemptCount")) > 0)
					return "true";
				else
				{
					if(strProgressStatus == "false")
						return "unknown";
					else
						return "false";
				}
					
			case "attemptlimitexceeded" :
				var strProgressStatus = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "ProgressStatus") ;
				if((strProgressStatus == "true") && (parseInt(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "AttemptCount")) >= parseInt(getAttributeValue(getSequencingNode(getNodeInManifest(objActivityInTrackingModel.getAttribute("ID")), "imsss:sequencing/imsss:limitConditions"), "attemptLimit"))))
					return "true";
				else
				{
					if(strProgressStatus == "false")
						return "unknown";
					else
						return "false";
				}
				
			case "timelimitexceeded" :
				return "true";
				
			case "outsidetavailablerange" :
				return "true";
				
			default :
				return "false";
				
		}
	}
	catch(ex)
	{
		alert("Exception in getConditionOfActivity");
		return "false";
	}
}



function handleEvaluateRollupConditionsSubprocess(objActivityInManifest, objRollupConditions,strCondition)
{
	try
	{
		
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
		var strRollupConditionBag = "", strReturnValue;
		var strOperator;
		
		var strOperator = getAttributeValue(objRollupConditions, "conditionCombination");
		strConditionCombination = (strOperator == undefined)?"any":strOperator;
		
		for(var i = 0; i < objRollupConditions.childNodes.length; i++)
		{
			strReturnValue = evaluateConditionOfActivity(objActivityInTrackingModel, objRollupConditions.childNodes[i].getAttribute("condition"));
			strOperator = objRollupConditions.childNodes[i].getAttribute("operator");
			strOperator = (strOperator == undefined)?"noOp":strOperator;
			
			if(strReturnValue != "unknown")
			{
				if(strOperator == "not")
					strReturnValue = (strReturnValue == "true")?"false":"true";
			
			
				strRollupConditionBag = (strRollupConditionBag == "")?strReturnValue:strRollupConditionBag + ((strConditionCombination=="any")?"||":"&&") + strReturnValue;
			}
		}
		
		
		if(strRollupConditionBag == "")
			return "unknown";
		
		return eval(strRollupConditionBag).toString();
	}
	catch(ex)
	{
		alert("Exception in EvaluateRollupConditionsSubprocess");
		return "";
	}
}




function handleCheckChildForRollupSubProcess(objActivityInManifest, strRollupAction)
{
	try
	{
		var blnIncluded = false, strReturn;
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
		
		
		strRollupAction=strRollupAction.toLowerCase();
		if(strRollupAction == "satisfied" || strRollupAction == "notsatisfied")
		{
			if(getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:rollupRules"), "rollupObjectiveSatisfied") == "true")
			{
				blnIncluded = true;
				if((strRollupAction == "satisfied" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForSatisfied") == "ifNotSuspended") || (strRollupAction == "notsatisfied" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForNotSatisfied")  == "ifNotSuspended"))
				{
					if((parseInt(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "AttemptCount")) > 0) && (getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsSuspended") == "true"))
						blnIncluded = false;					
				}
				else
				{
					if((strRollupAction == "satisfied" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForSatisfied") == "ifAttempted") || (strRollupAction == "notsatisfied" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForNotSatisfied") == "ifAttempted"))
					{
						if(parseInt(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "AttemptCount")) == 0)
							blnIncluded = false;
					}
					else 
					{
						if((strRollupAction == "satisfied" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForSatisfied") == "ifNotSkipped") || (strRollupAction == "notsatisfied" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForSatisfied") == "ifNotSkipped"))
						{
							strReturn = SequencingRulesCheckProcess(objActivityInManifest, "Skip");
							if(strReturn != "Nil")
								blnIncluded = false;
						}
					}
				}
			}
		}
		
		if(strRollupAction == "completed" || strRollupAction == "incomplete")
		{
			
			if(getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:rollupRules"), "rollupProgressCompletion") == "true")
			{
				blnIncluded = true;
				if((strRollupAction == "completed" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForCompleted") == "ifNotSuspended") || (strRollupAction == "incomplete" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForInComplete") == "ifNotSuspended"))
				{
					if((parseInt(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "AttemptCount")) > 0) && (getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsSuspended") == "true"))
						blnIncluded = false;
				}
				else
				{
					if((strRollupAction == "completed" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForCompleted") == "ifAttempted") || (strRollupAction == "incomplete" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForInComplete") == "ifAttempted"))
					{
						if(parseInt(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation"), "AttemptCount")) == 0)
							blnIncluded = false;
					}
					else
					{
						if((strRollupAction == "completed" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForCompleted") == "ifNotSkipped") || (strRollupAction == "incomplete" && getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/adlseq:rollupConsiderations"), "requiredForInComplete") == "ifNotSkipped"))
						{
							strReturn = SequencingRulesCheckProcess(objActivityInManifest, "Skip");
							if(strReturn != "Nil")
								blnIncluded = false;
						}
					}
				}
			}
		}
		
		return blnIncluded;
	}
	catch(ex)
	{
		alert("Exception in handleCheckChildForRollupSubProcess");
		return false;
	}
}




function handleRollupRuleCheckSubprocess(objActivityInManifest, strAction)
{
	try
	{
		var objRollupRules = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:rollupRules");
		var blnStatusChange = false;
		if(objRollupRules != null && objRollupRules.childNodes.length > 0)
		{
			var objRollupRule = objRollupRules.childNodes;
			
			for(var i = 0 ; i < objRollupRule.length; i++)
			{
				if(objRollupRule[i].lastChild.getAttribute("action").toLowerCase() == strAction.toLowerCase())
				{
					var strContributingChildren = "";
					var arrChildActivityNodesInManifest = getChildNodes(objActivityInManifest.childNodes);
					
					for(var j = 0; j < arrChildActivityNodesInManifest.length; j++)
					{
						var objChildNodeInManifest = getNodeInManifest(arrChildActivityNodesInManifest[j]);
						if(getAttributeValue(getSequencingNode(objChildNodeInManifest, "imsss:sequencing/imsss:deliveryControls"), "tracked") == "true")
						{
							blnReturn = this.checkChildForRollupSubProcess(objChildNodeInManifest, strAction);
							if(blnReturn)
							{
								//alert(objChildActivityNodesInManifest[j].getAttribute("identifier"))
								strReturn = this.EvaluateRollupConditionsSubprocess(objChildNodeInManifest, objRollupRule[i].firstChild);
								//if(strReturn != "unknown")
									strContributingChildren = (strContributingChildren == "")?strReturn:strContributingChildren + "," + strReturn;
							}
						}
					}
					
					blnStatusChange = false;
					strChildActivitySet = getAttributeValue(objRollupRule[i], "childActivitySet");
					if(strContributingChildren == "")
						return false;
					
					switch(strChildActivitySet.toLowerCase())
					{
						case "all" :
							if(strContributingChildren!= "" && strContributingChildren.indexOf("false") == -1 && strContributingChildren.indexOf("unknown")==-1)
								blnStatusChange = true;
							break;
						
						case "any" :
							if(strContributingChildren.indexOf("true") > -1)
								blnStatusChange = true;
							break;
						
						case "none" :
							if(strContributingChildren.indexOf("true") == -1 && strContributingChildren.indexOf("unknown")== -1)
								blnStatusChange = true;
							break;
						
						case "atleastcount" :
							var strMinimumCount = getAttributeValue(objRollupRule[i], "minimumCount");
							
							if(strMinimumCount == null)
							{
								blnStatusChange = true;
								break;
							}
							var intCountTrue = 0, strTempContributingChildren=strContributingChildren;
							while(strTempContributingChildren.indexOf("true") > -1)
							{
								intCountTrue++;
								strTempContributingChildren=strTempContributingChildren.replace("true", "");
							}
							
							if(intCountTrue >= parseInt(strMinimumCount))
								blnStatusChange = true;
							
							break;
						
						case "atleastpercent" :
							var strMinimumPercent = getAttributeValue(objRollupRule[i], "minimumPercent");
							
							if(strMinimumPercent == null)
							{
								blnStatusChange = true;
								break;
							}
							var intCountTrue = 0, strTempContributingChildren=strContributingChildren;
							while(strTempContributingChildren.indexOf("true") > -1)
							{
								intCountTrue++;
								strTempContributingChildren=strTempContributingChildren.replace("true", "");
							}
							
							if(parseFloat(intCountTrue/strContributingChildren.split(",").length) >= parseFloat(strMinimumPercent))
								blnStatusChange = true;
							
							break;
						
						default :
							blnStatusChange = false;
					}
				}
				if(blnStatusChange)
					return true;
			}
		}
		else if(strAction.toLowerCase() == "satisfied" || strAction.toLowerCase() == "completed" || strAction.toLowerCase() == "incomplete" || strAction.toLowerCase() == "notsatisfied")
		{
			var strContributingChildren = "";
			var arrChildActivityNodesInManifest = getChildNodes(objActivityInManifest.childNodes);
			
			for(var j = 0; j < arrChildActivityNodesInManifest.length; j++)
			{
				var objActivityInTrackingModel = getNodeInTrackingModel(arrChildActivityNodesInManifest[j]);
				var objChildNodeInManifest = getNodeInManifest(arrChildActivityNodesInManifest[j]);
				if(getAttributeValue(getSequencingNode(objChildNodeInManifest, "imsss:sequencing/imsss:deliveryControls"), "tracked") == "true")
				{
					blnReturn = this.checkChildForRollupSubProcess(objChildNodeInManifest, strAction);
					if(blnReturn)
					{
						
						strReturn = evaluateConditionOfActivity(objActivityInTrackingModel, strAction);
					    strContributingChildren = (strContributingChildren == "")?strReturn:strContributingChildren + "," + strReturn;
					}
				}
			}
			if(strContributingChildren == "")
				return false;
			
			if(strAction.toLowerCase() == "incomplete" || strAction.toLowerCase() == "notsatisfied")
				return !eval(strContributingChildren);
			  
			if(strContributingChildren.indexOf("false") == -1 && strContributingChildren.indexOf("unknown") == -1)
				blnStatusChange = true;
			
			return blnStatusChange;
		}
		
		return false;
	}
	catch(ex)
	{
		alert("Exception in handleRollupRuleCheckSubprocess");
		return false;
	}
}






function handleObjectiveRollupUsingRulesProcess(objActivityInManifest)
{
	try
	{
		var blnReturn = false, objTargetObjective = null, strTargetObjective;
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
		
		blnReturn = this.RollupRuleCheckSubprocess(objActivityInManifest, "notSatisfied");
			
		/*var objPrimaryObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective");
		var strPrimaryObjective = objPrimaryObjective.getAttribute("objectiveID");
		if(strPrimaryObjective == null)*/
		var	strPrimaryObjective = "0";

		
		if(blnReturn)
		{
			setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "true", "identifier", strPrimaryObjective);
			setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "SatisfiedStatus", "false", "identifier", strPrimaryObjective);
			objTargetObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:mapInfo");
			if(objTargetObjective != null)
			{
				strTargetObjective = objTargetObjective.getAttribute("targetObjectiveID");
				if(getAttributeValue(objTargetObjective, "writeSatisfiedStatus") == "true")
					setTrackingData(getGlobalActivityNode(), "ObjectiveProgressInformation", "SatisfiedStatus", "false", "identifier", strTargetObjective);
			}
		}
		
		blnReturn = false;

		
		blnReturn = this.RollupRuleCheckSubprocess(objActivityInManifest, "Satisfied");
		
		if(blnReturn)
		{
			setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "true", "identifier", strPrimaryObjective);
			setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "SatisfiedStatus", "true", "identifier", strPrimaryObjective);
			objTargetObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:mapInfo");
			if(objTargetObjective != null)
			{
				strTargetObjective = objTargetObjective.getAttribute("targetObjectiveID");
				if(getAttributeValue(objTargetObjective, "writeSatisfiedStatus") == "true")
					setTrackingData(getGlobalActivityNode(), "ObjectiveProgressInformation", "SatisfiedStatus", "true", "identifier", strTargetObjective);
			}

		}
		
		return true;	
	}
	catch(ex)
	{
		alert("exception in handleObjectiveRollupUsingRulesProcess");
		return false;
	}
}


function handleObjectiveRollupUsingMeasureProcess(objActivityInManifest)
{
	try
	{
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
		if(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation"), "MeasureStatus") != "true")
			setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "false");
		else
		{
			var strValue = getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive");
			if((strValue != "true") || ((strValue == "true") && (getAttributeValue(getSequencingNode(objActivityInManifest, "imss:sequencing/adlseq:rollupConsiderations"), "measureSatisfactionIfActive") == "true")))
			{
				var objSearchNode = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:minNormalizedMeasure");
				
				if(objSearchNode == null)
					strValue = 1.0;
				else
					strValue = objSearchNode.text;
				
				/*var objPrimaryObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective");
				var strPrimaryObjective = objPrimaryObjective.getAttribute("objectiveID");
				if(strPrimaryObjective == null)*/
				
				var	strPrimaryObjective = "0", objTargetObjective = null, strTargetObjective;
			
				var objInfo = getTrackingNode(objActivityInTrackingModel, "ObjectiveProgressInformation");
				var strMeasureStatus = getAttributeValue(objInfo, "MeasureStatus");
				if(strMeasureStatus != "true")
				{
					strReadNormalizedMeasureFrom = getAttributeValue(objInfo, "ReadNormalizedMeasureFrom");
					if(strReadNormalizedMeasureFrom != null)
					{
						strMeasureStatus = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadNormalizedMeasureFrom), "MeasureStatus");
						strNormalizedMeasure = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadNormalizedMeasureFrom), "NormalizedMeasure");
					}
					else
					{
						strNormalizedMeasure = getValueFromTargetObjective(objActivityInTrackingModel.getAttribute("ID"), "NormalizedMeasure", "readNormalizedMeasure");
						if(strNormalizedMeasure == null)
							strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");
					}
				}
				else
					strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");
			
				
				if(parseFloat(strNormalizedMeasure) >= parseFloat(strValue))
				{
					setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "true", "identifier", strPrimaryObjective);
					setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "SatisfiedStatus", "true", "identifier", strPrimaryObjective);
					objTargetObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:mapInfo");
					if(objTargetObjective != null)
					{
						strTargetObjective = objTargetObjective.getAttribute("targetObjectiveID");
						if(getAttributeValue(objTargetObjective, "writeSatisfiedStatus") == "true")
							setTrackingData(getGlobalActivityNode(), "ObjectiveProgressInformation", "SatisfiedStatus", "true", "identifier", strTargetObjective);
					}

				}
				else
				{
					setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "true", "identifier", strPrimaryObjective);
					setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "SatisfiedStatus", "false", "identifier", strPrimaryObjective);
					objTargetObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:mapInfo");
					if(objTargetObjective != null)
					{
						strTargetObjective = objTargetObjective.getAttribute("targetObjectiveID");
						if(getAttributeValue(objTargetObjective, "writeSatisfiedStatus") == "true")
							setTrackingData(getGlobalActivityNode(), "ObjectiveProgressInformation", "SatisfiedStatus", "false", "identifier", strTargetObjective);
					}

				}
				
			}
			else
				setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "false", "identifier", strPrimaryObjective);
		}
		return true;		
	}
	catch(ex)
	{
		alert("exception in handleObjectiveRollupUsingMeasureProcess");
		return false;
	}
}


function handleObjectiveRollupProcess(objActivityInManifest)
{
	try
	{
		//var objPrimaryObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective");
		//if(objPrimaryObjective != null)
		//{
			if(getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective"), "satisfiedByMeasure") == "true")
				return this.ObjectiveRollupUsingMeasureProcess(objActivityInManifest);
			else
				return this.ObjectiveRollupUsingRulesProcess(objActivityInManifest);
		/*}
		else
			return false;		*/
	
	}
	catch(ex)
	{
		alert("exception in objActivityInManifest");
		return false;
	}
}



function handleMeasureRollupProcess(objActivityInManifest)
{
	try
	{
		var fltTotalWeightedMeasure = 0, objTargetObjective = null, strTargetObjective;
		var fltCountMeasures = 0;
		var  objPrimaryObjective_ChildInManifest, fltCountMeasures_Child, strPrimaryObjective_Child, objPrimaryObjective_ChildInTrackingModel, strPrimaryObjective;		
		var arrChildNodesInManifest = new Array();
		//var objPrimaryObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective");
		//if(objPrimaryObjective != null)
		//{
			arrChildNodesInManifest = getChildNodes(objActivityInManifest.childNodes);
			for(var i = 0; i < arrChildNodesInManifest.length; i++)
			{
				var objChildNodeInManifest = getNodeInManifest(arrChildNodesInManifest[i]);
				if(getAttributeValue(getSequencingNode(objChildNodeInManifest, "imsss:sequencing/imsss:deliveryControls"), "tracked") == "true")
				{
					//objPrimaryObjective_ChildInManifest = getSequencingNode(objChildNodesInManifest[i], "imsss:sequencing/imsss:objectives/imsss:primaryObjective");
					
					//if(objPrimaryObjective_ChildInManifest != null)
					//{
						fltCountMeasures_Child = parseFloat(getAttributeValue(getSequencingNode(objChildNodeInManifest, "imsss:sequencing/imsss:rollupRules"), "objectiveMeasureWeight"));
						if(fltCountMeasures_Child >= 0)
						{
							fltCountMeasures = fltCountMeasures + fltCountMeasures_Child;
							/*strPrimaryObjective_Child = objPrimaryObjective_ChildInManifest.getAttribute("objectiveID");
							if(strPrimaryObjective_Child == null)*/
								strPrimaryObjective_Child = "0";
							objPrimaryObjective_ChildInTrackingModel = selectSingleNode(getNodeInTrackingModel(objChildNodeInManifest.getAttribute("identifier")).getElementsByTagName("ObjectiveProgressInformation"), "identifier", strPrimaryObjective_Child);
							if(getAttributeValue(objPrimaryObjective_ChildInTrackingModel, "ProgressStatus") == "true")
							{
								var objInfo = objPrimaryObjective_ChildInTrackingModel;
								var strMeasureStatus = getAttributeValue(objInfo, "MeasureStatus");
								if(strMeasureStatus != "true")
								{
									strReadNormalizedMeasureFrom = getAttributeValue(objInfo, "ReadNormalizedMeasureFrom");
									if(strReadNormalizedMeasureFrom != null)
									{
										strMeasureStatus = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadNormalizedMeasureFrom), "MeasureStatus");
										strNormalizedMeasure = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadNormalizedMeasureFrom), "NormalizedMeasure");
									}
									else
									{
										strNormalizedMeasure = getValueFromTargetObjective(objChildNodeInManifest.getAttribute("identifier"), "NormalizedMeasure", "readNormalizedMeasure");
										if(strNormalizedMeasure == null)										
											strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");
									}
									
										
								}
								else
									strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");

							
								fltTotalWeightedMeasure += parseFloat(strNormalizedMeasure) * fltCountMeasures_Child;
							}
						}
					/*}
					else
						return true;*/
				}
			}
			
			/*strPrimaryObjective = objPrimaryObjective.getAttribute("objectiveID");
			if(strPrimaryObjective_Child == null)*/
				strPrimaryObjective_Child = "0";
			
			if(fltCountMeasures == 0)
			{
				setTrackingData(getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier")), "ObjectiveProgressInformation", "MeasureStatus", "false", "identifier", strPrimaryObjective_Child);
				return false;
			}
			else
			{
				setTrackingData(getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier")), "ObjectiveProgressInformation", "MeasureStatus", "true", "identifier", strPrimaryObjective_Child);
				var strValue = fltTotalWeightedMeasure/fltCountMeasures;
				setTrackingData(getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier")), "ObjectiveProgressInformation", "NormalizedMeasure", strValue.toString(), "identifier", strPrimaryObjective_Child);
				objTargetObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:mapInfo");
				if(objTargetObjective != null)
				{
					strTargetObjective = objTargetObjective.getAttribute("targetObjectiveID");
					if(getAttributeValue(objTargetObjective, "writeNormalizedMeasure") == "true")
						setTrackingData(getGlobalActivityNode(), "ObjectiveProgressInformation", "NormalizedMeasure", strValue.toString(), "identifier", strTargetObjective);
				}

				return true;
			}			
		/*}
		else
			return false;*/
	}
	catch(ex)
	{
		alert("Exception in Measure Rollup Process");
		return false;
	}
}





function handleOverallRollupProcess(objActivityInManifest)
{
	try
	{
		var strActivityPath = getActivityPath(objActivityInManifest, getNodeInManifest(this.strRootID), true, true);
		
		if(strActivityPath == "")
			return true;
		else
		{
			var arrActivities = new Array();
			arrActivities = strActivityPath.split(",");
			
			for(var i = 0; i < arrActivities.length; i++)
			{
				if(i > 0)
					this.MeasureRollupProcess(getNodeInManifest(arrActivities[i]));
				this.ObjectiveRollupProcess(getNodeInManifest(arrActivities[i]));
				this.ActivityProgressRollupProcess(getNodeInManifest(arrActivities[i]));
			}
		}
		
		return true;
	
	}
	catch(ex)
	{
		alert("exception in handleOverallRollupProcess");
		return false;
	}
}



function handleTerminateDescendentAttemptsProcess(objActivityNodeInManifest)
{
	try
	{
		var objGlobalActivity = getGlobalActivityNode();
		if(getAttributeValue(objGlobalActivity, "CurrentActivity") == this.strNoActivity)
			return true;
			
		var objCommonAncestor;		
		
		if(getAttributeValue(objGlobalActivity, "CurrentActivity") == this.strRootID)
			objCommonAncestor = getNodeInManifest(this.strRootID);
		else
			objCommonAncestor = getCommonAncestor(this.objCurrentActivityInManifest, objActivityNodeInManifest);
		
		var strActivityPath = getActivityPath(this.objCurrentActivityInManifest, objCommonAncestor, false, false);
		
		if(strActivityPath!="")
		{
			var arrActivities = new Array();
			arrActivities = strActivityPath.split(",");
			
			for(var i = 0 ; i < arrActivities.length; i++)
				this.EndAttemptProcess(getNodeInManifest(arrActivities[i]));		
		}	
		
		return true;		
	}
	catch(ex)
	{
		alert("exception in TerminateDescendentAttemptsProcess");
		return false;
	}
}


function handleTerminationRequest(strRequest, blnFromPostSubProcess)
{
	try
	{
		if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") == this.strNoActivity)
			return false; //this.setExceptionAndReturn(false, "TB.2.3-1");
			
		if((strRequest == "Exit" || strRequest == "Abandon") && (getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") != "true"))
			return false;//this.setExceptionAndReturn(false, "TB.2.3-2");
		
		
		switch(strRequest.toLowerCase())
		{
			case "exit" :
				this.EndAttemptProcess(this.objCurrentActivityInManifest);
				this.SequencingExitActionRulesSubprocess();
				return this.SequencingPostConditionRulesSubprocess();
				
			case "exitparent" :
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") != getRootID())
				{
					setTrackingData(getNodeInTrackingModel("0"), "GlobalStateInformation", "CurrentActivity", this.objCurrentActivityInManifest.parentNode.getAttribute("identifier"));
					setInitialObjects();
					return this.TerminationRequest("Exit");
					//this.EndAttemptProcess(this.objCurrentActivityInManifest);
					//return this.SequencingPostConditionRulesSubprocess();
					//return true;
				}
				else
					return false;//this.setExceptionAndReturn(false, "TB.2.3-4");
			
			case "exitall" :
			
				if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") == "true")
					this.EndAttemptProcess(this.objCurrentActivityInManifest);
				
				var objRootNode	= getNodeInManifest(this.strRootID);
				this.TerminateDescendentAttemptsProcess(objRootNode);
				this.EndAttemptProcess(objRootNode);
				
				setTrackingData(getNodeInTrackingModel(this.strNoActivity), "GlobalStateInformation", "CurrentActivity", this.strRootID);
				setInitialObjects();
				
				/*if(blnFromPostSubProcess == true)
					return true;
				else
					this.SequencingRequest("Exit");
				*/
				return true;
					
					
			case "suspendall" :
				var strActivityPath = "";
				var objGlobalActivityNode = getNodeInTrackingModel(this.strNoActivity);
				if((getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") == "true") || (getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsSuspended") == "true"))
				{
					setTrackingData(objGlobalActivityNode, "GlobalStateInformation", "SuspendedActivity", this.objCurrentActivityInTrackingModel.getAttribute("ID"));
					setInitialObjects();
					strActivityPath = getActivityPath(this.objCurrentActivityInManifest, getNodeInManifest(this.strRootID), true, true);
				}
				else
					if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") != this.strRootID)
					{
						setTrackingData(objGlobalActivityNode, "GlobalStateInformation", "SuspendedActivity", this.objCurrentActivityInManifest.parentNode.getAttribute("identifier"));
						setInitialObjects();
						strActivityPath = getActivityPath(this.objCurrentActivityInManifest.parentNode, getNodeInManifest(this.strRootID), true, true);
					}					
					else
						return false;//this.setExceptionAndReturn(false, "TB.2.3-3");
				
				var arrActivities = new Array();
				arrActivities = strActivityPath.split(",");
				
				for(var i = 0; i < arrActivities.length; i++)
				{
					setTrackingData(getNodeInTrackingModel(arrActivities[i]),"ActivityStateInformation", "ActivityIsActive", "false");
					setTrackingData(getNodeInTrackingModel(arrActivities[i]),"ActivityStateInformation", "ActivityIsSuspended", "true");
				}
					
				
				setTrackingData(objGlobalActivityNode, "GlobalStateInformation", "CurrentActivity", this.strRootID);
				setInitialObjects();
				//this.SequencingRequest("Exit");
				
				return true;
				
			case "abandon":
				setTrackingData(this.objCurrentActivityInTrackingModel, "ActivityStateInformation", "ActivityIsActive", "false");
				setInitialObjects();
				return true;
			
			case "abandonall" :
				var objGlobalActivityNode = getNodeInTrackingModel(this.strNoActivity);
				var strActivityPath = getActivityPath(this.objCurrentActivityInManifest, getNodeInManifest(this.strRootID), true, true);
				if(strActivityPath == "")
					return false;//this.setExceptionAndReturn(false, "TB.2.3-6");
				
				var arrActivities = new Array();
				arrActivities = strActivityPath.split(",");
				
				for(var i = 0; i < arrActivities.length; i++)
					setTrackingData(getNodeInTrackingModel(arrActivities[i]),"ActivityStateInformation", "ActivityIsActive", "false");
				
				setTrackingData(objGlobalActivityNode, "GlobalStateInformation", "CurrentActivity", this.strRootID);
				setInitialObjects();
				return true;
				
			default :
				return false;//this.setExceptionAndReturn(false, "TB.2.3-7");
		}
	}
	catch(ex)
	{
		alert("Exception in handleTermination Request");
		return false;
	}
}


function handleEndAttemptProcess(objActivityInManifest)
{
	try
	{
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
		var objChildActivitiesInManifest = objActivityInManifest.getElementsByTagName("item");
		
		if(objChildActivitiesInManifest.length == 0)
		{
			if(getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:deliveryControls"), "tracked") == "true")
			{
				if(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsSuspended") != "true")
				{		
					if(getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:deliveryControls"), "completionSetByContent") != "true")
					{
						if(getAttributeValue(getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation"), "ProgressStatus") != "true")
						{
							setTrackingData(objActivityInTrackingModel, "AttemptProgressInformation", "ProgressStatus", "true");
							setTrackingData(objActivityInTrackingModel, "AttemptProgressInformation", "CompletionStatus", "true");
						}
					}
					
					//the following block of code assumes that there is only one objective associated the content
					if(getAttributeValue(getSequencingNode(objActivityInTrackingModel, "imsss:sequencing/imsss:deliveryControls"), "objectiveSetByContent") != "true")
					{
						//var objPrimaryObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective");
						//if(objPrimaryObjective != null)
						//{
							/*var strPrimaryObjective = objPrimaryObjective.getAttribute("objectiveID");
							if(strPrimaryObjective == null)*/
							var	strPrimaryObjective = "0";
							if(getAttributeValue(selectSingleNode(objActivityInTrackingModel.getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strPrimaryObjective), "ProgressStatus") != "true")
							{
								setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "ProgressStatus", "true", "identifier", strPrimaryObjective);
								setTrackingData(objActivityInTrackingModel, "ObjectiveProgressInformation", "SatisfiedStatus", "true", "identifier", strPrimaryObjective);
								objTargetObjective = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:objectives/imsss:primaryObjective/imsss:mapInfo");
								if(objTargetObjective != null)
								{
									strTargetObjective = objTargetObjective.getAttribute("targetObjectiveID");
									if(getAttributeValue(objTargetObjective, "writeSatisfiedStatus") == "true")
										setTrackingData(getGlobalActivityNode(), "ObjectiveProgressInformation", "SatisfiedStatus", "true", "identifier", strTargetObjective);
								}

							}
						//}
					
					}
				}
			}
		}
		else
		{
			var blnStatus = false;
			for(var i = 0; i < objChildActivitiesInManifest.length; i++)
			{
				if(getAttributeValue(getTrackingNode(getNodeInTrackingModel(objChildActivitiesInManifest[0].getAttribute("identifier")), "ActivityStateInformation"), "ActivityIsSuspended") == "true")
				{
					blnStatus = true;
					setTrackingData(objActivityInTrackingModel, "ActivityStateInformation", "ActivityIsSuspended", "true");
					break;
				}
				
			}
			if(blnStatus != true)
				setTrackingData(objActivityInTrackingModel, "ActivityStateInformation", "ActivityIsSuspended", "false");
		}
		
		setTrackingData(objActivityInTrackingModel, "ActivityStateInformation", "ActivityIsActive", "false");
		setInitialObjects();
		this.OverallRollupProcess(objActivityInManifest);
		return true;			
	}
	catch(ex)
	{
		alert("Error End Attempt Process");
		return false;
	}	
}




function handleNavigationRequest(strRequest)
{
	
	this.blnSequencingRequest=false;
	try
	{
		var strTarget, strOrigRequest;
		if(strRequest.toLowerCase().indexOf("choice") > -1)
		{
			strOrigRequest = strRequest;
			strRequest = strRequest.substring(strRequest.indexOf("=") + 1);
			strTarget = strRequest.substring(0, strRequest.indexOf("}"));
			strRequest = "Choice";
		}
		
		if(this.blnInitialData == false)
			setInitialObjects();
		
		
		switch(strRequest.toLowerCase())
		{
			case "start" :
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") == this.strNoActivity)
				{
					return this.SequencingRequest(strRequest);
					//return true;
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-1");
			
			case "resume all" :
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") == this.strNoActivity)
				{
					if(getNodeInTrackingModel(this.strNoActivity).getAttribute("SuspendedActivity") != this.strNoActivity)
					{
						return this.SequencingRequest(strRequest);
						//return true;
					}
					else
						return false; //this.setExceptionAndReturn(false, "NB.2.1-3");
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-1");
					
			case "continue" :
				var strCurrentActivity = getAttributeValue(getGlobalActivityNode(), "CurrentActivity");
				if(strCurrentActivity == this.strNoActivity)
					return false;//this.setExceptionAndReturn(false, "NB.2.1-2");
				
				
				if((this.strRootID != strCurrentActivity) && (getAttributeValue(getSequencingNode(this.objCurrentActivityInManifest.parentNode, "imsss:sequencing/imsss:controlMode"), "flow") == "true"))
				{
					if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") == "true")
					{
						if(this.TerminationRequest("Exit")&& (!this.blnSequencingRequest))
 						 return this.SequencingRequest(strRequest);
						else
						{
							this.blnSequencingRequest=false;
							return true;
						}	
					}
					else
					{
						return this.SequencingRequest(strRequest);
						//return true;
					}
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-4");
					
			
			case "previous" :
				var strCurrentActivity = getAttributeValue(getGlobalActivityNode(), "CurrentActivity");
				if(strCurrentActivity == this.strNoActivity)
					return false;//this.setExceptionAndReturn(false, "NB.2.1-2");
				
				if(this.strRootID != strCurrentActivity)
				{
					var objSequencingNode = getSequencingNode(this.objCurrentActivityInManifest.parentNode, "imsss:sequencing/imsss:controlMode");
					if((getAttributeValue(objSequencingNode, "flow") == "true") && (getAttributeValue(objSequencingNode, "forwardOnly") != "true"))
					{
					 	if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") == "true")
						{
							if(this.TerminationRequest("Exit")&& (!this.blnSequencingRequest))
							 return this.SequencingRequest(strRequest);
							else
							{
							this.blnSequencingRequest=false;
							return true;
							}	
						}
						else
						{
							return this.SequencingRequest(strRequest);
							//return true;
						}
					}
					else
						return false;//this.setExceptionAndReturn(false, "NB.2.1-5");
				}
				else
					return false;//this.setExceptionAndReturn(false, "NB.2.1-6");
					
			
			case "forward" :
				return false;//this.setExceptionAndReturn(false, "NB.2.1-7");
			
			case "backward" :
				return false;//this.setExceptionAndReturn(false, "NB.2.1-7");
			
			case "choice" :
				var objTargetNode = getNodeInManifest(strTarget);
				var strCurrentActivity = getAttributeValue(getGlobalActivityNode(), "CurrentActivity");
				if(objTargetNode != null)
				{
					if((strTarget == this.strRootID) || (getAttributeValue(getSequencingNode(objTargetNode.parentNode, "imsss:sequencing/imsss:controlMode"), "choice") == "true"))
					{
						if(strCurrentActivity == this.strNoActivity)
						{
							this.SequencingRequest(strOrigRequest);
							return true;
							
						}
						
						var objSearchNode = selectSingleNode(this.objCurrentActivityInManifest.parentNode.getElementsByTagName("item"), "identifier", strTarget);
						if(objSearchNode == null)
						{
							var objCommonAncestor = getCommonAncestor(this.objCurrentActivityInManifest, objTargetNode);
							var strActivityPath = getActivityPath(this.objCurrentActivityInManifest, objCommonAncestor, true, false);
							
							if(strActivityPath != "")
							{
								var arrActivities = new Array();
								arrActivities = strActivityPath.split(",");
								var objActivity;
								
								for(var i = 0; i < arrActivities.length ; i++)
								{
									objActivity = getNodeInManifest(arrActivities[i]);
									objTrackingActivity = getNodeInTrackingModel(arrActivities[i])
									if((getAttributeValue(getTrackingNode(objTrackingActivity, "ActivityStateInformation"), "ActivityIsActive") == "true") && (getAttributeValue(getSequencingNode(objActivity, "imsss:sequencing/imsss:controlMode"), "choiceExit") == "false"))
										return false;//this.setExceptionAndReturn(false, "NB.2.1-8");		
								}
								
							}
							else
								return false; //this.setExceptionAndReturn(false, "NB.2.1-9");
						}
						
						
						if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") == "true")
						{
							if(this.TerminationRequest("Exit")&& (!this.blnSequencingRequest))
 							 return this.SequencingRequest(strOrigRequest);
							else
							{
								this.blnSequencingRequest=false;
								return true;
							}
						}
						else
						{
							return this.SequencingRequest(strOrigRequest);
							//return true;
						}
						
					}
					else
						return false; //this.setExceptionAndReturn(false, "NB.2.1-10");
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-11");
		
		
			case "exit" :
				
				var strCurrentActivity = getAttributeValue(getGlobalActivityNode(), "CurrentActivity");
				if(strCurrentActivity != this.strNoActivity)
				{
					if(getAttributeValue(getTrackingNode(this.objCurrentActivityInManifest, "ActivityStateInformation"), "ActivityIsActive") == "true")
					{
						if(this.TerminationRequest("Exit")&& (!this.blnSequencingRequest))
						 return this.SequencingRequest(strRequest);
						else
						 {
						   this.blnSequencingRequest=false;
						   return true;
						 } 
						//return true;
					}
					else
						return false;//this.setExceptionAndReturn(false, "NB.2.1-12");
				}
				else
					return false;//this.setExceptionAndReturn(false, "NB.2.1-2");
			
			case "exitall" :
				
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") != this.strNoActivity)
				{
					if(this.TerminationRequest("exitall")&& (!this.blnSequencingRequest))
					{
				        this.SequencingRequest("Exit");
						if(top.GlobalObject.mode!="browse" && top.GlobalObject.mode!="review")
						{
				     		//top.GlobalObject.getXmldocument("update_AttemptStatus","/GetTestDetails.asmx","");
				     		callAjax();
				     		//////////////////////////////
							// strUrl	= window.location.href;
							//Splitstring= strUrl.split("&")
							document.getElementById('hnsearch').value
							var Search = document.getElementById('hnsearch').value //Splitstring[6].substring(Splitstring[6].indexOf("=")+1,Splitstring[6].length)
					 		var UserID = document.getElementById('hnUserId').value//Splitstring[7].substring(Splitstring[7].indexOf("=")+1,Splitstring[7].length)
							top.document.location.href="/WKE/LP_WebUI/student/WorkSpace/StudentWorkspace.aspx?leftpos=1&module=1&search="+Search+"&UserID="+UserID
							return true;
						} 	
						else
						{
							window.close();
							return false;
						}	
					}
					else 
					{
						 this.blnSequencingRequest=false;
						 return true;
					}	
					//return true;
				}
				else
					return false;//this.setExceptionAndReturn(false, "NB.2.1-2");
			
			case "abandon" :
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") != this.strNoActivity)
				{
					if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsActive") == "true")
					{
						if(this.TerminationRequest("abandon")&& (!this.blnSequencingRequest))
							return this.SequencingRequest("Exit");
						else 
						{
							this.blnSequencingRequest=false;
							return true;
						}	
					
					}
					else
						return false; //this.setExceptionAndReturn(false, "NB.2.1-12");
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-2");
			
			
			case "abandon all" :
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") != this.strNoActivity)
				{
					if(this.TerminationRequest("abandonall")&& (!this.blnSequencingRequest))
					 return this.SequencingRequest("Exit");
					else 
					 {
						 this.blnSequencingRequest=false;
						  return true;
					 }	
					//r
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-2");
					
					
			case "suspend all" :
				if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity") != this.strNoActivity)
				{
					if(this.TerminationRequest("suspendall")&& (!this.blnSequencingRequest))
					 return this.SequencingRequest("Exit");
					else 
					 {
						 this.blnSequencingRequest=false;
						  return true;
					 }	
					
				}
				else
					return false; //this.setExceptionAndReturn(false, "NB.2.1-2");
			
			default :
				return false;//this.setExceptionAndReturn(false, "NB.2.1-13");
		}
	}
	catch(ex)
	{
		alert("exception in handleNavigationRequest" + ex);
		return false;
	}
}



/*
Purpose	:	Sequencing Exit Action Rules Subprocess implemented
*/
function handleSequencingExitActionRulesSubprocess()
{
	try
	{
		var objRootNode = getNodeInManifest(this.strRootID);		
			
		var strActivityPath = getActivityPath(this.objCurrentActivityInManifest.parentNode, objRootNode, true, true);
		var objExitTarget = null;
		
		var arrActivities = new Array();
		arrActivities = strActivityPath.split(",");
		
		for(var i = arrActivities.length - 1; i >=0 ; i--)
		{
			if(SequencingRulesCheckProcess(getNodeInManifest(arrActivities[i]), "Exit") != "Nil")
			{
				objExitTarget = getNodeInManifest(arrActivities[i]);
				break;
			}
		}
		
		if(objExitTarget != null)
		{
			this.TerminateDescendentAttemptsProcess(objExitTarget);
			this.EndAttemptProcess(objExitTarget);
			setTrackingData(getNodeInTrackingModel(this.strNoActivity), "GlobalStateInformation", "CurrentActivity", objExitTarget.getAttribute("identifier"));
			setInitialObjects();
		}
		
		return true;
	}
	catch(ex)
	{
		alert("Error in Sequencing Exit Action Rules Subprocess");
		return false;	
	} 
}


function handleSequencingPostConditionRulesSubprocess()
{
	try
	{
		var strCurrentActivity = getAttributeValue(getGlobalActivityNode(), "CurrentActivity");		
		
		//if(this.getTrackingData("ActivityIsSuspended", this.strCurrentActivity) == "true")
		if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel, "ActivityStateInformation"), "ActivityIsSuspended") == "true")
			return false;
		
		var strReturn = SequencingRulesCheckProcess(this.objCurrentActivityInManifest, "Post");
		
		if(strReturn != "Nil")
		{
			strReturn=strReturn.toLowerCase();
			if(strReturn == "continue" || strReturn == "retry" || strReturn == "previous")
			{
				this.blnSequencingRequest=true;
				this.SequencingRequest(strReturn);
				return true;
			}
			
			if(strReturn == "exitparent" || strReturn == "exitall")
			{
				this.TerminationRequest(strReturn);
				return true;
			}
			
			if(strReturn == "retryall")
			{
				this.TerminationRequest("ExitAll");
				this.SequencingRequest("Retry");
				this.blnSequencingRequest=true;
				return true;
			}
		}
		
		return true;
		
	}
	catch(ex)
	{
		alert("exception in SequencingPostConditionRulesSubprocess");
		return false;
	}
}



//sequencing rules check process
function SequencingRulesCheckProcess(objActivityNodeInManifest, strRule)
{
	
	try
	  { 	
		switch(strRule)
			{
				case "Pre":
						
					objRuleNode = getSequencingNode(objActivityNodeInManifest, "imsss:sequencing/imsss:sequencingRules/imsss:preConditionRule");
					break;
					
				case "Post":
				
					objRuleNode = getSequencingNode(objActivityNodeInManifest, "imsss:sequencing/imsss:sequencingRules/imsss:postConditionRule");
					break;
					
				case "Exit":
				 
					objRuleNode = getSequencingNode(objActivityNodeInManifest, "imsss:sequencing/imsss:sequencingRules/imsss:exitConditionRule");
					break;		
					
				case "Skip":
				
					objRuleNode = getSequencingNode(objActivityNodeInManifest, "imsss:sequencing/imsss:sequencingRules/imsss:preConditionRule");
					if(objRuleNode != null)
					{	
						if(objRuleNode.lastChild.getAttribute("action").toLowerCase() == "skip")
						{
							if(SequencingRulesCheckSubProcess(objActivityNodeInManifest, objRuleNode))
								return getSequencingNode(objRuleNode, "imsss:ruleAction").getAttribute("action");
						}
						
						return "Nil";	
					}	
					break;
				case "Disabled" :
					objRuleNode = getSequencingNode(objActivityNodeInManifest, "imsss:sequencing/imsss:sequencingRules/imsss:preConditionRule");
					if(objRuleNode != null)
					{	
						if(objRuleNode.lastChild.getAttribute("action").toLowerCase() == "disabled")
						{
							if(SequencingRulesCheckSubProcess(objActivityNodeInManifest, objRuleNode))
								return getSequencingNode(objRuleNode, "imsss:ruleAction").getAttribute("action");
						}	
						
						return "Nil";
					}	
					break;
					
				case "Hide":
				objRuleNode = getSequencingNode(objActivityNodeInManifest, "imsss:sequencing/imsss:sequencingRules/imsss:preConditionRule");
					if(objRuleNode != null)
					{	
						if(objRuleNode.lastChild.getAttribute("action").toLowerCase() == "hiddenFromChoice")
						{
							if(SequencingRulesCheckSubProcess(objActivityNodeInManifest, objRuleNode))
								return getSequencingNode(objRuleNode, "imsss:ruleAction").getAttribute("action");
						}	
						
						return "Nil";
					}	
				break;	
				default:
					return "Nil";		
			}
			
			if(objRuleNode != null)
				if(SequencingRulesCheckSubProcess(objActivityNodeInManifest, objRuleNode))
					return getAttributeValue(getSequencingNode(objRuleNode, "imsss:ruleAction"), "action");
								
			return "Nil";
			
	    }
	 catch(ex)
		{
			alert("Error in sequencing rules check process ");
			return "Nil";
		}   
 
}


//Sequencing Rule Check Subprocess 
function SequencingRulesCheckSubProcess(objActivityInManifest, objRule)
{
 try
	{	
		var arrRuleBag = new Array();
		var strObjectiveId, strRuleCondition;
		var objRuleCondition = objRule.firstChild.childNodes;
		var objActivityInTrackingModel = getNodeInTrackingModel(objActivityInManifest.getAttribute("identifier"));
		
		for(var i = 0; i < objRuleCondition.length ; i++)
		{
			
		  
		  if(objRuleCondition[i].getAttribute("referencedObjective") != null)	
		    strObjectiveId = objRuleCondition[i].getAttribute("referencedObjective");
		  else
			strObjectiveId = "0";
		   
		  strRuleCondition = objRuleCondition[i].getAttribute("condition");
		  
		 
		  switch(strRuleCondition.toLowerCase())
			{
				case "satisfied":
					
					var objInfo = selectSingleNode(objActivityInTrackingModel.getElementsByTagName("ObjectiveProgressInformation"), "identifier", strObjectiveId);
					
					var strSatisfiedStatus = getAttributeValue(objInfo, "SatisfiedStatus");
					if(strSatisfiedStatus != "true")
					{
						strReadSatisfiedStatusFrom = getAttributeValue(objInfo, "ReadSatisfiedStatusFrom");
						if(strReadSatisfiedStatusFrom != null)
						{
							strSatisfiedStatus = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadSatisfiedStatusFrom), "SatisfiedStatus");
						}
						else
						{
							var strSatisfiedStatusTemp = getValueFromTargetObjective(objActivityInTrackingModel.getAttribute("ID"), "SatisfiedStatus", "readSatisfiedStatus");
							if(strSatisfiedStatusTemp != null)
								strSatisfiedStatus = strSatisfiedStatusTemp;
						}
					
						// the below block of code to skip checking progress status if the target objective is already satisfied
						if(strSatisfiedStatus == "true")
						{
							strRuleCondition = true; 
							break;
						}
					}
					
					var strProgressStatus = getAttributeValue(objInfo, "ProgressStatus");
					if(strProgressStatus == "true" && strSatisfiedStatus == "true")
						strRuleCondition = true; 
					else
					{
						if(strProgressStatus == "false")
							continue;
						else
							strRuleCondition = false;
					}
					break;	
						
				case "objectivestatusknown":
					
					var objInfo = selectSingleNode(objActivityInTrackingModel.getElementsByTagName("ObjectiveProgressInformation"), "identifier", strObjectiveId);
					if(getAttributeValue(objInfo, "ProgressStatus") == "true")
						strRuleCondition = true; 
					else
						strRuleCondition = false;
					break;
					
						
				case "objectivemeasureknown":
					
					var objInfo = selectSingleNode(objActivityInTrackingModel.getElementsByTagName("ObjectiveProgressInformation"), "identifier", strObjectiveId);
					if(getAttributeValue(objInfo, "ProgressStatus") == "true" && getAttributeValue(objInfo, "MeasureStatus") == "true")
						strRuleCondition = true; 
					else
						strRuleCondition = false;
					break;	
				
				case "objectivemeasuregreaterthan":
					var fltRuleThreshold = parseFloat(getAttributeValue(objRuleCondition[i],"measureThreshold"));
					
					var objInfo = selectSingleNode(objActivityInTrackingModel.getElementsByTagName("ObjectiveProgressInformation"), "identifier", strObjectiveId);
					
					var strMeasureStatus = getAttributeValue(objInfo, "MeasureStatus");
					var	strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");
					
					if(strMeasureStatus != "true")
					{
						strReadNormalizedMeasureFrom = getAttributeValue(objInfo, "ReadNormalizedMeasureFrom");
						if(strReadNormalizedMeasureFrom != null)
						{
							strNormalizedMeasure = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadNormalizedMeasureFrom), "NormalizedMeasure");
						}
						else
						{
							strNormalizedMeasure = getValueFromTargetObjective(objActivityInTrackingModel.getAttribute("ID"), "NormalizedMeasure", "readNormalizedMeasure");
							if(!isNaN(strNormalizedMeasure))
								strMeasureStatus = "true";
							else
								strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");								
						}
					}					
				
					if(parseFloat(strNormalizedMeasure) > fltRuleThreshold && strMeasureStatus == "true")
						strRuleCondition = true; 
					else
					{
						if(strMeasureStatus == "false")
							continue;
						else
							strRuleCondition = false;
					}
					break;	
						
				case "objectivemeasurelessthan":
					var fltRuleThreshold = parseFloat(getAttributeValue(objRuleCondition[i],"measureThreshold"));
					
					var objInfo = selectSingleNode(objActivityInTrackingModel.getElementsByTagName("ObjectiveProgressInformation"), "identifier", strObjectiveId);
					
					var strMeasureStatus = getAttributeValue(objInfo, "MeasureStatus");
					var	strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");

					if(strMeasureStatus != "true")
					{
						strReadNormalizedMeasureFrom = getAttributeValue(objInfo, "ReadNormalizedMeasureFrom");
						if(strReadNormalizedMeasureFrom != null)
						{
							strNormalizedMeasure = getAttributeValue(selectSingleNode(getGlobalActivityNode().getElementsByTagName("ObjectiveProgressInformation"), "identifier",  strReadNormalizedMeasureFrom), "NormalizedMeasure");
						}
						else
						{
							strNormalizedMeasure = getValueFromTargetObjective(objActivityInTrackingModel.getAttribute("ID"), "NormalizedMeasure", "readNormalizedMeasure");
							if(!isNaN(strNormalizedMeasure))
								strMeasureStatus = "true";
							else
								strNormalizedMeasure = getAttributeValue(objInfo, "NormalizedMeasure");								
						}
					}					

					
					
					if(parseFloat(strNormalizedMeasure) < fltRuleThreshold && strMeasureStatus == "true")
						strRuleCondition = true; 
					else
					{
						if(strMeasureStatus == "false")
							continue;
						else
							strRuleCondition = false;
					}
					break;	
				
				case "completed":
					
					var objInfo = getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation");
					var strProgressStatus = getAttributeValue(objInfo, "ProgressStatus");
					if(strProgressStatus == "true" && getAttributeValue(objInfo, "CompletionStatus") == "true")
						strRuleCondition = true;
					else
					{
						if(strProgressStatus == "false")
							continue;
						else
							strRuleCondition=false;	
					}
					break;
					
				case "activityprogressknown":
					
					var objInfo_1 = getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation");
					var objInfo_2 = getTrackingNode(objActivityInTrackingModel, "ActivityStateInformation");
					if(getAttributeValue(objInfo_1, "ProgressStatus") == "true" && getAttributeValue(objInfo_2, "ProgressStatus") == "true")
						strRuleCondition = true;
					else
						strRuleCondition = false;	
					break;			
				
				case "attempted":
					var objInfo = getTrackingNode(objActivityInTrackingModel, "ActivityProgressInformation");
					
					var strProgressStatus = getAttributeValue(objInfo, "ProgressStatus");
					if(strProgressStatus == "true" && parseInt(getAttributeValue(objInfo, "AttemptCount")) > 0)
						strRuleCondition = true;
					else
					{
						if(strProgressStatus == "false")
							continue;
						else
							strRuleCondition=false;	
					}
						
					break;	
						
				case "attemptlimitexceeded":
					var objInfo = getTrackingNode(objActivityInTrackingModel, "AttemptProgressInformation");
					var objAttemptInfo=getTrackingNode(objActivityInTrackingModel,"ActivityProgressInformation");
					var objLimitConditionInfo = getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:limitconditions");
					var strProgressStatus = getAttributeValue(objInfo, "ProgressStatus");
					if(strProgressStatus == "true" && parseInt(getAttributeValue(objAttemptInfo, "AttemptCount"))>=parseInt(getAttributeValue(objLimitConditionInfo, "attemptLimit")))
						strRuleCondition = true;
					else
					{
						if(strProgressStatus == "false")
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
			
			if(objRuleCondition[i].getAttribute("operator") == "not")
				arrRuleBag.push(!strRuleCondition);
			else
				arrRuleBag.push(strRuleCondition);
		}
		
	
		var strCombination = getAttributeValue(getSequencingNode(objActivityInManifest, "imsss:sequencing/imsss:ruleConditions"), "conditionCombination");
		
		if(arrRuleBag.length == 0)
			return false;
		
		
		if(strCombination == "all")
		{
			if(arrRuleBag.join().indexOf("false") > -1)
				return false;
			else
				return true;
		}
		else
		{
			if(arrRuleBag.join().indexOf("true") > -1)
				return true;
			else
				return false; 
		}	
	}
 catch(ex)
	{
		alert("Error in Sequencing Rule Check Subprocess");
		return false;
	}	

}



/*
 Purpose:Sequencing Request Implemented
*/
function handleSequencingRequest(strRequest)
 {
	try
		{
			var strTarget, strOrigRequest;
			if(strRequest.indexOf("Choice") > -1)
			{
				strOrigRequest = strRequest;
				strRequest = strRequest.substring(strRequest.indexOf("=") + 1);
				strTarget = strRequest.substring(0, strRequest.indexOf("}"));
				strRequest = "Choice";
			}
		
		
		
			switch(strRequest.toLowerCase())
				{
					case "start":
						return this.startSequencingRequest();
						 //return this.setExceptionAndReturn(true, "");
					case "resume All":
						return this.resumeAllSequencingRequest();
						//return this.setExceptionAndReturn(true, "");
					case "exit":	
						return this.exitSequencingRequest();	
						//return this.setExceptionAndReturn(true, "");
					case "retry":	
						return this.retrySequencingRequest();
						//return this.setExceptionAndReturn(true, "");
					case "continue":	
						return this.continueSequencingRequest();
						//return this.setExceptionAndReturn(true, "");
					case "previous":
						return this.previousSequencingRequest();
						//return this.setExceptionAndReturn(true, "");
					case "choice":	
						return this.choiceSequencingRequest(strTarget);
						//return this.setExceptionAndReturn(true, "");
					default:
						return this.setExceptionAndReturn(false, "SB.2.12-1");
				}
		}
		
	catch(ex)
		{
			alert("Error in Sequencing Request");
		}	
 }
 
 
 
 
  /*
 Purpose:Start Sequencing Request Implemented
 */

function startSequencingRequest()
{
	try
	{
	   
		if(this.objCurrentActivityInManifest!=null)
			return false; //return this.setExceptionAndReturn(false, "SB.2.5-1");
		
		objRootNode=getNodeInManifest(getRootID());	
		
		
		if(objRootNode.getElementsByTagName("item").length==0)
			return this.DeliveryRequest(objRootNode.getAttribute("identifier"));
		else
			{
				
				var strDeliveryRequest=FlowSubProcess(objRootNode,"forward",true)
				
				if(strDeliveryRequest==false)
				  return false; //return this.setExceptionAndReturn(false, "SB.2.5-1")
				else
				 return this.DeliveryRequest(strDeliveryRequest);
				
			}	
	}	
	catch(ex)
	 {
	  //alert("Error in Start Sequencing Request Process");
	  return false;
	 }
		
}


/*
Purpose:Resume All Sequencing Request Process
*/
function resumeAllSequencingRequest()
{
	
  try
	{	
	if(this.objCurrentActivityInManifest!=null)
	   return false;//return this.setExceptionAndReturn(false, "SB.2.6-1")
		
	
	if(this.objSuspendedActivityInManifest==null)
		return false;//return this.setExceptionAndReturn(false, "SB.2.6-2")
	
	return this.DeliveryRequest(this.objSuspendedActivityInManifest.getAttribute("identifier"))
	}
	catch(ex)
	 {
	   alert("Error in Resume All Sequencing Request Process");
	 }
	
}


/*
Purpose:Exit Sequencing Request Process
*/

function exitSequencingRequest()
  {
	try
		{
			if(this.objCurrentActivityInManifest==null)
			  return false;//return this.setExceptionAndReturn(false, "SB.2.11-1");
			
			
			if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel,"ActivityStateInformation"),"ActivityIsActive") == "true")
			  return false;//return this.setExceptionAndReturn(false, "SB.2.11-2");
			  
			if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity")==getRootID())
			  {
				//this.objCurrentActivityInManifest=null;
				//setTrackingData(getNodeInTrackingModel("0") ,"GlobalStateInformation","CurrentActivity","0")
				
				return true; //return this.setExceptionAndReturn(true, "")	  
			  }	
			
			 //return this.setExceptionAndReturn(false, "")  
			 return false;
		}
	catch(ex)
		{
			alert("Error in Exit Sequencing Request");
		}
		
  
  }
  
  
  
  /*
Purpose: Retry Sequencing Request process Implemented
*/  
  
  function retrySequencingRequest()
 {
	try
		{
			if(this.objCurrentActivityInManifest==null)
			 return false;//return this.setExceptionAndReturn(false, "SB.2.10-1");
			
			objTrackingNode=getTrackingNode(this.objCurrentActivityInTrackingModel,"ActivityStateInformation")
			
			if(getAttributeValue(objTrackingNode,"ActivityIsActive")=="true" ||getAttributeValue(objTrackingNode,"ActivityIsSuspended")=="true")
				return false;//return this.setExceptionAndReturn(false, "SB.2.10-2");
			
			if(this.objCurrentActivityInManifest.getElementsByTagName("item").length!=0)
			 {
			  //appy flow sub process in forward dirn for currentacitivity whild child flag as true
			  strDeliveryRequest=FlowSubProcess(this.objCurrentActivityInManifest,"forward",true);
			  if(strDeliveryRequest==false)
				return false; //return this.setExceptionAndReturn(false, "SB.2.10-3");
			  else
				return this.DeliveryRequest(strDeliveryRequest);
			  
			 } 
			 else
			  return this.DeliveryRequest(getAttributeValue(getGlobalActivityNode(), "CurrentActivity"));
				
		}
	catch(ex)
		{
			alert("Error in Retry Sequencing Request");
		}	
 
 }
 
 
 
 /*
  
Purpose:Continue Sequencing Request Process Implemented
*/
function continueSequencingRequest()
{
	
	try
	  {	
		if(this.objCurrentActivityInManifest==null)
		   return false;//return this.setExceptionAndReturn(false, "SB.2.7-1")
			

		if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity")!=getRootID())
		 
		  if(getAttributeValue(getSequencingNode(this.objCurrentActivityInManifest.parentNode,"imsss:sequencing/imsss:controlMode"),"flow")=="false")
		    return false;//return this.setExceptionAndReturn(false, "SB.2.7-2");
	
		  //Apply the Flow Subprocess to the Current Activity in the Forward direction with consider children equal to False
		  strDeliveryReq=FlowSubProcess(this.objCurrentActivityInManifest,"forward",false)
		  
		  if(strDeliveryReq==false)
		   return false;//return this.setExceptionAndReturn(false, "");
		  else
		   return this.DeliveryRequest(strDeliveryReq)
	
	  }
	catch(ex)
	  {
		alert("Error in Continue Sequencing Request Process");
	  
	  }   	

}



/*
Purpose:Previous Sequencing Request Process Implemented

*/

function previousSequencingRequest()
{
	try
	{
		
		
	if(this.objCurrentActivityInManifest==null)
		return false;//return this.setExceptionAndReturn(false, "SB.2.8-1");
		
	if(getAttributeValue(getGlobalActivityNode(), "CurrentActivity")!=getRootID())
		if(getAttributeValue(getSequencingNode(this.objCurrentActivityInManifest.parentNode,"imsss:sequencing/imsss:controlMode"),"flow")=="false")
				return false;//return this.setExceptionAndReturn(false, "SB.2.7-2");
		 	
	
	//Apply the Flow Subprocess to the Current Activity in the Backward direction with consider children equal to False
	
	
	 strDeliveryReq=FlowSubProcess(this.objCurrentActivityInManifest,"backward",false);
		  if(strDeliveryReq==false)
		    return false; //return this.setExceptionAndReturn(false, "");
		  else
		   return this.DeliveryRequest(strDeliveryReq)
	}
	catch(ex)
	{
		alert("Error In Previous Sequencing Request Process")
	}	  
	
}



/*
Purpose:Choice Sequencing Request Process Implemented


*/

function choiceSequencingRequest(strTargetActivity)
{
	
	try
		{ 
			
			//this.objTargetNode=this.objCurrentNode;
			var booleanCase=false;
			if(strTargetActivity=="")
			 return false; //return this.setExceptionAndReturn(false, "SB.2.9-1");
			
			objTargetNode=getNodeInManifest(strTargetActivity);
			objRootNode=getNodeInManifest(getRootID());
			
			strOrderedPath=getActivityPath(objTargetNode,objRootNode,true,true);
			
			if(strOrderedPath!="")
			{
				arrActivity=new Array();
				arrActivity=strOrderedPath.split(",");
				
				for(var i=arrActivity.length-1;i>=0;i--)
				{
					objActivity=getNodeInManifest(arrActivity[i]);
					if(SequencingRulesCheckProcess(objActivity,"Hide")!="Nil")
					{	
						return false; //return this.setExceptionAndReturn(false, "SB.2.9-4");
						 
					}
			
				}	
		   }
		  if(strTargetActivity!=getRootID())
		   {	

				if(getAttributeValue(getSequencingNode(objTargetNode.parentNode,"imsss:sequencing/imsss:controlMode"),"choice")=="false")
				  return false; //return this.setExceptionAndReturn(false, "SB.2.9-4");
		   }	
			
			if(this.objCurrentActivityInManifest!=null)
			   objCommonAncestor=getCommonAncestor(this.objCurrentActivityInManifest,objTargetNode);
			
			else
				{
				//common Ancesor will be root node.	
				 objCommonAncestor=objRootNode;
				 //this.objCurrentActivityInManifest=objRootNode;
				 //setInitialObjects();					 
				} 
		
			//if both target activity and current activity are same
			if(objTargetNode.getAttribute("identifier")==getAttributeValue(getGlobalActivityNode(), "CurrentActivity") && (!booleanCase))
			   return true;
			 
			
			//if target activity and current activity are siblings
			if(this.objCurrentActivityInManifest!=null)
			if(objTargetNode.parentNode.getAttribute("identifier")==this.objCurrentActivityInManifest.parentNode.getAttribute("identifier") && (!booleanCase))
				{
					arrOrderPath=new Array();
					var strOrderPath="";
					var strTraverse="";
					
					strPath1=getActivityPath(this.objCurrentActivityInManifest,objCommonAncestor,true,true);
					strPath2=getActivityPath(objTargetNode,objCommonAncestor,true,false);
					strTraverse=getDirection(this.objCurrentActivityInManifest,objTargetNode)
					
					strOrderPath=getOrderedPath(strPath1,strPath2,strTraverse);
					
					
				 if(strOrderPath!="")	
				  {	
					
				   arrOrderPath=strOrderPath.split(",");		
					for(var i=0;i<arrOrderPath.length;i++)
					{
						/*Apply Choice Activity Traversal Subprocess to each activiy.*/
						objActivity=getNodeInManifest(arrOrderPath[i]);
						if(!ChoiceActivityTraversalSubprocess(objActivity,strTraverse))
							return false; //return this.setExceptionAndReturn(false, this.strException);
					   
					}
				   }
				   else
				    return false; //return this.setExceptionAndReturn(false, "SB.2.9-5");		
				    
				    booleanCase=true;
						 
				}
			 	
					/*if Current Activity and common ancestor are the same Or Current
					Activity is Not Defined*/
			
		
			if((getAttributeValue(getGlobalActivityNode(), "CurrentActivity")==objCommonAncestor.getAttribute("identifier")|| this.objCurrentActivityInManifest==null)&& (!booleanCase)) 	
					{
						var strActivityPath=getActivityPath(objTargetNode,objCommonAncestor,true,false)
						
						if (strActivityPath!="")
						{
							var arrActivities = new Array();
								arrActivities = strActivityPath.split(",");
								
								for(var i = arrActivities.length-1 ; i >=0 ; i--)
								{
									objActivity=getNodeInManifest(arrActivities[i]);
									objTrackingNode=getNodeInTrackingModel(arrActivities[i])
									/*Apply Choice Activity Traversal Subprocess to each activiy.*/
									if(! ChoiceActivityTraversalSubprocess(objActivity,"forward"))
										return false; //return this.setExceptionAndReturn(false, this.strException);
									
									//if(this.getTrackingData("ActivityIsActive",arrActivities[i])=="false" && (arrActivities[i]==objCommonAncestor.getAttribute("identifier")&& this.getSequencingInfo(arrActivities[i], "adlseq:constrainedChoiceConsiderations", "preventActivation")=="true"))
									if(getAttributeValue(getTrackingNode(objTrackingNode,"ActivityStateInformation"),"ActivityIsActive")=="false" && (arrActivities[i]==objCommonAncestor.getAttribute("identifier")&& getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/adlseq:constrainedChoiceConsiderations"),"preventActivation")=="true" ))
									  return false; //return this.setExceptionAndReturn(false, "SB.2.9-6");
									
								}
						}
						else
						 return false; //return this.setExceptionAndReturn(false, "SB.2.9-5");
						
						booleanCase=true;
					}
				
			
				//Target activity is the common ancestor of the Current Activity
				if(objTargetNode.getAttribute("identifier")==objCommonAncestor.getAttribute("identifier") && (!booleanCase))
					{
						var strActivityPath=getActivityPath(this.objCurrentActivityInManifest,objTargetNode,true,true);
						
						if(strActivityPath!="")
						{
					
							//set constrained activity to Undefined
								var strConstrainedAct="";
								var strDirection="";
								var arrActivities = new Array();
								arrActivities = strActivityPath.split(",");
								
								for(var i = 0; i < arrActivities.length;i++)
								{
									objActivity=getNodeInManifest(arrActivities[i]);
									if(arrActivities[i]!=arrActivities[arrActivities.length-1])
									{
										if(getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/imsss:controlMode"),"choiceExit")=="false")
										  return false; //return this.setExceptionAndReturn(false, "SB.2.9-7");
									}
									if(strConstrainedAct!="")
									  if(getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/adlseq:constrainedChoiceConsiderations"),"constrainChoice")=="true")
									    strConstrainedAct=arrActivities[i];
								}
								
								if(strConstrainedAct!="")
								{
									for(var i=0;i<arrActivities.length;i++)
									{
										if(strTargetActivity==arrActivities[i])
										{
										  strDirection="forward"
										  break;
										}
									
										if(strConstrainedAct==arrActivities[i])
										{
										 strDirection="backward"
										  break;
										}
										
								 }
								
								/*
								 Apply Choice Flow Subprocess to the strConstrainedAct in
								 specified dirn by strDirection
								 strActivityConsider=Activity returned by choice flow */
								
							    strActivityConsider=choiceFlowSubProcess(strConstrainedAct,strDirection)
							    objActivityConsider=getNodeInManifest(strActivityConsider);
							  
								if((strTargetActivity!=strConstrainedAct||strTargetActivity!=strActivityConsider)&& objActivityConsider.selectSingleNode(strTargetActivity)==null)
								 return false; //return this.setExceptionAndReturn(false, "SB.2.9-8");
							   }	 
								
						}
						else
						return false; //return this.setExceptionAndReturn(false, "SB.2.9-5");
						
						booleanCase=true;
					 	
					}
					
					
					
					//case 5--yet to be done.
					if(!booleanCase)
					 {
						strActivityPath=getActivityPath(this.objCurrentActivityInManifest,objCommonAncestor,true,true);
						if(strActivityPath!="")
						{
							strConstrainedActivity="";
							arrActivityPath=new Array();
							arrActivityPath=strActivityPath.split(",")
							for(var i=0;i<arrActivityPath.length;i++)
							{
								objActivity=getNodeInManifest(arrActivityPath[i]);
								if(i!=arrActivityPath.length-1)
								{
								 if(getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/imsss:controlMode"),"choiceExit")=="false")
								 return false;
								} 
								if(strConstrainedActivity!="")
								  if(getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/adlseq:constrainedChoiceConsiderations"),"constrainChoice")=="true")
									  strConstrainedActivity=arrActivities[i];
							}
							if(strConstrainedActivity!="")
							{
							   for(var i=0;i<arrActivityPath.length;i++)
									{
										if(strTargetActivity==arrActivityPath[i])
										{
										  strDirection="forward"
										  break;
										}
									
										if(strConstrainedActivity==arrActivityPath[i])
										{
										 strDirection="backward"
										  break;
										}
								    }		
							   strActivityConsider=choiceFlowSubProcess(strConstrainedActivity,strDirection)
							   objActivityConsider=getNodeInManifest(strActivityConsider);
							  
							 if((strTargetActivity!=strConstrainedActivity||strTargetActivity!=strActivityConsider)&& objActivityConsider.selectSingleNode(strTargetActivity)==null)
								 return false; //return this.setExceptionAndReturn(false, "SB.2.9-8");    
							}
								 
						 strActivityPath=getActivityPath(objTargetNode,objCommonAncestor,false,true);
						 
						 if(strActivityPath=="")
						 return false;
						 if(getDirection(this.objCurrentActivityInManifest,objTargetNode)=="forward")
						 {
						   arrActivity=new Array();
						   arrActivity=strActivityPath.split(",");
						   for(var i=arrActivity.length-1;i>=0;i--)
						   {
						    objActivity=getNodeInManifest(arrActivity[i]);
						    objTrackingNode=getNodeInTrackingModel(arrActivity[i])
						    if(!ChoiceActivityTraversalSubprocess(objActivity,"forward"))
								return false;
							if(getAttributeValue(getTrackingNode(objTrackingNode,"ActivityStateInformation"),"ActivityIsActive")=="false" && (arrActivity[i]==objCommonAncestor.getAttribute("identifier")&& getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/adlseq:constrainedChoiceConsiderations"),"preventActivation")=="true" ))								
								return false;
						   }
						   
						 
						 }
						 else
						 {
						  for(var i=arrActivity.length-1;i>=0;i--)
						   {
							objActivity=getNodeInManifest(arrActivity[i]);
						    objTrackingNode=getNodeInTrackingModel(arrActivity[i])
						  
							if(getAttributeValue(getTrackingNode(objTrackingNode,"ActivityStateInformation"),"ActivityIsActive")=="false" && (arrActivity[i]==objCommonAncestor.getAttribute("identifier")&& getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/adlseq:constrainedChoiceConsiderations"),"preventActivation")=="true" ))								
								return false;
						   }
						 
						 }
						 
						 		 
						}
					    else
					    return false;
					 
						booleanCase=true;
					 }
					
					//if target Activity is the leaf activity
					if(objTargetNode.getElementsByTagName("item").length==0)
						return this.DeliveryRequest(strTargetActivity);
							
					 /*apply flow subprocess in forward direction*/
					 strDelReq=FlowSubProcess(objTargetNode,"forward",true);
					 if(strDelReq==false)
					 {
						 this.terminateDescendents();
						 this.EndAttemptProcess(objCommonAncestor);					 
						 objTargetNode=this.objCurrentActivityInManifest;
						  return false//return this.setExceptionAndReturn(false, "SB.2.9-9");
					}
					else
					 return this.DeliveryRequest(strDelReq);
					 
			
		}
	catch(ex)
		{
			alert("Error in Choice Sequencing Request Process");
		
		}	
}


/*
 Purpose: Flow Subprocess Implemented
*/


 function FlowSubProcess(objActivity,strDirection,flag) 
  {
	try
		{
			
			
			//var strIdentifiedActivity="";
			arrReturnValue=new Array();
			var strCandidateActivity=objActivity.getAttribute("identifier");
			var strIdentifiedActivity="";
			 
				arrReturnValue=FlowTreeTraversalSubprocess(strCandidateActivity,strDirection,flag,"")
					if(arrReturnValue[0]=="Nil")
						{	
							strIdentifiedActivity=strCandidateActivity;			
							return false;//return this.setExceptionAndReturn(false, "");
						}
					else
						{
							
							strIdentifiedActivity=FlowActivityTraversalSubprocess(arrReturnValue[0],strDirection,"");
							
							if(strIdentifiedActivity!=null)
								return strIdentifiedActivity;
							else
								return false;
						}	
							
			return false;	
		}
	catch(ex)
		{
			alert("Error in Flow Subprocess");
		}
  }
  
 
 /*
 Purpose: Flow Tree Traversal Subprocess Implemented
 
 */ 
  
  
  function FlowTreeTraversalSubprocess(strActivity,strDirection,flag,strPrevDirection)
 {
	try
		{
			
			objActivity=getNodeInManifest(strActivity);
			strReversedDirection=false;
			arrReturnValue=new Array();
			
			if(strActivity != getRootID())
			{
				objSiblings=getChildNodes(objActivity.parentNode.childNodes);
				
				if(strPrevDirection=="backward" && objSiblings[objSiblings.length-1]==strActivity)
					{
						strDirection="backward";
						objActivity=getNodeInManifest(objSiblings[0]);
						strActivity=objSiblings[0];
						//objSiblings=objActivity.parentNode.childNodes;
						strReversedDirection=true;
					}
			}
			
			if(strDirection=="forward")
				{
					objNodes=getNodeInManifest(getRootID()).getElementsByTagName("item");
					if(objActivity.getAttribute("identifier")==objNodes[objNodes.length-1].getAttribute("identifier"))
						{
							arrReturnValue.push("Nil");
							return arrReturnValue; //return new ReturnObject("","",false,"SB.2.1-1");
						
						}
						
					if(objActivity.getElementsByTagName("item").length==0||flag==false)
						{
							
							if(objSiblings[objSiblings.length-1]==objActivity.getAttribute("identifier"))
								{
									return FlowTreeTraversalSubprocess(objActivity.parentNode.getAttribute("identifier"),"forward",false,"");
								}
							else
								{
									for(var i=0;i<objSiblings.length;i++)
									{
										if(objSiblings[i]==objActivity.getAttribute("identifier"))
										 break;
									}
									
									//return new ReturnObject(objSiblings[i+1].getAttribute("identifier"),strDirection,true,"");
									//return objSiblings[i+1].getAttribute("identifier");
									arrReturnValue.push(objSiblings[i+1])
									arrReturnValue.push(strDirection);
									return arrReturnValue;
								}	
						}
					else
						{
							//return new ReturnObject(objSiblings[0].getAttribute("identifier"),strDirection,true,"");
							//return objSiblings[0].getAttribute("identifier")
							
							strAvilableChildren=getAttributeValue(getTrackingNode(getNodeInTrackingModel(objActivity.getAttribute("identifier")),"ActivityStateInformation"),"AvailableChildren")
							if(strAvilableChildren=="")
							{
								arrReturnValue.push(objActivity.getElementsByTagName("item")[0].getAttribute("identifier"))
								arrReturnValue.push(strDirection);
								return arrReturnValue;
							}
							else
							{
								arrAvilableChildren=new Array();
								arrAvilableChildren=strAvilableChildren.split(",");
								arrReturnValue.push(arrAvilableChildren[0])
								arrReturnValue.push(strDirection);
								return arrReturnValue;
							
							} 
						}	
				}	
			
			if(strDirection=="backward")
				{
					if(objActivity.getAttribute("identifier")==getRootID())
					    {
							arrReturnValue.push("Nil");
							return arrReturnValue; //return new ReturnObject("","",false,"SB.2.1-3");
						
						}
						
					if(objActivity.getElementsByTagName("item").length==0 || flag==false)
						{
							if(strReversedDirection==false)
								if(getAttributeValue(getSequencingNode(objActivity.parentNode,"imsss:sequencing/imsss:controlMode"),"forwardOnly")=="true")
								  {
								   arrReturnValue.push("Nil");
								   return arrReturnValue; //return new ReturnObject("","",false,"SB.2.1-4");
								  } 
							
							if(objActivity.getAttribute("identifier")==objSiblings[0])
								return FlowTreeTraversalSubprocess(objActivity.parentNode.getAttribute("identifier"),"backward",false,"");
							
							else
								{
									for(var i=0;i<objSiblings.length-1;i++)
									{
										if(objSiblings[i]==objActivity.getAttribute("identifier"))
										 break;
									}
									//return new ReturnObject(objSiblings[i-1].getAttribute("identifier"),strDirection,true,"");
									//return objSiblings[i-1].getAttribute("identifier");
									arrReturnValue.push(objSiblings[i-1]);
									arrReturnValue.push(strDirection);
									return arrReturnValue;
								}	
									
						}
					else
						{
							strAvilableChildren=getAttributeValue(getTrackingNode(getNodeInTrackingModel(objActivity.getAttribute("identifier")),"ActivityStateInformation"),"AvailableChildren")
							
							if(strAvilableChildren=="")
							{
								if(getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/imsss:controlMode"),"forwardOnly")=="true")
									{
									//return objSiblings[0].getAttribute("identifier") //return new ReturnObject(objSiblings[0].getAttribute("identifier"),"forward",true,"");
									arrReturnValue.push(objActivity.getElementsByTagName("item")[0].getAttribute("identifier"));
									arrReturnValue.push("forward");
									return arrReturnValue
									} 
								else
									{
									//return objSiblings[objSiblings.length-1].getAttribute("identifier") //return new ReturnObject(objSiblings[objSiblings.length-1].getAttribute("identifier"),"backward",true,"");
									arrReturnValue.push(objActivity.getElementsByTagName("item")[objActivity.getElementsByTagName("item").length-1].getAttribute("identifier"));
									arrReturnValue.push("backward");
								    return arrReturnValue 
									}
							}		
							else
							 {
							 
								arrAvilableChildren=new Array();
								arrAvilableChildren=strAvilableChildren.split(",");
								arrReturnValue.push(arrAvilableChildren[0])
								arrReturnValue.push(strDirection);
								return arrReturnValue;
							 
							 }
						}	
				}	
		}
	catch(ex)
		{
			alert("Error in Flow Tree Traversal Subprocess");
		}	
 }
 
/*
Purpose:Flow Activity Traversal Subprocess Implemented-Reffered in Choice Navigation request

*/ 
 
 
 function FlowActivityTraversalSubprocess(strActivity,strDirection,strPrevDirection)
 {
	
	
	try
		{
			arrValue=new Array();
			objActivity=getNodeInManifest(strActivity);
			
			if(getAttributeValue(getSequencingNode(objActivity.parentNode,"imsss:sequencing/imsss:controlMode"),"flow")=="false")
			  return null;  // return new ReturnObject(strActivity,strDirection,false,"SB.2.2-1");
			 
			if(SequencingRulesCheckProcess(objActivity,"Pre")!="Nil")
			  {	
				arrValue=FlowTreeTraversalSubprocess(strActivity,strDirection,false,strPrevDirection)
				if(arrValue[0]=="Nil")
					 return null; //return new ReturnObject(strActivity,strDirection,false,this.strException);
				else
					{
						if(strDirection=="backward"&& arrValue[1]=="backward")
							return FlowActivityTraversalSubprocess(arrValue[0],strDirection,"");
						else	
							return FlowActivityTraversalSubprocess(arrValue[0],arrValue[1],strPrevDirection);
								
					}
						//Exit Flow Activity Traversal Subprocess - (Return the results of the recursive Flow Activity Traversal Subprocess)
			  } 				
			
			if(checkActivityProcess(objActivity))
				return null //return new ReturnObject(strActivity,strDirection,false,"SB.2.2-2");
			if(objActivity.getElementsByTagName("item").length > 0)
				{
					
					arrValue=FlowTreeTraversalSubprocess(strActivity,strDirection,true,"")
					if(arrValue[0]=="Nil")
						return null //return new ReturnObject(strActivity,this.strDirection,false,this.strException);
					else
						{
							if(strDirection=="backward"&& arrValue[1]=="forward")
								return FlowActivityTraversalSubprocess(arrValue[0],"forward","backward");
							else
								return FlowActivityTraversalSubprocess(arrValue[0],strDirection,"");
						}
					//Exit Flow Activity Traversal Subprocess - (Return the results of the recursive Flow Activity Traversal Subprocess)		
				}		
			
			return strActivity;
		}
	catch(ex)
		{
			alert("Error in Flow Activity Traversal Subprocess");
		}	
 
 }	  
 
 
 
/*
Purpose:Check Activity Process-Reffered in Flow Activity Traversal Subprocess
*/
function checkActivityProcess(objActivity)
{
	try
		{
			
			if(SequencingRulesCheckProcess(objActivity.parentNode,"Disabled")!="Nil")
				return true;
			
				//Apply the Limit Conditions Check Process to the activity
			if(limitConditionCheckProcess())
				return true;
				
			return false;			
		}
	catch(ex)
		{
			alert("Error in Check Activity Process");
		}	

}
 
 
/*
 Purpose: Limit Condition Check Process
*/
 function limitConditionCheckProcess()
  {
	return false;  
  }
 
 /*
 Purpose: Choice Activity Traversal Subprocess Implemented--Reffered in ChoiceNavigationRequest
 
 */
 
 function ChoiceActivityTraversalSubprocess(objActivity,strDirection)
 {
	try
		{
			if(strDirection=="forward")
				{
					if(SequencingRulesCheckProcess(objActivity,"Pre")!="Nil")
						return false; //return this.setExceptionAndReturn(false, "SB.2.4-1");
					else	
						return true;	
				}
			if(strDirection=="backward")
				{
					if(objActivity.parentNode!=null)
						{
							if(getAttributeValue(getSequencingNode(objActivity.parentNode,"imsss:sequencing/imsss:controlMode"),"forwardOnly")=="true")
								return false; //return this.setExceptionAndReturn(false, "SB.2.4-2")
								
						}
					else
						return false;//return this.setExceptionAndReturn(false, "SB.2.4-3");
						
					
					return true;	
				}	
		}
	catch(ex)
		{
			alert("Error in Choice Activity Traversal Subprocess");
		}	
 }
 
 /*
 Purpose:Choice Flow Subprocess Implemented-Reffered in choice sequencing request
 */
 
 
 function choiceFlowSubProcess(strActivity,strDirection)
{
	try
		{
			//Apply the Choice Flow Tree Traversal Subprocess to the activity in the traversal direction
			strActivity=choiceFlowTreeTraversalSubProcess(strActivity,strDirection)

			if(strActivity!="Nil")
			 return strActivity;
			else
			 return objActivity.getAttribute("identifier");
		 
		}
	catch(ex)
		{
		 alert("Error in choice flow Sub Process");
		}	

}

/*
Purpose:Choice Flow Tree Traversal Subprocess-Reffered in Choice Flow Subprocess
*/


function choiceFlowTreeTraversalSubProcess(strActivity,strDirection)
{
  try
	{
		objActivity=getNodeInManifest(strActivity);
		//objSiblings=objActivity.parentNode.getElementsByTagName("item");
		if(strDirection=="forward")
			{
				objAcitvityNodes=getNodeInManifest(getRootID()).getElementsByTagName("item");
				if(objAcitvityNodes[objAcitvityNodes.length-1].getAttribute("identifier")==objActivity.getAttribute("identifier"))
				return "Nil";
				
				
				if(objSiblings[objSiblings.length-1].getAttribute("identifier")==objActivity.getAttribute("identifier"))
				  return choiceFlowTreeTraversalSubProcess(objActivity.parentNode,"forward");
				else
				 {
					
					for(var i=0;i<objSiblings.length;i++)
					 {
						if(objSiblings[i].getAttribute("identifier")==objActivity.getAttribute("identifier"))
						 break;
					 }
					 return objSiblings[i+1].getAttribute("identifier");
				 } 	
				 
			}
		if(strDirection=="backward")
		  {
			if(objActivity.getAttribute("identifier")==getRootID())
				return "Nil";
			if(objSiblings[0].getAttribute("identifier")==objActivity.getAttribute("identifier"))
				  return choiceFlowTreeTraversalSubProcess(objActivity.parentNode,"backward");	
			else
			 {

					for(var i=0;i<objSiblings.length;i++)
					 {
						if(objSiblings[i].getAttribute("identifier")==objActivity.getAttribute("identifier"))
						 break;
					 }
					 return objSiblings[i-1].getAttribute("identifier");
			 }		  	  
		  
		  }	
		  
		  
	}
  catch(ex)
	{
		alert("Error in choice flow tree traversal subprocess");
	}	
 
} 

/*
Purspose:Delivery Request Process Implemented
*/

function DeliveryRequest(strActivity)
 {
	try
		{
//		    alert();
			var strOrderedPath="";
			objActivity=getNodeInManifest(strActivity);
			objRoot=getNodeInManifest(getRootID());
			  
			if(objActivity.getElementsByTagName("item").length!=0)
			   return false; //return this.setExceptionAndReturn(false, "DB.1.1-2");
			
			strOrderedPath=getActivityPath(objActivity,objRoot,true,true);
			 
			 if(strOrderedPath!="")
				{
					arrOrderedActivity=new Array();
					arrOrderedActivity=strOrderedPath.split(",");
					
					for(var i=arrOrderedActivity.length-1;i>=0;i--)
						{
							objActivity=getNodeInManifest(arrOrderedActivity[i]);
							if(checkActivityProcess(objActivity))
								return false; //return this.setExceptionAndReturn(false, "DB.1.1-3");
						}
				}
			 else
				return false;//return this.setExceptionAndReturn(false, "DB.1.1-2");
			
			//alert("Delivery Request:" + strActivity	);
			
			
			return this.ContentDeliveryEnvironmentProcess(strActivity)
			
		}
	catch(ex)
		{
			alert("Error in Delivery Request");
		}  
 
 }
 
 
 
 /*
Purspose:Content Delivery Environment Process
*/
 
 function ContentDeliveryEnvironmentProcess(strIdentifiedActivity)
 {
 try
	{	
	
		//this.objCurrentActivityInManifest = null;
		//this.objCurrentActivityInTrackingModel = null;
	  
	if(getAttributeValue(getTrackingNode(this.objCurrentActivityInTrackingModel,"ActivityStateInformation"),"ActivityIsActive") == "true")
		return false;//return this.setExceptionAndReturn(false, "DB.2-1");
	
	objIdentifiedActivity=getNodeInManifest(strIdentifiedActivity);
	
	if(strIdentifiedActivity!=getAttributeValue(getGlobalActivityNode(), "SuspendedActivity"))
		this.ClearSuspendedActivitySubprocess(strIdentifiedActivity);
	
	
	this.TerminateDescendentAttemptsProcess(objIdentifiedActivity); 
	strOrderedPath=	getActivityPath(objIdentifiedActivity,getNodeInManifest(getRootID()),true,true)
	
	
	if(strOrderedPath!="")
				{
					arrOrderedActivity=new Array();
					arrOrderedActivity=strOrderedPath.split(",");
					arrOrderedActivity.reverse();
					for(var i=arrOrderedActivity.length-1;i>=0;i--)
						{
							//objActivity=this.xmlDoc.selectSingleNode("//item[@identifier='"+ arrOrderedActivity[i] +"']")
							objActivity=getNodeInTrackingModel(arrOrderedActivity[i]);
							if(getAttributeValue(getTrackingNode(objActivity,"ActivityStateInformation"),"ActivityIsActive")=="false")
							  if(getAttributeValue(getSequencingNode(objActivity,"imsss:sequencing/imsss:deliveryControls"),"tracked")=="true")
							   if(getAttributeValue(getTrackingNode(objActivity,"ActivityStateInformation"),"ActivityIsSuspended")=="true")
							   {
							     
							     setTrackingData(objActivity,"ActivityStateInformation","ActivityIsSuspended","false")
							     setInitialObjects();
							   }  
							   else
								 {
										//Increment the Activity Attempt Count for the activity
										
										var strActivityAttemptCount=getAttributeValue(getTrackingNode(objActivity,"ActivityProgressInformation"),"AttemptCount")
										strActivityAttemptCount=parseInt(strActivityAttemptCount)+1;
										setTrackingData(objActivity, "ActivityProgressInformation","AttemptCount",strActivityAttemptCount);
										
										if(parseInt(strActivityAttemptCount)==1)
											setTrackingData(objActivity, "ActivityProgressInformation","ProgressStatus","true");
											
									    setInitialObjects();
								 }	
								 setTrackingData(objActivity,"ActivityStateInformation","ActivityIsActive","true")
						}
						
				}
					setTrackingData(getNodeInTrackingModel("0"),"GlobalStateInformation","CurrentActivity",strIdentifiedActivity);
					setInitialObjects();
					
					objTargetNode=selectSingleNode(top.GlobalObject.objXMLManifest.getElementsByTagName("resource"),"identifier",this.objCurrentActivityInManifest.getAttribute("identifierref"));
					//document.frames["testContent"].location =  top.GlobalObject.strRelativePath  + objTargetNode.getAttribute("href")+(this.objCurrentActivityInManifest.getAttribute("parameters")!=null?this.objCurrentActivityInManifest.getAttribute("parameters"):"");
					var strPath=top.GlobalObject.strRelativePath
					
					if(strPath.indexOf("Teacher")>-1)
					 strPath=strPath.substring(0,strPath.indexOf("Teacher/"))
			 
	var objBasePath = top.GlobalObject.objXMLManifest.getElementsByTagName("resources");
	var strBasePath = "";
	if(objBasePath.length > 0)
	{
		
		objBasePath = objBasePath[0];
		strBasePath = objBasePath.getAttribute("xml:base");
	}			 
					if (strBasePath == null)
						var strLocation=strPath + objTargetNode.getAttribute("xml:base") + objTargetNode.getAttribute("href")+(this.objCurrentActivityInManifest.getAttribute("parameters")!=null?this.objCurrentActivityInManifest.getAttribute("parameters"):"")
					else
						var strLocation=strPath + strBasePath + objTargetNode.getAttribute("xml:base") + objTargetNode.getAttribute("href")+(this.objCurrentActivityInManifest.getAttribute("parameters")!=null?this.objCurrentActivityInManifest.getAttribute("parameters"):"")
					//var strLocation=strPath + strBasePath + objTargetNode.getAttribute("xml:base") + objTargetNode.getAttribute("href")+(this.objCurrentActivityInManifest.getAttribute("parameters")!=null?this.objCurrentActivityInManifest.getAttribute("parameters"):"")
					//var strLocation=top.GlobalObject.strRelativePath  + strPath + objTargetNode.getAttribute("xml:base") + objTargetNode.getAttribute("href")+(objNode.getAttribute("parameters")!=null?objNode.getAttribute("parameters"):"")
					
					document.getElementById('testContent').setAttribute("src",strLocation)
					itemCount();
					//checkUI();  
					//checkMyResources();
					
					top.API_1484_11 = new CommunicationSessionObject();
					
					return true;
					/*if(this.getSequencingInfo(arrOrderedActivity[i], "imsss:deliveryControls", "tracked") == "false")
						{
							
						}*/
	}
	catch(ex)
		{
			alert("Error in Content Delivery Environment Process");
		}						
		
 }	
 
 
 
 
 function ClearSuspendedActivitySubprocess(strIdentifiedActivity)
 {
	try
		{
				//this.strIdentifiedActivity="activity_210"
				//this.strSuspendedActivity="acitvity_1110"
				var flag=true;
				if(this.objSuspendedActivityInManifest!=null)
				 {	
					objIdentifiedActivity=getNodeInManifest(strIdentifiedActivity);
					objCommonAncestor=getCommonAncestor(objIdentifiedActivity,this.objSuspendedActivityInManifest);
					strOrderedPath=getActivityPath(objSuspendedActivity,objCommonAncestor,true,true);
					
					if(strOrderedPath!="")
						{
							arrOrderedActivity=new Array();
							arrOrderedActivity=strOrderedPath.split(",");
							for(var i=0;i<arrOrderedActivity.length;i++)
							{
								objActivity=getNodeInManifest(arrOrderedActivity[i]);
								objTrackingActivity=getNodeInTrackingModel(arrOrderedActivity[i]);
								
								if(objActivity.getElementsByTagName("item").length==0)
									setTrackingData(objTrackingActivity,"ActivityStateInformation","ActivityIsSuspended","false");
								else
									{
										arrChildAcitvity=getChildNodes(objActivity.childNodes)
										for(i=0;i<arrChildAcitvity.length;i++)
											if(getAttributeValue(getTrackingNode(getNodeInTrackingModel(arrChildAcitvity[i]),"ActivityStateInformation"),"ActivityIsSuspended")!="true")
												flag=false;
										if(flag)
											setTrackingData(objTrackingActivity,"ActivityStateInformation","ActivityIsSuspended","false")
											
									}	
							  }	
							
						}
						this.objSuspendedActivityInManifest=null;
						this.objSuspendedActivityInTrackingModel=null;
						setInitialObjects();	
				 }	
		}
	catch(ex)
		{
			alert("Error in Clear Suspended Activity Subprocess");
		}	
		
	}	
	
		

 