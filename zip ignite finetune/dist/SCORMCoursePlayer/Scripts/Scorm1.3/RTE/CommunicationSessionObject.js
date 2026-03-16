function CommunicationSessionObject() {
	try
	{
		this.Initialize = SessionMethod_1;
		this.Terminate = SessionMethod_2; 
		this.GetValue = DataTransferMethod_1;
		this.SetValue = DataTransferMethod_2;
		this.Commit = DataTransferMethod_3;
		this.GetLastError = SupportMethod_1;
		this.GetErrorString = SupportMethod_2;
		this.GetDiagnostic = SupportMethod_3;
		this.validateIdentifierDataTypes = validateIdentifierDataTypes;
		this.checkForAnyDependencies = checkForAnyDependencies;
		this.strCurrentErrorState="0";
		this.strLMSErrorDiagnosticMessage="";
		this.strCurrentTimeForSessionTime = null;
		this.objCurrentInstanceNode = null;

		this.setErrorAndReturn = setErrorAndReturn;
		this.doTerminationTasks=doTerminationTasks;
		this.strNotInitialized = "Not Initialized";
		this.strRunning = "Running";
		this.strTerminated = "Terminated";
		this.strCommunicationState = this.strNotInitialized;
		this.isTerminate="0";
		this.commitCalled=""
	    //this.SetInitializeStatus="false";
		//this.SetFinsihStatus="Not Attempted";
		//this.popupWindowPath=null
		//this.AppPath=null;
		//this.BrowseCourse="BrowseCourse";
		//this.BrowsePlan="BrowsePlan";
		//this.From=this.BrowsePlan;

		//this.LMSInitialize = LInitialize;
	    //this.LMSGetValue = LGetValue;
	    //this.LMSSetValue = LSetValue;
	    //this.LMSCommit = LCommit;
	    //this.LMSFinish = LFinish;
	    
	}catch(ex){alert("exception in CommunicationSessionObject");}
}

function SessionMethod_1(strParameter) {
      try {
        this.SetInitializeStatus="true";	
		if(strParameter == undefined || strParameter != "")
			return this.setErrorAndReturn("201", "General Argument Error In Call To Initialize", "false");
		
		if(this.strCommunicationState == this.strNotInitialized)
		{
			if(strParameter != "")
				return this.setErrorAndReturn("201", "Initialize expects only Empty String as Parameter", "false");
			 getXmldocumentFor_getDataModel();	
			if((top.GlobalObject.objXMLDataModel == null) && (top.GlobalObject.objXMLDataElementValuesFromToDB == null))
			{
			    return this.setErrorAndReturn("102", "exception occured in initializing the required XMLObjects", "false");
			}
            this.strCommunicationState = this.strRunning;
            this.strCurrentSCOInstance = currentNodeId;       
            //changed by hema for scorm 1.3 tracking
            //this.strCurrentSCOInstance = CoursePreferences.Preferences.packageassetid;//document.getElementById("Courseid").value;
          //  this.strCurrentSCOInstance = CoursePreferences.PackageAssetId;
				if(document.getElementById("nameFile")!=null)
				{
				    this.popupWindowPath=document.getElementById("nameFile").value;
				}    
				else
				{
				    // this.popupWindowPath=document.getElementById("ScormVersion").value;
                    //edited by hema
				    this.popupWindowPath = "scorm1p3";
				    this.From=this.BrowseCourse;
				}
			if(top.GlobalObject.objXMLDataElementValuesFromToDB!=null)
			{
			    this.objCurrentInstanceNode	=selectSingleNode(top.GlobalObject.objXMLDataElementValuesFromToDB.getElementsByTagName("SCO"),"Id",this.strCurrentSCOInstance);//---------------ganesh
			}
			if(this.objCurrentInstanceNode == null)
			{
			    if (top.GlobalObject.objXMLDataElementValuesFromToDB == null) {
			        if (navigator.appName == 'Microsoft Internet Explorer') {
			            this.top.GlobalObject.objXMLDataElementValuesFromToDB = new ActiveXObject("Microsoft.XMLDOM");
			            this.top.GlobalObject.objXMLDataElementValuesFromToDB.loadXML("<DataElements></DataElements>");

			        }
			        else {
			            top.GlobalObject.objXMLDataElementValuesFromToDB = XmlDocument.create();
			            top.GlobalObject.objXMLDataElementValuesFromToDB.loadXML("<DataElements></DataElements>");
			        }
			        
			    }
				var objNewElement =top.GlobalObject.objXMLDataElementValuesFromToDB.createElement("SCO");
				var objNewAttribute =top.GlobalObject.objXMLDataElementValuesFromToDB.createAttribute("Id");
				objNewAttribute.value = this.strCurrentSCOInstance;
				objNewElement.setAttributeNode(objNewAttribute);
				top.GlobalObject.objXMLDataElementValuesFromToDB.documentElement.appendChild(objNewElement);
				top.API_1484_11.objCurrentInstanceNode  = selectSingleNode(top.GlobalObject.objXMLDataElementValuesFromToDB.getElementsByTagName("SCO"),"Id",this.strCurrentSCOInstance );
			}
			this.strCurrentTimeForSessionTime = new Date();
			return this.setErrorAndReturn("0", "", "true");
		}
		else
		{
        //by hema
			/*if(this.strCommunicationState == this.strRunning)
				return this.setErrorAndReturn("103", "CommunicationSession is already Initialized (in Running State)", "false");
			else*/
		    if (this.strCommunicationState == this.strTerminated)
				return this.setErrorAndReturn("104", "CommunicationSession is Terminated", "false");
		}
		if (parent != null && parent.TriggerReload != undefined && parent.IsNeedReloadForsatus != undefined && parent.IsNeedReloadForsatus == 1) {
		    parent.TriggerReload();
		    parent.IsNeedReloadForsatus = 0;
		}
	}catch(ex){alert("exception in SessionMethod_1"); return this.setErrorAndReturn("102", "exception occured in call to Initialize", "false");}
}

function SessionMethod_2(strParameter) {   
    try {
        //alert('SessionMethod_2');
        if(strParameter == undefined || strParameter != "")
            return this.setErrorAndReturn("201", "General Argument Error In Call To Terminate", "false");
		if(this.strCommunicationState == this.strRunning)
		{
			if(strParameter != "")
				return this.setErrorAndReturn("201", "Terminate expects Empty String as Parameter", "false");
			else
			{	
			    this.isTerminate="1";
				this.SetInitializeStatus="false";
				this.SetFinsihStatus="completed";
				this.commitCalled="";
				if (this.commitCalled != "true") {
				    this.Commit("");
				    if (parent != null && parent.TriggerReload != undefined && parent.IsNeedReloadForsatus != undefined && parent.IsNeedReloadForsatus == 1) {
				        parent.TriggerReload();
				        parent.IsNeedReloadForsatus = 0;
				    }
				}
				this.strCurrentSCOInstance = "0";
			    this.strCommunicationState = this.strNotInitialized;
			}
			return this.setErrorAndReturn("0", "", "true");
		}
		else
		{
			if(this.strCommunicationState == this.strNotInitialized)
			{
				return this.setErrorAndReturn("112", "CommunicationState is NotInitialized", "false");
			}
			else if(this.strCommunicationState == this.strTerminated)
			{
				return this.setErrorAndReturn("113", "CommunicationState is already Terminated", "false");
			}
		}
	}catch(ex) {return this.setErrorAndReturn("111", "Exception occured in the call to Terminate", "false");}
}

function DataTransferMethod_1(strParameter) {
	try {
		if(strParameter == undefined || strParameter == "")
			return this.setErrorAndReturn("301", "Data Model Element Not Specified", "false");
		var d=document;
		if(strParameter=='cmi.learner_id') return CoursePreferences.UserId;
		if(strParameter=="adl.nav.request_valid.continue" || strParameter=="adl.nav.request_valid.previous")
		{
		    if(top.GlobalObject.mode!="review") { return true; } else { return false; }
		}
		if(strParameter=="cmi.mode" && top.GlobalObject.mode=="review")
			return "review";
	    var DataElement_1 = new DataElementObject(strParameter);
		if(this.strCommunicationState == this.strRunning)
		{
            if(DataElement_1.blnImplemented() == false)
			{
			    if(strParameter.indexOf("._children") > -1)						
				{
				    var DataElement_3 = new DataElementObject(strParameter.replace("._children",""));	
					strReturnValue = DataElement_3.readValue();
					if(strReturnValue != null)
					    return this.setErrorAndReturn("301", "Data Model Element Does Not Have Children", "false");						
				}
				else if(strParameter.indexOf("._count") > -1)
				{
				    var DataElement_4 = new DataElementObject(strParameter.replace("._count",""));
					strReturnValue =DataElement_4.readValue();
					if(strReturnValue != null)
					    return this.setErrorAndReturn("301", "Data Model Element Cannot Have Count", "false");						
				}
                else
					return this.setErrorAndReturn("401", "Undefined data model element passed as a parameter to GetValue", "false");
			}
            if(DataElement_1.blnNType()==true)
            {
                if(validateIndexes(strParameter) == true)
                {
                    var DataElement_2 = new DataElementObject(strParameter);	
                    var strReturnValue = DataElement_2.readValue();							
                    if(strReturnValue == null)
                        return this.setErrorAndReturn("403", "Data Model Element Value passed as parameter to GetValue Not Initialized", "false");
                    else
                        return this.setErrorAndReturn("0", "", strReturnValue);		
                }
                else
                    return this.setErrorAndReturn("301", "Data Model Collection Element Request Out Of Range", "false");
            }
            if(DataElement_1.blnRead() == true)
            {
                var strValue = DataElement_1.readValue();
                if(strValue == null)
                    return this.setErrorAndReturn("403", "Data Model Element Value passed as parameter to GetValue Not Initialized", "false");
                else
                    return this.setErrorAndReturn("0", "", strValue);					
            }	
            else			
                return this.setErrorAndReturn("405", "Data Model Element Is Write Only", "false");
		}
		else
		{
			if(this.strCommunicationState == this.strNotInitialized)
				return this.setErrorAndReturn("122", "Attempt To Retrieve Data Before Initialization", "false");
			else if(this.strCommunicationState == this.strTerminated)
				return this.setErrorAndReturn("123", "Attempt To Retrieve Data After Termination", "false");
		}		
	}catch(ex){alert("exception in DataTransferMethod_1"); return this.setErrorAndReturn("301", "Exception occured in the call to GetValue", "false");}
}

function DataTransferMethod_2(strParameter_1, strParameter_2) {    
	try {
        if(strParameter_1 == undefined || strParameter_1 == "")
            return this.setErrorAndReturn("351", "Data Model Element Not Specified", "false");
		if(!isNaN(strParameter_2))
		    strParameter_2=strParameter_2+''
		if(this.strCommunicationState == this.strRunning)
		{
			var objDataElement = new DataElementObject(strParameter_1)
			if(objDataElement.blnImplemented() == false)
				return this.setErrorAndReturn("401", "Undefined data model element passed as a parameter to SetValue", "false");
			if(objDataElement.blnNType() == false)
			{
				if(objDataElement.blnWrite() == true)
				{
					strReturnValue = validateDataType(objDataElement.strDataType(), strParameter_2);
					if( strReturnValue == 0)
					{
						if(objDataElement.blnRead() == true)
						{
						    if(strParameter_1=='cmi.completion_status' && strParameter_2=='completed')
						        NodeDetails[currentNodeId].iscompleted = "True";
				     
						    if(objDataElement.writeValue(strParameter_2) == false)
						        return this.setErrorAndReturn("351", "General Set Failure", "false");
						}
					}
					else if(strReturnValue == -1)
						return this.setErrorAndReturn("406", "Data Model Element Value Specified in the call to SetValue did not meet the DataType requirements", "false");
					else
						return this.setErrorAndReturn("407", "Data Model Element Value Out Of Range", "false");
				}
				else
					return this.setErrorAndReturn("404", "Data Model Element Is Read Only", "false");
			}
			else
			{
				var arrReturn = new Array();
				arrReturn = validateIndexesForSetValue(strParameter_1);
				if(arrReturn[arrReturn.length - 1] == true)
				{
					if(objDataElement.blnWrite() == true)
					{
						var strDataType=objDataElement.strDataType();
						strReturnValue = this.validateIdentifierDataTypes(strDataType, strParameter_1, strParameter_2); 
						if((validateDataType(objDataElement.strDataType(), strParameter_2) == 0) && (strReturnValue == 0))
						{
							var strDependencyElements = objDataElement.strDependencies();
							if(strDependencyElements != null)
							{
								if(validateDependencies(strDependencyElements, strParameter_1) == false) 
									return this.setErrorAndReturn("408", "Data Model Dependency Not Established", "false");
							}
							if(objDataElement.writeValue(strParameter_2) == true)
							{
								for(var i=0;i<arrReturn.length - 1;i+=2)
								{
									var objDataElementToChange = new DataElementObject(arrReturn[i]);
									objDataElementToChange.writeValue(arrReturn[i+1]);
								}
							}
							else
								return this.setErrorAndReturn("351", "General Set Failure", "false");
						}
						else if(strReturnValue == -3)
							return this.setErrorAndReturn("351", "Unique Identifier Constraint Violated", "false");
						else if(strReturnValue == -2)
							return this.setErrorAndReturn("351", "General Set Failure", "false");
						else
							return this.setErrorAndReturn("406", "Data Model Element Value Specified in the call to SetValue did not meet the DataType requirements", "false");
					}
					else
							return this.setErrorAndReturn("404", "Data Model Element Is Read Only", "false");
				}
				else
					return this.setErrorAndReturn("401", "Undefined data model element passed as a parameter to SetValue", "false");				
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
	}catch(ex){alert("exception in DataTransferMethod_2");return this.setErrorAndReturn("351", "Exception occured in the call to SetValue", "false");}
}

function DataTransferMethod_3(strParameter) {
    try {   
		if(strParameter == undefined || strParameter != "")
			return this.setErrorAndReturn("201", "General Argument Error In Call To Commit", "false");
		if(top.GlobalObject.mode!="browse" && top.GlobalObject.mode!="review")
		{
			if(this.strCommunicationState == this.strRunning)
			{
				this.doTerminationTasks();
				//var url=document.getElementById('WsUrl').value + "/" + 'GetTestDetails.asmx'
//				strUrl=document.getElementById('WsUrl').value
//				strUrl=strUrl.substring(strUrl.lastIndexOf("/")+1)
//				strUrl='http://tempuri.org/'+ strUrl + '/GetTestDetails'
				var intUserID = CoursePreferences.UserId;
				var intCourseInstDtls = CoursePreferences.PackageAssetId;//document.getElementById("Courseid").value;
				
				if(this.SetFinsihStatus != "completed")
				    DataTransferMethod_2('cmi.completion_status','incomplete')
				else
				{
				    NodeDetails[currentNodeId].iscompleted = "True";
				     DataTransferMethod_2('cmi.completion_status','complete')				     
        	     }
				var strPatternToRemove = '<?xml version=\"1.0\"?>';
				var objNewXML = XmlDocument.create();
				var objNewXML=top.GlobalObject.objXMLTrackingModel
				var objNewXML2 = XmlDocument.create();
				if(top.GlobalObject.objXMLDataElementValuesFromToDB!=null&&this.objCurrentInstanceNode!=null&&this.objCurrentInstanceNode.getAttribute("Id")!=null)
				{
				    strRetXML=getXMLToDB(top.GlobalObject.objXMLDataElementValuesFromToDB,this.objCurrentInstanceNode.getAttribute("Id"));
				    objNewXML2.loadXML(strRetXML);
//				    var soapInput_TrackingModel='<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><setTrackingModel xmlns="'+ strUrl +'"><objXML>' + objNewXML2.xml + '</objXML><intUserID>'+ intUserID +'</intUserID><intCourseInst>'+ intCourseInstDtls  +'</intCourseInst></setTrackingModel></soap:Body></soap:Envelope>';
//				    var soapInput_DataModel='<soap:Envelope xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><setDataModel xmlns="'+ strUrl +'"><objXML>' + '<DataElements>' + objNewXML2.xml + '</DataElements>'+ '</objXML><intUserID>'+ + intUserID +'</intUserID><intCourseInst>'+ intCourseInstDtls  +'</intCourseInst><bitIsTerminated>'+ this.isTerminate +'</bitIsTerminated><scoid>'+ this.objCurrentInstanceNode.getAttribute("ID") +'</scoid></setDataModel></soap:Body></soap:Envelope>';	
				    var XML="";				    
				    var completionstatus="<DataElement Name=\"cmi.completion_status\" ValueToDB=\"completed\"/>";
           	        var Notcompletionstatus="<DataElement Name=\"cmi.completion_status\" ValueToDB=\"not_attempted\"/>";
					if(objNewXML2!=null&&objNewXML2.childNodes.length!=0&&objNewXML2.childNodes[0].nodeName=="DataElements")
					{
                        if(objNewXML2.xml.toString().search(completionstatus)!=-1){ XML; }else if(objNewXML2.xml.toString().search(Notcompletionstatus)!=-1) { XML;}
                        if(XML=="") { XML=objNewXML2.xml; }
					}
					else
					{	
                        if(objNewXML2.xml.toString().search(completionstatus)!=-1)
                        {
                            var obj=objNewXML2.xml.toString().replace(completionstatus,'')
                            var objStr=obj.toString().substr(0,obj.toString().length-8);
                            objStr=objStr+completionstatus+obj.toString().substr(obj.toString().length-8,obj.toString().length);
                            XML=objStr;        
                            XML=  '<DataElements>' + XML + '</DataElements>'   	                
                        }
                        else if(objNewXML2.xml.toString().search(Notcompletionstatus)!=-1)
                        {
                            var obj=  objNewXML2.xml.toString().replace(Notcompletionstatus,'')
                            var objStr=obj.toString().substr(0,obj.toString().length-8);
                            objStr=objStr+Notcompletionstatus+obj.toString().substr(obj.toString().length-8,obj.toString().length);
                            XML=objStr;
                            XML=  '<DataElements>' + XML + '</DataElements>'
                        }			
                        if(XML=="")	
                            XML='<DataElements>' + objNewXML2.xml + '</DataElements>'
                    }

                    if (XML != null) {                        
                        if (selectSingleNode(objNewXML2.getElementsByTagName("DataElement"), "ValueToDB", "completed") != null) { ChangeNodeStatus(this.strCurrentSCOInstance); }

                        var myJson = { strXML: XML, userId: CoursePreferences.UserId, courseId: CoursePreferences.CourseId, packageAssetId: CoursePreferences.PackageAssetId, scheduleId: CoursePreferences.scheduleId };
                        var message = JSON.stringify(myJson, function(key, value) { return value; });
                        var response = $.ajax({
                            type: "POST",
                            data: message,
                            async: false,
                            contentType: "application/json; charset=utf-8",
                            dataType: "json",
                            url: requestPath + "/AjaxMethods.aspx/SetBrowsedStatus",
                            success: SucceededCallback,
                            error: OnFailed
                        });
                        this.LmsInitailzeStatus="false";
                        this.LmsFinishStatus="false";
                    }

				    this.SetFinsihStatus="not_attempted";
			        this.SetInitializeStatus="false";
			        try
			        {
			            var callCommit  = XML.indexOf("cmi.total_time");
			            if(callCommit>1) { this.commitCalled="true"; } 	
				        if(this.isTerminate=="1" && returnValue!="")
				        {
					        returnValue=returnValue.substring(returnValue.indexOf("<Activity"),returnValue.indexOf("</Return>"))
					        var strTrackingModel=returnValue.substring(0,returnValue.indexOf("<SCO"))
					        var strDataModel=returnValue.substring(returnValue.indexOf("<SCO"),returnValue.length)
					        if(strTrackingModel!="")
					        {
					            var objNewXML = XmlDocument.create();
					            objNewXML.loadXML(strTrackingModel)
					            var objNode=selectSingleNode(top.GlobalObject.objXMLTrackingModel.getElementsByTagName("Activity"),"ID", this.objCurrentInstanceNode.getAttribute("ID"))
					            top.GlobalObject.objXMLTrackingModel.documentElement.removeChild(objNode);
					            top.GlobalObject.objXMLTrackingModel.documentElement.appendChild(objNewXML.documentElement);
					        }
					        if(strDataModel!="")
					        {
					            var objNewXML = XmlDocument.create();
					            objNewXML.loadXML(strDataModel)
					            var objNode=selectSingleNode(top.GlobalObject.objXMLDataElementValuesFromToDB.getElementsByTagName("SCO"),"ID" ,this.objCurrentInstanceNode.getAttribute("ID"))
					            top.GlobalObject.objXMLDataElementValuesFromToDB.documentElement.removeChild(objNode);
					            top.GlobalObject.objXMLDataElementValuesFromToDB.documentElement.appendChild(objNewXML.documentElement);
					        }
				        }
				    }catch(ex){}
				}
				return this.setErrorAndReturn("0", "", "true");
			}
			else
			{
				if(this.strCommunicationState == this.strNotInitialized)
					return this.setErrorAndReturn("142", "Attempt To Commit Before Initialization", "false");
				else if(this.strCommunicationState == this.strTerminated)
					return this.setErrorAndReturn("143", "Attempt To Commit After Termination", "false");
			}
		}
		else { return this.setErrorAndReturn("0", "", "true"); }
	}catch(ex){ return this.setErrorAndReturn("391", "General Commit Failure", "false");	}
}
    
function SucceededCallback(result) { return result.d; }

function OnFailed(error) { alertandnavigate(); }

function SupportMethod_1() { try { return this.strCurrentErrorState;}catch(ex){alert("exception in SupportMethod_1"); return "101";} }

function SupportMethod_2(strParameter)
{
	try
	{
		var objSearchNode = selectSingleNode(top.GlobalObject.objXMLDataModelErrors.getElementsByTagName("Error"),"Code",strParameter);
		if(objSearchNode) { return objSearchNode.getAttribute("Description"); } else { return ""; }
	}catch(ex) { alert("exception in SupportMethod_2"); return ""; }
}

function SupportMethod_3(strParameter)
{
	try
	{
		if(this.strCurrentErrorState == strParameter)
			return this.strLMSErrorDiagnosticMessage;
		var objSearchNode = selectSingleNode(top.GlobalObject.objXMLDataModelErrors.getElementsByTagName("Error"),"Code",strParameter);
		if(objSearchNode) { return objSearchNode.getAttribute("Dignostic"); } else { return ""; }
	}catch(ex) { alert("exception in SupportMethod_3"); return ""; }
}

function doTerminationTasks() {
    try {
		var objDataElement = new DataElementObject("cmi.total_time");
		var strTotalTime = objDataElement.readValue();
		var intYrs = getYears(strTotalTime.substring(strTotalTime.indexOf("P") + 1, strTotalTime.indexOf("T")));
		var intMonths = getMonths(strTotalTime.substring(strTotalTime.indexOf("P") + 1, strTotalTime.indexOf("T")));
		var intDays = getDays(strTotalTime.substring(strTotalTime.indexOf("P") + 1, strTotalTime.indexOf("T")));
		var intHrs = getHrs(strTotalTime.substring(strTotalTime.indexOf("T") + 1));
		var intMins = getMins(strTotalTime.substring(strTotalTime.indexOf("T") + 1));
		var fltSeconds = getSeconds(strTotalTime.substring(strTotalTime.indexOf("T") + 1));
		if(typeof(this.strCurrentTimeForSessionTime) == "object" && this.strCurrentTimeForSessionTime != null)
		{
			var strCurrentTime = new Date();
			strCurrentTime = strCurrentTime - this.strCurrentTimeForSessionTime;
			var strMs = parseInt(strCurrentTime%1000);
			var strS = parseInt(strCurrentTime/1000%60);
			var strMins = parseInt(strCurrentTime/1000/60%60);
			var strHrs =  parseInt(strCurrentTime/1000/60/60);
			intHrs = intHrs + parseInt(strHrs);
			intMins = intMins + parseInt(strMins);
			fltSeconds = parseInt(fltSeconds + parseFloat(strS.toString() + "." + strMs.toString()));
		}
		else if(typeof(this.strCurrentTimeForSessionTime) == "string")
		{
			intYrs = intYrs + getYears(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("P") + 1, this.strCurrentTimeForSessionTime.indexOf("T")));
			intMonths = intMonths + getMonths(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("P") + 1, this.strCurrentTimeForSessionTime.indexOf("T")));
			intDays = intDays + getDays(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("P") + 1, this.strCurrentTimeForSessionTime.indexOf("T")));
			intHrs = intHrs + getHrs(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("T") + 1));
			intMins = intMins + getMins(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("T") + 1));
			fltSeconds = parseInt(fltSeconds + getHrs(this.strCurrentTimeForSessionTime.substring(this.strCurrentTimeForSessionTime.indexOf("T") + 1)));			
		}	
		var strTemp;
		strTemp = fltSeconds;
		fltSeconds = fltSeconds % 60;
		strTemp = parseInt(fltSeconds / 60);
		intMins = intMins + strTemp;
		strTemp = intMins;
		intMins = intMins % 60;
		strTemp = parseInt(intMins / 60);
		intHrs = intHrs + strTemp;
		strTemp = intHrs;
		intHrs = intHrs % 24;
		strTemp = parseInt(intHrs / 24);
		intDays = intDays + strTemp;
		strTemp = intDays;
		intDays = intDays % 30;
		strTemp = parseInt(intDays / 30);
		intMonths = intMonths + strTemp;
		strTemp = intMonths;
		intMonths = intMonths % 12;	
		strTemp = parseInt(intMonths / 12);
		intYrs = intYrs + strTemp;			
		strTemp = "P" + intYrs + "Y" + intMonths + "M" + intDays + "DT" + intHrs + "H" + intMins + "M" + fltSeconds + "S";
		var objDataElement_2 = new DataElementObject("cmi.total_time");
		var strTotalTime = objDataElement.writeValue(strTemp);
		return true;
	}catch(ex){ alert("exception in doTerminationTasks"); return false; }
}

function setErrorAndReturn(strErrorCode, strDiagnostic, objReturnValue)
{
	try
	{
		this.strCurrentErrorState = strErrorCode;
		this.strLMSErrorDiagnosticMessage = strDiagnostic;
		return objReturnValue;
	} catch(ex) { alert("exception in setErrorAndReturn"); return objReturnValue; }
}

function validateIdentifierDataTypes(strDataType, strParameter_1, strParameter_2) {    
	try {
		if(strDataType == "long_identifier_type")
		{
		    var arrSearchNodes = new Array();
		    arrSearchNodes = selectNodes(this.objCurrentInstanceNode.getElementsByTagName("DataElement"), "ValueToDB", strParameter_2);
		    arrSearchNodes.concat(selectNodes(this.objCurrentInstanceNode.getElementsByTagName("DataElement"), "ValueFromDB", strParameter_2));
			var strNType = convertToNTypeElement(strParameter_1);
			for(var i=0;i<arrSearchNodes.length;i++)
			{
				if((convertToNTypeElement(arrSearchNodes[i].getAttribute("Name")) == strNType) && (strParameter_1 != arrSearchNodes[i].getAttribute("Name")))
					return -3;
			}
			return 0;
		}
		if(strDataType=="correct_pattern")
		{
			var strRegExp = new RegExp("\\.\\d+\\.");
			var intIndex = strParameter_1.search(strRegExp);
			var strTempParameter = strParameter_1.substring(intIndex + 1);
			var strIndexPassed = strTempParameter.substring(0, strTempParameter.indexOf(".")); 	
			var strElementName="cmi.interactions." + strIndexPassed + ".type"
			var objDataElement = new DataElementObject(strElementName);
			if(objDataElement.blnImplemented() == true)
			{
				var strElementDataType = objDataElement.readValue();
				return(validateCorrect_Pattern(strElementDataType, strParameter_1, strParameter_2))
			}
			else
				return -1;
		}
		if(strDataType=="learner_pattern")
		{
			var strRegExp = new RegExp("\\.\\d+\\.");
			var intIndex = strParameter_1.search(strRegExp);
			var strTempParameter = strParameter_1.substring(intIndex + 1);
			var strIndexPassed = strTempParameter.substring(0, strTempParameter.indexOf(".")); 	
			var strElementName="cmi.interactions." + strIndexPassed + ".type"
			var objDataElement = new DataElementObject(strElementName);
			if(objDataElement.blnImplemented() == true)
			{
				var strElementDataType = objDataElement.readValue();
				return(validateLearner_Pattern(strElementDataType,strParameter_1,strParameter_2))
			}
			else
				return -1;
		}
		else
			return 0;
	}catch(ex) { alert("exception in validateIdentifierDataTypes"); return -1; }
}

function checkForAnyDependencies(strParameter_1, strParameter_2)
{
	try
	{
		var strRegExp = new RegExp("cmi\\.objectives\\.\\d+\\.score\\.scaled");
		strValue=strParameter_2;
		if(strValue.search(strRegExp) == 0)
		{
			var objDataElement = new DataElementObject(strParameter_1.replace(".score.scaled", ".id"));
			var strObjectiveID = objDataElement.readValue();
			return true;
		}
		strRegExp = new RegExp("cmi\\.objectives\\.\\d+\\.success_status");
		if(strValue.search(strRegExp) == 0)
		{
			var objDataElement = new DataElementObject(strParameter_1.replace(".success_status", ".id"));
			var strObjectiveID = objDataElement.readValue();
			return true;
		}	 
		switch(strParameter_1)
		{
			case "cmi.completion_status" :
				var objDataElement = new DataElementObject(strParameter_1);
				var objCompletionThreshold = new DataElementObject("cmi.completion_threshold");
				var strCompletionThresholdValue = objCompletionThreshold.readValue();
				var objProgressMeasureValue = new DataElementObject("cmi.progress_measure");
				var strProgressMeasureValue = objProgressMeasureValue.readValue();
				
				if((strCompletionThresholdValue != null) && (strProgressMeasureValue != null))
				{
					if(parseFloat(strProgressMeasureValue) >= parseFloat(strCompletionThresholdValue))
					{
						if(strParameter_2 != "complete")
							objDataElement.writeValue("complete");
					}
					else
					{
						if(strParameter_2 != "incomplete")
							objDataElement.writeValue("incomplete");
					}
				}
				var strReadValue = objDataElement.readValue();
				return true;
			case "cmi.progress_measure" :
				var objDataElement = new DataElementObject("cmi.completion_status");
				var objCompletionThreshold = new DataElementObject("cmi.completion_threshold");
				var strCompletionThresholdValue = objCompletionThreshold.readValue();
				
				if(strCompletionThresholdValue != null)
				{
					if(parseFloat(strParameter_2) >= parseFloat(strCompletionThresholdValue))
						objDataElement.writeValue("complete");
					else
						objDataElement.writeValue("incomplete");					
				}
				var strReadValue = objDataElement.readValue();
				return true;			
			case "cmi.exit" :
				if((strParameter_2 == "suspend") || (strParameter_2 == "logout"))
				{
					var objEntryObject = new DataElementObject("cmi.entry");
					objEntryObject.writeValue("resume");
				}
				return true;				
			case "cmi.success_status" :
				var objDataElement = new DataElementObject(strParameter_1);
				var objScaledPassingScore = new DataElementObject("cmi.scaled_passing_score");
				var objScaledScore = new DataElementObject("cmi.score.scaled");
				return true;			
			case "cmi.score.scaled" :
				var objScaledPassingScore = new DataElementObject("cmi.scaled_passing_score");
				return true;			
			case "cmi.session_time" :
				this.strCurrentTimeForSessionTime = strParameter_2;
			default :
				return true;
		}
	}catch(ex) { alert("exception in checkForAnyDependencies"); return false; }
}

function validateIndexes(strParameter)
{
	try
	{
		var strRegExp = new RegExp("\\.\\d+\\.");
		var intIndex = strParameter.search(strRegExp);
		var strIndexPassed, strTempParameter, strReturnValue;
		while(intIndex > -1)
		{
			if(strParameter.indexOf("._count") > -1 || strParameter.indexOf("._children") > -1)
				return true;
			strTempParameter = strParameter.substring(intIndex + 1);
			strIndexPassed = strTempParameter.substring(0, strTempParameter.indexOf("."));  
			strTempParameter = strParameter.substring(0, intIndex + 1) + "_count";
			var DataElement_5=new DataElementObject(strTempParameter);
			strReturnValue = DataElement_5.readValue();
			if(strReturnValue == null || (parseInt(strReturnValue) < parseInt(strIndexPassed)))
				return  false;
			
			strTempParameter = strParameter.substring(intIndex + strIndexPassed.length + 1);
			if(strTempParameter.search(strRegExp) == -1)
				intIndex = -1;
			else
				intIndex = intIndex + strIndexPassed.length + 1 + strTempParameter.search(strRegExp);
		}
		return true;
	} catch(ex) { alert("exception in validateIndexes"); return false; }
}

function LInitialize() { alert("This package is built as Scorm 1.2 package but it is Scorm 1.3 package"); return "true"; }

function LGetValue() { return "true"; }

function LSetValue() { return "true"; } 

function LCommit() { return "true"; } 

function LFinish() { return "true"; }