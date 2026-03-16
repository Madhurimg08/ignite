function JsonCommunicationSessionObject() {    
	try {
    
		this.Initialize=SessionMethod_1;
		this.Terminate=SessionMethod_2;
		this.GetValue=DataTransferMethod_1;
		this.SetValue=DataTransferMethod_2;
		this.Commit=DataTransferMethod_3;
		this.GetLastError=SupportMethod_1;
		this.GetErrorString=SupportMethod_2;
		this.GetDiagnostic=SupportMethod_3;
		this.setErrorAndReturn=setErrorAndReturn;
		this.validateIdentifierDataTypes=validateIdentifierDataTypes;
		this.checkForAnyDependencies=checkForAnyDependencies;
		this.appendCurrentSCOToDEModel=appendCurrentSCOToDEModel;
		this.appendToDEValuesToDBList=appendToDEValuesToDBList;
		this.doTerminationTasks=doTerminationTasks;
		this.arrDEValuesToDB=new Array();
		this.strNotInitialized="Not Initialized";
		this.strRunning="Running";
		this.strTerminated="Terminated";
		this.strCommunicationState=this.strNotInitialized;
		this.isTerminate="";
		this.commitCalled="";
		this.strCurrentErrorState="";
		this.strLMSErrorDiagnosticMessage="";
		this.strCurrentTimeForSessionTime=null;
	}
	catch(ex)
	{
		alert("exception in JsonCommunicationSessionObject " + ex.message);
	}
}
// Initialize
function SessionMethod_1(strParameter)
{   
	try
	{
		if(strParameter == undefined)
			return this.setErrorAndReturn("201", "General Argument Error In Call To Initialize", "false");
		else if(strParameter != "")
		    return this.setErrorAndReturn("201", "Initialize expects only Empty String as Parameter", "false");	
		if(this.strCommunicationState == this.strNotInitialized)
		{
			this.strCommunicationState=this.strRunning;
            isCurrentSCOAdded=false;//for each sco.
			this.strCurrentTimeForSessionTime=new Date();
			return this.setErrorAndReturn("0", "", "true");
		}
		else {
        /*By hema
			if(this.strCommunicationState == this.strRunning)
				return this.setErrorAndReturn("103", "CommunicationSession is already Initialized (in Running State)", "false");*/
			else if(this.strCommunicationState == this.strTerminated)
				return this.setErrorAndReturn("104", "CommunicationSession is Terminated", "false");
		}
	}
	catch(ex)
	{
		alert("exception in SessionMethod_1 " + ex.message);
		return this.setErrorAndReturn("102", "Exception occured in call to Initialize", "false");
	}
}
// Terminate
function SessionMethod_2(strParameter)
{
	try
	{
		if(strParameter == undefined)
			return this.setErrorAndReturn("201", "General Argument Error In Call To Terminate", "false");
		else if(strParameter != "")
			return this.setErrorAndReturn("201", "Terminate expects Empty String as Parameter", "false");		
		if(this.strCommunicationState == this.strRunning)
		{
			this.isTerminate="1";
			if (this.commitCalled != "true")
				this.Commit("");
		    this.strCommunicationState=this.strTerminated;
		    var strSeqAndNavJsonText=JSON.stringify(TrackingModel, function(key, value) { return value;});
		    //PageMethods.GetUpdatedSeqAndNavJsonText(strSeqAndNavJsonText, updateSeqJsonCallBack);
			if(dataModelElements[strCurrentSCOID] != null)
			    if(dataModelElements[strCurrentSCOID]["adl.nav.request"] != null)
			        SequencingNavigation(dataModelElements[strCurrentSCOID]["adl.nav.request"].Value);
			return this.setErrorAndReturn("0", "", "true");
		}
		else
		{
			if(this.strCommunicationState == this.strNotInitialized)
				return this.setErrorAndReturn("112", "CommunicationState is Not Initialized", "false");
			else if(this.strCommunicationState == this.strTerminated)
				return this.setErrorAndReturn("113", "CommunicationState is already Terminated", "false");
		}
	}
	catch(ex)
	{
	    alert("exception in SessionMethod_2 " + ex.message);
		return this.setErrorAndReturn("111", "Exception occured in the call to Terminate", "false");
	}
}
// GetValue
var x=0;
function DataTransferMethod_1(strParameter)
{   
	try
	{
		if(strParameter == undefined || strParameter == "")
		    return this.setErrorAndReturn("301", "Data Model Element Not Specified", "false");
		if(isCurrentSCOAdded == false)
		{
		    if(this.appendCurrentSCOToDEModel() == "true")
		        isCurrentSCOAdded=true;
		}		
		if(this.strCommunicationState == this.strRunning)
		{
		    if(strParameter != "cmi._version" && strParameter.indexOf("_version") > -1)
		        return this.setErrorAndReturn("301", "The _version keyword was used incorrectly", "false");
	        var DataElement_1=dataModelElements[strParameter];	        
			if(DataElement_1 == null)
			{
				if(strParameter.indexOf("._children") > -1 || strParameter.indexOf("._count") > -1)
				{
				    var strText="";
				    if(strParameter.indexOf("._children") > -1)
				    {
				        strText="._children";
				        if(isNType(strParameter) == true)
		                {
		                    var strValue=forceDataElementValue(strParameter);
		                    if(strValue != null)
		                        return this.setErrorAndReturn("0", "", strValue);
		                    strValue=forceDataElementValue(convertToNTypeElement(strParameter));
		                    if(strValue != null) // != "" removed.
		                        return this.setErrorAndReturn("0", "", strValue);
		                }
				    }
				    else
				    {
				        strText="._count";	
				        if(isNType(strParameter) == true)
		                {
		                    var strValue=forceDataElementValue(strParameter);		                    
		                    if(strValue != null)
		                        return this.setErrorAndReturn("0", "", strValue);
		                }
				    }
				    var strValue=forceDataElementValue(strParameter.replace(strText,""));
				    if(strValue != null)
						return this.setErrorAndReturn("301", "Data Model Element Does Not Have " + strText.replace("._c","C"), "false");
					else
				        return this.setErrorAndReturn("401", "Undefined data model element passed as a parameter to GetValue", "");
				}
				else
				{ 
			        if(isNType(strParameter) == true)
			        {
			            if(dataModelElements[strCurrentSCOID][strParameter] != null)
			                return this.setErrorAndReturn("0", "", dataModelElements[strCurrentSCOID][strParameter].Value);
			            else
			            {
			                var strIndex=validateIndexes(strParameter, 1);			               
			                if(strIndex == 1 && isDMElementsInitialized(strParameter) == 1)
			                    strIndex=2;
			                if(strIndex == 2)
			                    return this.setErrorAndReturn("403", "Data Model Element Value passed as parameter to GetValue Not Initialized", "");
			                else
			                    return this.setErrorAndReturn("301", "Data Model Collection Element Request Out Of Range", "");			                 
			            }
				    }
				    else
				        return this.setErrorAndReturn("401", "Undefined data model element passed as a parameter to GetValue", "");
				}
			}
			if(isNType(strParameter) == true)
			{
				if(validateIndexes(strParameter, 1) == 1)
				{
					if(dataModelElements[strCurrentSCOID][strParameter] == null)
						return this.setErrorAndReturn("403", "Data Model Element Value passed as parameter to GetValue Not Initialized", "");
					else
						return this.setErrorAndReturn("0", "", dataModelElements[strCurrentSCOID][strParameter].Value);
				}
				else
					return this.setErrorAndReturn("301", "Data Model Collection Element Request Out Of Range", "");
			}
			if(getOrCheckDEAttributeValue(strParameter, "Access", "READ") == true)
			{			
				var strValue=forceDataElementValue(strParameter);
				if(strValue == null || strValue == "")
                    return this.setErrorAndReturn("403", "Data Model Element Value passed as parameter to GetValue Not Initialized", "");	            
				else if(strValue == " " && (strParameter.indexOf(".pattern") > -1 ||  strParameter == "cmi.learner_preference.language" || strParameter=="cmi.location" || strParameter=="cmi.suspend_data" || strParameter=="cmi.score.max"  || strParameter=="cmi.score.min"  || strParameter=="cmi.score.raw" || strParameter=="cmi.score.scaled" || strParameter=="cmi.scaled_passing_score" || strParameter=="cmi.progress_measure"))
				    strValue="";
				return this.setErrorAndReturn("0", "", strValue);
			}	
			else			
				return this.setErrorAndReturn("405", "Data Model Element Is Write Only", "");
		}
		else
		{
			if(this.strCommunicationState == this.strNotInitialized)
				return this.setErrorAndReturn("122", "Attempt To Retrieve Data Before Initialization", "false");
			else if(this.strCommunicationState == this.strTerminated)
				return this.setErrorAndReturn("123", "Attempt To Retrieve Data After Termination", "false");
		}		
	}
	catch(ex)
	{
		alert("exception in DataTransferMethod_1 " + ex.message);
		return this.setErrorAndReturn("301", "Exception occured in the call to GetValue", "false");
	}	
}
// SetValue
function DataTransferMethod_2(strParameter_1, strParameter_2)
{
	try
	{       
		var Terminate=null;
		if(strParameter_1 == undefined || strParameter_1 == "")
			return this.setErrorAndReturn("351", "Data Model Element Not Specified", "false");
		if(isCurrentSCOAdded == false)
		{
		    if(this.appendCurrentSCOToDEModel() == "true")
		        isCurrentSCOAdded=true;
		}
		if(!isNaN(strParameter_2))
		    strParameter_2=strParameter_2+'';
		if(this.strCommunicationState == this.strRunning)
		{
			var DataElement_1=dataModelElements[strParameter_1];
			if(DataElement_1 == null)
			{
		        if(isNType(strParameter_1) == true)
		        {
		            var DEName=convertToNTypeElement(strParameter_1);
		            if(dataModelElements[DEName] != null)
		            {
		                var arrReturn=new Array();
				        arrReturn=validateIndexesForSetValue(strParameter_1);
				        if(arrReturn[arrReturn.length-1] == true)
				        {				         
		                    if(getOrCheckDEAttributeValue(DEName, "Access", "WRITE") == true)
			                {
			                    var strDependencyElements=getOrCheckDEAttributeValue(DEName, "Dependency", null);
					            if(strDependencyElements != null)
						            if(validateDependencies(strDependencyElements, strParameter_1) == false)
							            return this.setErrorAndReturn("408", "Data Model Dependency Not Established", "false");
			                    if(validateIndexes(strParameter_1, 2) == false)
			                        return this.setErrorAndReturn("351", "Data Model Element Collection Set Out Of Range", "false");
			                    var strDataType=getOrCheckDEAttributeValue(DEName, "DataType", null);
			                    var strReturnValue=this.validateIdentifierDataTypes(strDataType, strParameter_1, strParameter_2);
			                    var strDTReturnValue=validateDataType(strDataType, strParameter_2)
		                        if(strDTReturnValue==0 && strReturnValue == 0)
		                        {   
								    var strUpdated=addAttributeOrUpdate(strParameter_1, strParameter_2, strDataType);
						            if(strUpdated == 1)
							        {
							            this.appendToDEValuesToDBList(strParameter_1, strParameter_2);
							            //PageMethods.GetUpdatedDMElementsJsonText(strParameter_1, strParameter_2, strCurrentSCOID, updateCallBackFunction);
								        for(var i=0;i<arrReturn.length-1;i+=2)
								        {
									        if(addAttributeOrUpdate(arrReturn[i], arrReturn[i+1]) == 1)
									        {
									            this.appendToDEValuesToDBList(arrReturn[i], arrReturn[i+1]);
	                                            //PageMethods.GetUpdatedDMElementsJsonText(arrReturn[i], arrReturn[i+1], strCurrentSCOID, updateCallBackFunction);
	                                        }
								        }
								        this.checkForAnyDependencies(strParameter_1, strParameter_2);
								        return this.setErrorAndReturn("0", "", "true");
							        }
							        else if(strUpdated == 2)
							            return this.setErrorAndReturn("351", "The data model element\'s value is already set and cannot be changed", "false");		                            
							        else
        						        return this.setErrorAndReturn("351", "General Set Failure", "false");
		                        }
		                        else if(strReturnValue == -3)
							        return this.setErrorAndReturn("351", "Unique Identifier Constraint Violated", "false");
						        else if(strReturnValue == -2)
							        return this.setErrorAndReturn("351", "General Set Failure", "false");
							    else if(strDTReturnValue == -1 || strReturnValue == -1 || strParameter_2 == "")
					                return this.setErrorAndReturn("406", "Data Model Element Value Specified in the call to SetValue did not meet the DataType requirements", "false");
		                        else 
		                            return this.setErrorAndReturn("407", "Data Model Element Value Out Of Range", "false");		                        
					        }
					        else
					            return this.setErrorAndReturn("404", "Data Model Element Is Read Only", "false");
					    }
					    else 
					        return this.setErrorAndReturn("351", "Data Model Element Collection Set Out Of Range", "false");
					}
		        }
			    else if(dataModelElements[strCurrentSCOID][strParameter_1] != null)
			    {//do check.
			        var strDataType=getOrCheckDEAttributeValue(strParameter_1, "DataType", null);
	                var strReturnValue=this.validateIdentifierDataTypes(strDataType, strParameter_1, strParameter_2);
                    if((validateDataType(strDataType, strParameter_2) == 0) && strReturnValue == 0)
                    {
                        var strDependencyElements=getOrCheckDEAttributeValue(strParameter_1, "Dependency", null);
				        if(strDependencyElements != null)
				        {
					        if(validateDependencies(strDependencyElements, strParameter_1) == false)
						        return this.setErrorAndReturn("408", "Data Model Dependency Not Established", "false");
				        }
			            dataModelElements[strCurrentSCOID][strParameter_1].Value=strParameter_2;
			            this.appendToDEValuesToDBList(strParameter_1, strParameter_2);
			            //PageMethods.GetUpdatedDMElementsJsonText(strParameter_1, strParameter_2, strCurrentSCOID, updateCallBackFunction);
			        }
			        else if(strReturnValue == -1)
					    return this.setErrorAndReturn("406", "Data Model Element Value Specified in the call to SetValue did not meet the DataType requirements", "false");
			    }
			    else if(dataModelElements[strCurrentSCOID][strParameter_1] == null)
			        return this.setErrorAndReturn("401", "Undefined data model element passed as a parameter to SetValue", "false");
			}
			if(isNType(strParameter_1) == false)
			{
				if(getOrCheckDEAttributeValue(strParameter_1, "Access", "WRITE") == true)
				{
					strReturnValue=validateDataType(getOrCheckDEAttributeValue(strParameter_1, "DataType", null), strParameter_2);
					if(strReturnValue == 0)
					{
					    var strUpdated=addAttributeOrUpdate(strParameter_1, strParameter_2, getOrCheckDEAttributeValue(strParameter_1, "DataType", null));
						if(strUpdated == 1)
						{						
						    this.appendToDEValuesToDBList(strParameter_1, strParameter_2);
						    //PageMethods.GetUpdatedDMElementsJsonText(strParameter_1, strParameter_2, strCurrentSCOID, updateCallBackFunction);						    
						}	
						else if(strUpdated == 2)
						    return this.setErrorAndReturn("351", "The data model element\'s value is already set and cannot be changed", "false");
						else
						    return this.setErrorAndReturn("351", "General Set Failure", "false");
					}
					else if(strReturnValue == -1)
						return this.setErrorAndReturn("406", "Data Model Element Value Specified in the call to SetValue did not meet the DataType requirements", "false");
					else
						return this.setErrorAndReturn("407", "Data Model Element Value Out Of Range", "false");
				}
				else
					return this.setErrorAndReturn("404", "Data Model Element Is Read Only", "false");
			}
			this.checkForAnyDependencies(strParameter_1, strParameter_2);
		    return this.setErrorAndReturn("0", "", "true");
		}
		else
		{
			if(this.strCommunicationState == this.strNotInitialized)
				return this.setErrorAndReturn("132", "Attempt To Store Data Before Initialization", "false");
			else if(this.strCommunicationState == this.strTerminated)
				return this.setErrorAndReturn("133", "Attempt To Store Data After Termination", "false");
		}
	}
	catch(ex)
	{
		alert("exception in DataTransferMethod_2 " + ex.message);
		return this.setErrorAndReturn("351", "Exception occured in the call to SetValue", "false");
	}
}
// Commit
function DataTransferMethod_3(strParameter)
{
	try
	{
	    var commitSuccess=true;
		if(strParameter == undefined || strParameter != "")
			return this.setErrorAndReturn("201", "General Argument Error In Call To Commit", "false");
		//hard
		strMode="run";
		if(strMode != "browse" && strMode != "review")
		{
			if(this.strCommunicationState == this.strRunning)
			{
			    this.doTerminationTasks();
				for(var i=0; i<this.arrDEValuesToDB.length;i++)
				{
				    if(this.arrDEValuesToDB[i] != null)
				    {
				        //PageMethods.GetUpdatedDMElementsJsonText(this.arrDEValuesToDB[i][0], this.arrDEValuesToDB[i][1], this.arrDEValuesToDB[i][2], updateCallBackFunction);
				    }					    
				}
				if(commitSuccess == true)
				    this.commitCalled="true";
			}
			else
			{
				if(this.strCommunicationState == this.strNotInitialized)
					return this.setErrorAndReturn("142", "Attempt To Commit Before Initialization", "false");
				else if(this.strCommunicationState == this.strTerminated)
					return this.setErrorAndReturn("143", "Attempt To Commit After Termination", "false");
			}
		}
		return this.setErrorAndReturn("0", "", "true");
	}	
	catch(ex)
	{
	    alert("exception in DataTransferMethod_3 " + ex.message);
		return this.setErrorAndReturn("391", "General Commit Failure", "false");
	}
}
// GetLastError
function SupportMethod_1()
{
	try
	{
		return this.strCurrentErrorState;
	}
	catch(ex)
	{
		alert("exception in SupportMethod_1 " + ex.message);
		return "101";
	}
}
// GetErrorString
function SupportMethod_2(strParameter)
{
	try
	{
	    if(dataModelErrors[strParameter] != null)
		    if(dataModelErrors[strParameter].Description != null)
		        return dataModelErrors[strParameter].Description;
	}
	catch(ex)
	{	
		alert("exception in SupportMethod_2 " + ex.message);		
	}
	return "";
}
// GetErrorDiagnostic
function SupportMethod_3(strParameter)
{
	try
	{
		if(this.strCurrentErrorState == strParameter)
			return this.strLMSErrorDiagnosticMessage;
		if(dataModelErrors[strParameter] != null)
		    if(dataModelErrors[strParameter].Diagnostic != null)
			    return dataModelErrors[strParameter].Diagnostic;
	}
	catch(ex)
	{	
		alert("exception in SupportMethod_3 " + ex.message);
	}
	return "";
}
function setErrorAndReturn(strErrCode, strDiagnostic, objReturnValue)
{
	this.strCurrentErrorState=strErrCode;
	this.strLMSErrorDiagnosticMessage=strDiagnostic;
	return objReturnValue;
}
function appendCurrentSCOToDEModel()
{
    var str=JSON.stringify(dataModelElements, function(key, value){return value;});
    if(str.indexOf("{\""+strCurrentSCOID+"\":") > -1 || str.indexOf(",\""+strCurrentSCOID+"\":") > -1)
        return "true";
    try
    {
        str="{\""+strCurrentSCOID+"\":{\"children\":[]},"+str.substring(1,str.length);
        dataModelElements=eval('('+str+')');
        return "true";
    }
    catch(ex)
    {
        alert("exception in appendCurrentSCOToDEModel " + ex.message);
        dataModelElements=eval('('+str+')');
        return "false";
    }
}
function validateIdentifierDataTypes(strDataType, strParameter_1, strParameter_2)
{
	try
	{
	    if(strDataType == "long_identifier_type")
		{   
		    var strIndex=parseInt(getIndexOfNType(strParameter_1), 10);		    
		    if(dataModelElements[strCurrentSCOID].children != undefined)
		    {
		        for(var i=0;i<dataModelElements[strCurrentSCOID].children.length;i++)
                {
                    if(i!=strIndex && dataModelElements[strCurrentSCOID].children[i] == strParameter_2)
                        return -3;
                }
            }
            if(strParameter_2 == "")
                return -1;
            return 0;
		}
		if(strDataType == "correct_pattern" || strDataType == "learner_pattern")
		{
			var strRegExp=new RegExp("\\.\\d+\\.");
			var intIndex=strParameter_1.search(strRegExp);
			var strTempParameter=strParameter_1.substring(intIndex + 1);
			var strIndexPassed=strTempParameter.substring(0, strTempParameter.indexOf("."));
			var strElementName="cmi.interactions."+strIndexPassed+".type";
			var objDataElement=forceDataElementValue(strElementName);
			if(objDataElement != null && objDataElement != "")//id "" allowed check
			{
				if(strDataType == "correct_pattern")
				    return (validateCorrect_Pattern(objDataElement, strParameter_1, strParameter_2));
				else if(strDataType == "learner_pattern")
				    return (validateLearner_Pattern(objDataElement, strParameter_1, strParameter_2));
			}
			else
				return -1;
		}
		else
			return 0;
	}
	catch(ex)
	{
		alert("exception in validateIdentifierDataTypes " + ex.message);
		return -1;
	}
}
function doTerminationTasks()
{
	try
	{
	    var strTotalTime=null, strTemp;
		if(dataModelElements["cmi.total_time"] != null)
		    strTotalTime=dataModelElements["cmi.total_time"].Value;
		var intYrs=getYears(strTotalTime.substring(strTotalTime.indexOf("P")+1, strTotalTime.indexOf("T")));
		var intMonths=getMonths(strTotalTime.substring(strTotalTime.indexOf("P")+1, strTotalTime.indexOf("T")));
		var intDays=getDays(strTotalTime.substring(strTotalTime.indexOf("P")+1, strTotalTime.indexOf("T")));
		var intHrs=getHrs(strTotalTime.substring(strTotalTime.indexOf("T")+1));
		var intMins=getMins(strTotalTime.substring(strTotalTime.indexOf("T")+1));
		var fltSeconds=getSeconds(strTotalTime.substring(strTotalTime.indexOf("T")+1));
		if(typeof(this.strCurrentTimeForSessionTime) == "object" && this.strCurrentTimeForSessionTime != null)
		{
			var strCurrentTime=new Date();
			strCurrentTime=strCurrentTime-this.strCurrentTimeForSessionTime;//update result in cmi.session_time
			var strMs=parseInt(strCurrentTime%1000);
			var strS=parseInt(strCurrentTime/1000%60);
			var strMins=parseInt(strCurrentTime/1000/60%60);
			var strHrs=parseInt(strCurrentTime/1000/60/60);
			intHrs=intHrs+parseInt(strHrs);
			intMins=intMins+parseInt(strMins);
			fltSeconds=parseInt(fltSeconds+parseFloat(strS.toString()+"." +strMs.toString()));
		}
		else if(typeof(this.strCurrentTimeForSessionTime) == "string")
		{
			intYrs=intYrs+getYears(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("P")+1, this.strCurrentTimeForSessionTime.indexOf("T")));
			intMonths=intMonths+getMonths(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("P")+1, this.strCurrentTimeForSessionTime.indexOf("T")));
			intDays=intDays+getDays(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("P")+1, this.strCurrentTimeForSessionTime.indexOf("T")));
			intHrs=intHrs+getHrs(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("T") + 1));
			intMins=intMins+getMins(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("T") + 1));
			fltSeconds=parseInt(fltSeconds+getHrs(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("T")+1)));
		}		
		strTemp=fltSeconds;
		fltSeconds=fltSeconds%60;		
		strTemp=parseInt(fltSeconds/60);
		intMins=intMins+strTemp;
		strTemp=intMins;
		intMins=intMins%60;		
		strTemp=parseInt(intMins/60);
		intHrs=intHrs+strTemp;
		strTemp=intHrs;
		intHrs=intHrs%24;					
		strTemp=parseInt(intHrs/24);
		intDays=intDays+strTemp;
		strTemp=intDays;
		intDays=intDays%30;		
		strTemp=parseInt(intDays/30);
		intMonths=intMonths+strTemp;
		strTemp=intMonths;
		intMonths=intMonths%12;		
		strTemp=parseInt(intMonths/12);
		intYrs=intYrs+strTemp;					
		strTemp="P" + intYrs + "Y" + intMonths + "M" + intDays + "DT" + intHrs + "H" + intMins + "M" + fltSeconds + "S";
		var strTotalTime=null;		
        this.appendToDEValuesToDBList("cmi.total_time", strTemp);
		return true;
	}
	catch(ex)
	{
		alert("exception in doTerminationTasks " + ex.message);
		return false;
	}
}
function appendToDEValuesToDBList(dEName, dEValue)
{
    try
    {
        var len=this.arrDEValuesToDB.length;
        if(len > 0)
        {
            for(var x=0; x<len; x++)
            {
                if(this.arrDEValuesToDB[x] != null)
                    if(this.arrDEValuesToDB[x][0] == dEName)
                    {
                        this.arrDEValuesToDB[x][1]=dEValue;
                        return;
                    }
            }
        }
        this.arrDEValuesToDB[len]=new Array(3);
        this.arrDEValuesToDB[len][0]=dEName;
        this.arrDEValuesToDB[len][1]=dEValue;
        this.arrDEValuesToDB[len][2]=strCurrentSCOID;
    }
    catch(ex)
    {
        alert("exception in appendToDEValuesToDBList " + ex.message);
    }
    return;
}
//function updateCallBackFunction(res)
//{
//    try
//    {
//        if(res != null && res != "")
//        {
//            var strValue=res.split(",");
//            if(strValue[0] == "true")
//            {
//                for(var i=0;i<top.API_1484_11.arrDEValuesToDB.length;i++)
//                {
//                    if(this.top.API_1484_11.arrDEValuesToDB[i] != null)
//                        if(this.top.API_1484_11.arrDEValuesToDB[i][0] == strValue[1] && this.top.API_1484_11.arrDEValuesToDB[i][2] == strValue[2])
//                        {
//                            this.top.API_1484_11.arrDEValuesToDB[i]=null;
//                            return;
//                        }
//                }
//            }
//        }
//    }
//    catch(ex)
//    {
//        alert("exception in updateCallBackFunction " + ex.message);
//    }    
//}
//function updateSeqJsonCallBack(res)
//{
//    if(res != null)
//    {
//        if(res != "true")
//            alert("exception in updating JsonString. " + res);
//    }    
//}
function updateTMCompletionStatus(strParameter)
{
//    try
//    {
//        //debugger;        
//        if(getAttributeValue("TrackingModel['"+TrackCurrentActivity+"'].AttemptProgressInformation.CompletionStatus") == null || getAttributeValue("TrackingModel['"+TrackCurrentActivity+"'].AttemptProgressInformation.ProgressStatus") == null)
//            return;
//        if(dataModelElements[strCurrentSCOID] != null)
//        {
//            if(dataModelElements[strCurrentSCOID]["cmi.completion_status"] != null)
//            {
//                switch(dataModelElements[strCurrentSCOID]["cmi.completion_status"].Value)
//                {
//	                case "completed":
//		                TrackingModel[TrackCurrentActivity].AttemptProgressInformation.CompletionStatus="true";
//		                TrackingModel[TrackCurrentActivity].AttemptProgressInformation.ProgressStatus="true";
//		                break;
//	                case "incomplete":
//	                case "not attempted":
//		                TrackingModel[TrackCurrentActivity].AttemptProgressInformation.CompletionStatus="false";
//		                TrackingModel[TrackCurrentActivity].AttemptProgressInformation.ProgressStatus="true";
//		                break;
//	                default:
//		                TrackingModel[TrackCurrentActivity].AttemptProgressInformation.ProgressStatus="false";
//		                break;
//                }
////                if(strParameter == "cmi.progress_measure")
////                    TrackingModel[TrackCurrentActivity].AttemptProgressInformation.CompletionAmount=dataModelElements[strCurrentSCOID]["cmi.progress_measure"].Value;
//            }
//        }
//    }
//    catch(ex)
//    {
//        alert("exception in updating updateTMCompletionStatus " + ex.message);
//    }
}
function updateTMNTypeSatisfiedStatus(strParameter1, strParameter2, strId)
{
//    try
//    {
//        //debugger;
//        var strActivityId;
//        if(strId == "0")
//            strActivityId=TrackCurrentActivity;
//        else
//        {
//            if(dataModelElements[strCurrentSCOID] != null)
//                if(dataModelElements[strCurrentSCOID][strParameter1.replace(".success_status", ".id")] != null)        
//                    strActivityId=dataModelElements[strCurrentSCOID][strParameter1.replace(".success_status", ".id")].Value;
//        }
//        if(getAttributeValue("TrackingModel[strActivityId].ObjectiveProgressInformation.SatisfiedStatus") == null || getAttributeValue("TrackingModel[strActivityId].ObjectiveProgressInformation.ProgressStatus") == null)
//            return;
//        switch(strParameter2)
//        {
//            case "passed":
//                TrackingModel[strActivityId].ObjectiveProgressInformation.SatisfiedStatus="true";
//                TrackingModel[strActivityId].ObjectiveProgressInformation.ProgressStatus="true";
//                break;
//            case "failed":
//                TrackingModel[strActivityId].ObjectiveProgressInformation.SatisfiedStatus="false";
//                TrackingModel[strActivityId].ObjectiveProgressInformation.ProgressStatus="true";
//                break;	
//        } 
//        if(strId == "0")
//        {
//            if(getAttributeValue("objManifestSequencingInfo['"+TrackCurrentActivity+"'].primaryObjective.mapInfo.targetObjectiveID") == null || getAttributeValue("objManifestSequencingInfo['"+TrackCurrentActivity+"'].primaryObjective.mapInfo.writeSatisfiedStatus") != "true")
//                return;  
//            var obj=objManifestSequencingInfo[TrackCurrentActivity].primaryObjective.mapInfo;
//            for(var i=0;i<obj.length;i++)
//            {
//                if(obj[i].writeNormalizedMeasure == "true")
//                {
//                    TrackingModel[objManifestSequencingInfo[TrackCurrentActivity].primaryObjective.mapInfo.targetObjectiveID].ObjectiveProgressInformation.SatisfiedStatus="true";
//                    break;
//                }
//            }
//        }
//    }
//    catch(ex)
//    {
//        alert("exception in updating updateTMNTypeSatisfiedStatus " + ex.message);
//    }
}
function updateTMNTypeMeasureStatus(strParameter1, strParameter2, strId)
{
//    try
//    {
//        //debugger;
//        var strActivityId;
//        if(strId == "0")
//            strActivityId=TrackCurrentActivity;
//        else
//        {
//            if(dataModelElements[strCurrentSCOID] != null)
//                if(dataModelElements[strCurrentSCOID][strParameter1.replace(".score.scaled", ".id")] != null)
//                    strActivityId=dataModelElements[strCurrentSCOID][strParameter1.replace(".score.scaled", ".id")].Value;
//        }
//        if(getAttributeValue("TrackingModel['"+strActivityId+"'].ObjectiveProgressInformation.NormalizedMeasure") == null || getAttributeValue("TrackingModel['"+strActivityId+"'].ObjectiveProgressInformation.MeasureStatus") == null)
//            return;
//        TrackingModel[strActivityId].ObjectiveProgressInformation.NormalizedMeasure=strParameter2;
//        TrackingModel[strActivityId].ObjectiveProgressInformation.MeasureStatus="true";        
//        if(strId == "0")
//        {
//            if(getAttributeValue("objManifestSequencingInfo['"+TrackCurrentActivity+"'].primaryObjective.mapInfo") == null)
//                return;
//            var obj=objManifestSequencingInfo[TrackCurrentActivity].primaryObjective.mapInfo;
//            for(var i=0;i<obj.length;i++)
//            {
//                if(obj[i].writeNormalizedMeasure == "true")
//                {
//                    TrackingModel[objManifestSequencingInfo['"+TrackCurrentActivity+"'].primaryObjective.objectiveID].ObjectiveProgressInformation.NormalizedMeasure=strParameter2;
//                    break;
//                }
//            }
//        }
//    }
//    catch(ex)
//    {
//        alert("exception in updating updateTMNTypeMeasureStatus " + ex.message);
//    }
}
function checkForAnyDependencies(strParameter_1, strParameter_2)
{
	try
	{
		var strRegExp=new RegExp("cmi\\.objectives\\.\\d+\\.score\\.scaled");
		strValue=strParameter_2;
		if(strParameter_1.search(strRegExp) == 0)
		{   
            updateTMNTypeMeasureStatus(strParameter_1, strParameter_2);
			return true;
		}
		strRegExp=new RegExp("cmi\\.objectives\\.\\d+\\.success_status");
		if(strParameter_1.search(strRegExp) == 0)
		{   
		    if(addAttributeOrUpdate(strParameter_1.replace("success_status","completion_status"), strParameter_2) == 1)
				this.appendToDEValuesToDBList(strParameter_1.replace("success_status","completion_status"), strParameter_2);
		    updateTMNTypeSatisfiedStatus(strParameter_1, strParameter_2);
			return true;
		}
		switch(strParameter_1)
		{
			case "cmi.completion_status" :
			    var temp1=forceDataElementValue("cmi.completion_threshold");
			    var temp2=forceDataElementValue("cmi.progress_measure");
				if(temp1 != null && temp1 != "" && temp2 != null &&  temp2 != "")
				{
			        if(parseFloat(temp2) >= parseFloat(temp1))
				    {
					    if(strParameter_2 != "completed")
					    {
					        if(addAttributeOrUpdate(strParameter_1, "completed") == 1)
					            this.appendToDEValuesToDBList(strParameter_1, "completed");
					    }
				    }
				    else if(parseFloat(temp2) < parseFloat(temp1))
				    {
					    if(strParameter_2 != "incomplete")
					    {
						    if(addAttributeOrUpdate(strParameter_1, "incomplete") == 1)
						        this.appendToDEValuesToDBList(strParameter_1, "incomplete");
						}
				    }
					updateTMCompletionStatus(strParameter_1);
				}
				else
				    return true;//chk tracked/completionsetbycontent and cmi.completion_status.
				return true;
			case "cmi.progress_measure" :				
		        var temp1=forceDataElementValue("cmi.completion_threshold");
			    if(temp1 != null && temp1 != "")
			    {
				    if(parseFloat(strParameter_2) >= parseFloat(temp1))
				    {
					    if(addAttributeOrUpdate("cmi.completion_status", "completed") == 1)
					        this.appendToDEValuesToDBList("cmi.completion_status", "completed");
					}
				    else if(parseFloat(strParameter_2) < parseFloat(temp1))
				    {
					    if(addAttributeOrUpdate("cmi.completion_status", "incomplete") == 1)
					        this.appendToDEValuesToDBList("cmi.completion_status", "incomplete");
					}
					updateTMCompletionStatus(strParameter_1);
				}	
				return true;
			case "cmi.exit" :
				if((strParameter_2 == "suspend") || (strParameter_2 == "logout"))
				{
					if(addAttributeOrUpdate("cmi.entry", "resume") == 1)
					    this.appendToDEValuesToDBList("cmi.entry", "resume");
				}
				return true;
			case "cmi.success_status" :
		        var temp1=forceDataElementValue("cmi.scaled_passing_score");
		        var temp2=forceDataElementValue("cmi.score.scaled");
			    if(temp1 != null && temp1 != "" && temp2 != null && temp2 != "")
			    {
				    if(parseFloat(temp2) >= parseFloat(temp1))
				    {
					    if(strParameter_2 != "passed")
					    {
						    if(addAttributeOrUpdate(strParameter_1, "passed") == 1)
						        this.appendToDEValuesToDBList(strParameter_1, "passed");
						}
				    }
				    else if(parseFloat(temp2) < parseFloat(temp1))
				    {
					    if(strParameter_2 != "failed")
					    {
						    if(addAttributeOrUpdate(strParameter_1, "failed") == 1)
						        this.appendToDEValuesToDBList(strParameter_1, "failed");
						        
						}
				    }
				    updateTMNTypeSatisfiedStatus(strParameter_1, strParameter_1, "0");
				}
				else
				    return true; // chk tracked, completionsetbycontent and cmi.completion_status.
				return true;
			case "cmi.score.scaled" :
		        var temp1=forceDataElementValue("cmi.scaled_passing_score");		        
			    if(temp1 != null && temp1 != "")
			    {       
			        if(parseFloat(strParameter_2) >= parseFloat(temp1))
			        {
				        if(addAttributeOrUpdate("cmi.success_status", "passed") == 1)
				            this.appendToDEValuesToDBList("cmi.success_status", "passed");
				    }
			        else if(parseFloat(strParameter_2) < parseFloat(temp1))
			        {
				        if(addAttributeOrUpdate("cmi.success_status", "failed") == 1)
				            this.appendToDEValuesToDBList("cmi.success_status", "failed");
				    }
					updateTMNTypeMeasureStatus(strParameter_1, strParameter_2, "0");
				}
				return true;
			case "cmi.session_time" :
				this.strCurrentTimeForSessionTime=strParameter_2;
			default :
				return true;
		}
	}
	catch(ex)
	{
		alert("exception in checkForAnyDependencies " + ex.message);
		return false;
	}
}
