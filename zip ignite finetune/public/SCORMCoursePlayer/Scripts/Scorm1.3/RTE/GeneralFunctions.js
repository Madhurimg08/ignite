function selectSingleNode(objNodeList, strAttributeName, strAttributeValue) {    
    try
    {
        var strValuePresent;
        for(var i = 0 ; i < objNodeList.length; i++)
        {
            strValuePresent = undefined;
            strValuePresent = objNodeList[i].getAttribute(strAttributeName);
            if(strValuePresent == undefined || strValuePresent != strAttributeValue)
                continue;
            else
                return objNodeList[i];			
        }
        return null;
    }catch(ex){alert("exception in selectSingleNode");return null;}
}
    
function getXMLToDB(xmlNewDoc, Id) {    
    try
    { 
        var xmlDoc = XmlDocument.create();
        xmlDoc.loadXML('<DataElements><SCO></SCO></DataElements>'); 
        var objSearchSCONode = selectSingleNode(xmlNewDoc.getElementsByTagName("SCO"),"Id",Id)
        var objNewAttribute = xmlNewDoc.createAttribute("Id");
        objNewAttribute.value = objSearchSCONode.getAttribute("Id");
        var objNewXmlNode=xmlDoc.getElementsByTagName("SCO")[0];
        objNewXmlNode.setAttributeNode(objNewAttribute);
        xmlDoc.documentElement.appendChild(objNewXmlNode);
        var objSearchSCOList = objSearchSCONode.childNodes;
        for(i=0;i<objSearchSCOList.length;i++)
        {	 
            objSearchSCO=objSearchSCOList[i];
            if(objSearchSCO.nodeName=="DataElement")
            {
                if(objSearchSCO.getAttribute("Name")!="adl.nav.request")
                {
                    var objNewXmlNode = xmlDoc.createElement("DataElement");
                    if(objSearchSCO.getAttribute("Name")!=null)
                    {
                        var objNewAttribute = xmlDoc.createAttribute("Name");
                        objNewAttribute.value = objSearchSCO.getAttribute("Name"); 
                        objNewXmlNode.setAttributeNode(objNewAttribute);
                    } 
                    if(objSearchSCO.getAttribute("ValueToDB")!=null)
                    {			
                        objNewAttribute = xmlDoc.createAttribute("ValueToDB");
                        objNewAttribute.value =objSearchSCO.getAttribute("ValueToDB");
                        objNewXmlNode.setAttributeNode(objNewAttribute);
                    }
                    ObjReturnNode=selectSingleNode(xmlDoc.getElementsByTagName("SCO"),"Id",Id)
                    ObjReturnNode.appendChild(objNewXmlNode);
                }			
            }	 
        }
        return xmlDoc.xml
    }catch(ex){}
}

function convertToNTypeElement(strParameter)
{
    try
    {
        var strRegExp = new RegExp("\\.\\d+\\.", "g");
        strParameter = strParameter.replace(strRegExp,".n.");		
        return strParameter;
    }catch(ex){alert("exception in convertToNTypeElement");return strParameter;}
}

function selectNodes(objNodeList, strAttributeName, strAttributeValue)
{
    try
    {
        var strValuePresent;
        var arrNodes = new Array();	
        for(var i = 0 ; i < objNodeList.length; i++)
        {
            strValuePresent = undefined;
            strValuePresent = objNodeList[i].getAttribute(strAttributeName);
            if(strValuePresent == undefined || strValuePresent != strAttributeValue)
                continue;
            else
                arrNodes.push(objNodeList[i]);			
        }		
        return arrNodes;
    }catch(ex){alert("exception in selectSingleNode");return null;}
}

function validateDependencies(strDependencyElements, strParameter)
{
    try
    {
        var arrDependencies = new Array();
        var intIndex, strIndexInElement, strDependencyElementValue;
        arrDependencies = strDependencyElements.split(",");
        for(var i = 0; i < arrDependencies.length; i++)
        {
            strDependencyElements = arrDependencies[i];
            intIndex = strDependencyElements.indexOf(".n.");
            strIndexInElement = strParameter.substring(intIndex + 1);
            strIndexInElement = strIndexInElement.substring(0,strIndexInElement.indexOf("."));
            strDependencyElements = strDependencyElements.replace(".n.", "." + strIndexInElement + ".");
            var objDataElement = new DataElementObject(strDependencyElements);
            strDependencyElementValue = objDataElement.readValue();
            if(strDependencyElementValue == null)
                return false;			
        }
        return true;
    }catch(ex){alert("exception in validateDependencies");return false;}
}

function validateDataType(strDataType,strValue)
{
	try
	{
		switch (strDataType)
	    {
		    case "localized_string_type" :
			    if(strValue.indexOf("{")>-1)
			    {
			     var strRegExp = new RegExp("{lang=[a-z]*}\\w*");
			     if(strValue.search(strRegExp) > -1)
			     return 0;
			     else
			     return -1;
			     }
			     else
			      return 0;
		    case "language_type":
			     return 0;
    		
		    case "characterstring" :
			    return 0;
    			
		    case "time(second,10,2)" :
			    var strDateValue, strYear = "", strMonth = "1", strDay = "1";
				    var strHrs = "0", strMins = "0", strSecs = "0", strMilliSecs = "0";
				    strYear = strValue.substr(0,4);
				    if(parseInt(strYear) < 1970 || parseInt(strYear) > 2038 || isNaN(strYear))
					    return -1;
				    strMonth = strValue.substr(strYear.length + "-".length, 2)
				    if(parseInt(strMonth) < 1 || parseInt(strMonth) > 12)
					    return -1;
				    strDay = strValue.substr(strYear.length + "-".length + strMonth.length + "-".length, 2)
				    if(parseInt(strDay) < 1 || parseInt(strDay) > 31)
					    return -1;
				    strHrs = strValue.substr(strYear.length + "-".length + strMonth.length + "-".length + strDay.length + "T".length, 2)
				    if(parseInt(strHrs) < 0 || parseInt(strHrs) > 23)
					    return -1;
				    strMins = strValue.substr(strYear.length + "-".length + strMonth.length + "-".length + strDay.length + "T".length + strHrs.length + ":".length, 2)
				    if(parseInt(strMins) < 0 || parseInt(strMins) > 59)
					    return -1;
				    strSecs = strValue.substr(strYear.length + "-".length + strMonth.length + "-".length + strDay.length + "T".length + strHrs.length + ":".length + strMins.length + ":".length, 2)
				    if(parseInt(strSecs) < 0 || parseInt(strSecs) > 59)
					    return -1;
				    strMilliSecs = strValue.substr(strYear.length + "-".length + strMonth.length + "-".length + strDay.length + "T".length + strHrs.length + ":".length + strMins.length + ":".length + strSecs.length + ".".length, 2)
				    if(parseInt(strMilliSecs) < 0 || parseInt(strMilliSecs) > 99 || strMilliSecs.length > 2)
					    return -1;	
				    strDateValue = new Date(strYear, strMonth, strDay, strHrs, strMins, strSecs, strMilliSecs);	
				    var strMinDate = new Date("1970/01/01");				
				    var strMaxDate = new Date("2038/01/01");								
				    if((strDateValue < strMinDate) || (strDateValue > strMaxDate))					
				    return -1;				
				    else					
				    return 0;	
    		
		    case "Non-negative integer" :
				    if(isNaN(strValue))
					    return -1;
				    else
				    {
					    if(parseInt(strValue) > 0)
					     {	
						    if(strValue.indexOf(".")==-1)
							    return 0;	
						    else
							    return -1	
				         } 			
					    else
						    return -2;
				    }
    				
		    case "timeinterval(second,10,2)":
				    if(strValue.charAt(0)!="P")
				    return false;
				    if(!isNaN(strValue.charAt(strValue.length-1)))
		    		    return -1;
				    else
				    {
					    arrStr=new Array()
					    if(strValue.indexOf("T")>-1)
					     {
						    arrStr=strValue.split("T");
						    if(arrStr[1]=="")
							    return -1;
					     }
					     if(arrStr.length<0)
						     arrStr[0]=strValue;
				       for(var j=0;j<arrStr.length;j++)	 
				        {
						    intCount=0;
						    for(i=1;i<arrStr[j].length;i++)
						    {
						    if(isNaN(arrStr[j].charAt(i))&& isNaN(arrStr[j].charAt(i+1)))
							    return -1;
						    if(arrStr[j].charAt(i)=="M")
							    intCount++;
						    if(intCount>1)
							    return -1;	
						    }
				        }
				        for(var i=0;i<strValue.length;i++)
				         {
				            if(isNaN(strValue.charAt(i))&& strValue.charAt(i)!=".")
						     strChar=strValue.charAt(i);
						    if((strChar!="P") && (strChar!="M") && (strChar!="Y") && (strChar!="D") && (strChar!="H") && (strChar!="T")&& (strChar!="S"))
						      return -1;
						    intCount=0;
					        for(j=0;j<strValue.length;j++)
					        if(strChar==strValue.charAt(j)&& strChar!="M")
					     	    intCount++;
					        if(intCount>1) 	
				              return -1;
				         }	
					    if(strValue.indexOf("Y")>-1)
					    {
					    strYear=strValue.substring(strValue.indexOf("P")+1,strValue.indexOf("Y"))
					    if(isNaN(strYear))
					    return -1;
					    else if(strYear<0)
					    return -2;
					    else if(strYear.indexOf(".")>-1)
					    return -1;
					    }
					    if(strValue.indexOf("M")>-1)
					    {
						    strMonth=strValue.substring(strValue.indexOf("P"),strValue.indexOf("M"))
						    var strIndex=0;
							    for(var i=(strMonth.length)-1;i>=0;i--)
							    {
								    if(isNaN(strMonth.charAt(i))&& strMonth.charAt(i)!=".")
								    {
								    strIndex=i;
								    break; 
								    }
							    }
						    strMonth=strMonth.substring(strIndex+1,strMonth.length)
						    if(isNaN(strMonth))
							    return -1;
						    else if(parseFloat(strMonth)<0)
							    return -2;	
						    else if(strMonth.indexOf(".")>-1)
							    return -1;
					    }
					    if(strValue.indexOf("D")>-1)
					    {
					     strDay=strValue.substring(strValue.indexOf("P"),strValue.indexOf("D"))
						    var strIndex=0;
							    for(var i=(strDay.length)-1;i>=0;i--)
							    {
								    if(isNaN(strDay.charAt(i))&& strDay.charAt(i)!=".")
								    {
								    strIndex=i;
								    break; 
								    }
							    }
						    strDay=strDay.substring(strIndex+1,strDay.length)
						    if(isNaN(strDay))
							    return -1;
						    else if(parseFloat(strDay)<0)
							    return -2;	
						    else if(strDay.indexOf(".")>-1)
							    return -1;
					    }
					    if(strValue.indexOf("H")>-1)
					    {
					     strHour=strValue.substring(strValue.indexOf("P"),strValue.indexOf("H"))
						    var strIndex=0;
							    for(var i=(strHour.length)-1;i>=0;i--)
							    {
								    if(isNaN(strHour.charAt(i))&& strHour.charAt(i)!=".")
								    {
								    strIndex=i;
								    break; 
								    }
							    }
						    strHour=strHour.substring(strIndex+1,strHour.length)
						    if(isNaN(strHour))
							    return -1;
						    else if(parseFloat(strHour)<0)
							    return -2;		
						    else if(strHour.indexOf(".")>-1)
							    return -1;
					    }
					    if(strValue.indexOf("S")>-1)
					    {
					     strSecond=strValue.substring(strValue.indexOf("P"),strValue.indexOf("S"))
						    var strIndex=0;
							    for(var i=(strSecond.length)-1;i>=0;i--)
							    {
								    if(isNaN(strSecond.charAt(i))&& strSecond.charAt(i)!=".")
								    {
								    strIndex=i;
								    break; 
								    }
							    }
						    strSecond=strSecond.substring(strIndex+1,strSecond.length)
						    if(isNaN(strSecond))
							    return -1;
						    else if(parseFloat(strSecond)<0)
							    return -2;		
						    else if(strSecond.indexOf(".")>-1)
							    {
							     arrSecond=new Array();
							     arrSecond=strSecond.split(".")
							     if(arrSecond[1].length>2)
								    return -2
							    }
					    }
					    return 0;
				    }
    						
		    case "real(10,7) range(0..1)":
			     if(isNaN(strValue))
				    return -1;
			     else
			      {
			        if(parseFloat(strValue)>=0.0 && parseFloat(strValue)<=1.0)
				      {
					    var arrstrValue=new Array();
					    arrstrValue=strValue.split(".");
					    if(arrstrValue[1].length<7)
					    return 0;
					    else
					    return -1;
				      } 	
				    else
				      return -2;  
			      }	
    		
		    case "real(10,7)":
			    if(isNaN(strValue))
				    return -1;
			     else
				    {
					    var arrstrValue=new Array();
					    if(strValue.indexOf(".")>-1)
					    {
						    arrstrValue=strValue.split(".");
						    if(arrstrValue[1].length<7)
						    return 0;
						    else
						    return -1;
					    }
					    return 0;	
				     } 
		    case "real(10,7) range(-1..1)":
    			 
			     if(isNaN(strValue))
				    return -1;
			     else
			      {
			        if(parseFloat(strValue)>=(-1.0) && parseFloat(strValue)<=1.0)
				      {
					    var arrstrValue=new Array();
					    if(strValue.indexOf(".")>-1)
					    {
					     arrstrValue=strValue.split(".");
					     if(arrstrValue[1].length<7)
					     return 0;
					     else
					     return -1;
					    } 
					    return 0;
				      } 	
				    else
				      return -2;  
			      }	
		    case "real(10,7) range(0..*)":
			     if(isNaN(strValue))
				    return -1;
			     else
			     {
			      if(parseFloat(strValue)>=0)
				    {
					    if(strValue.indexOf(".")>-1)
					    {
					    var arrstrValue=new Array();
					    arrstrValue=strValue.split(".");
					    if(arrstrValue[1].length<7)
					    return 0;
					    else
					    return -1;
					    }
					    return 0;
				     } 	
			       else
				     return -2;	 
			      }		
		    case "state(correct,wrong,unanticipated,neutral,real(10,7))":		
			     return (validateArrayDataType(strDataType,strValue));
    			 
		    case "state(completed,incomplete,not_attempted,unknown)" :
			     return (validateArrayDataType(strDataType,strValue));
    			 
		    case "state(ab_initio,resume,_nil_)" :
		         return (validateArrayDataType(strDataType, strValue));
		    case "state(timeout,suspend,logout,normal,_nil_)" :
		        return (validateArrayDataType(strDataType, strValue));
		    case "state(time-out,suspend,logout,normal,_nil_)":
		        return (validateArrayDataType(strDataType, strValue));
		    case "state(true-false,choice,fill-in,long-fill-in,matching,performance,sequencing,likert,numeric,other)":	 
			     return (validateArrayDataType(strDataType,strValue));
    		
		    case "state(-1,0,1)":
			     return(validateArrayDataType(strDataType,strValue));
    			
		    case "state(passed,failed,unknown)":
			     return(validateArrayDataType(strDataType,strValue));	 
    			 
		    case "long_identifier_type" :
			     var strRegExp = new RegExp("urn:\\w*:\\w*");
			     if(strValue.search(strRegExp) > -1)
			     return 0;
		    case "correct_pattern":
			     return 0;	 

		    case "learner_pattern":
			     return 0;	
    			 			 
		    default :
			    return -1;
	    }
	}catch(ex){alert("Exception in validateDataType");return -1;}
}

function validateIndexesForSetValue(strParameter)
{
    try
    {
        var strRegExp = new RegExp("\\.\\d+\\.");
        var intIndex = strParameter.search(strRegExp);
        var strIndexPassed, strTempParameter, strReturnValue, objDataElement;
        var arrReturn = new Array();		
        while(intIndex > -1)
        {
            strTempParameter = strParameter.substring(intIndex + 1);
            strIndexPassed = strTempParameter.substring(0, strTempParameter.indexOf("."));  
            strTempParameter = strParameter.substring(0, intIndex + 1) + "_count";
            objDataElement = new DataElementObject(strTempParameter);
            strReturnValue = objDataElement.readValue();
            if(strReturnValue == null || (parseInt(strReturnValue) < parseInt(strIndexPassed)))
            {
                arrReturn.push(false);
                return  arrReturn;
            }
            if(parseInt(strReturnValue) == parseInt(strIndexPassed))
            {
                arrReturn.push(strTempParameter);
                arrReturn.push(parseInt(strIndexPassed) + 1);
            }
            strTempParameter = strParameter.substring(intIndex + strIndexPassed.length + 1);
            if(strTempParameter.search(strRegExp) == -1)
                intIndex = -1;
            else
                intIndex = intIndex + strIndexPassed.length + 1 + strTempParameter.search(strRegExp);							
        }
        arrReturn.push(true);
        return arrReturn;
    }catch(ex){alert("exception in validateIndexesForSetValue");return false;}
}

function validateLearner_Pattern(strElementType,strElementName,strValue)
{
 switch(strElementType)
 {
	case "true-false":
		if(strValue=="true"||strValue=="false"||strValue=="t"||strValue=="f"||strValue=="1"||strValue=="0")	
		return 0;
	
	case "choice":
		if(strValue.indexOf("[,]"))
		{
		 var arrChoices=new Array();
		 arrChoices=strValue.split("[,]");
			for(var i=0;i<arrChoices.length;i++)
				{
					for(j=i+1;j<arrChoices.length;j++)
						if(arrChoices[i]==arrChoices[j])
							return -1;
				}
		}
		return 0; 
	
	case "fill-in":
		 if(strValue.indexOf("[,]")>-1)
		 {
		  var arrFillvalue=strValue.split("[,]");
		  if(arrFillvalue.length>10)
		  return -1;
		 }
		 return 0;	
		 
	case "long-fill-in":
		var strRegExp = new RegExp("({lang=[a-z]*})*\\w*");
		if(strValue.search(strRegExp) > -1)
		return 0;
	    else
	    return -1;
	    
	case "matching":
		if(strValue.indexOf("[,]")>-1)
		{
			var arrValue=new Array();		
			arrValue=strValue.split("[,]")
			var arrAns=new Array();
			var count=0;
			for(i=0;i<arrValue.length;i++)
			{
				strValue=arrValue[i];
				var arrStep=new Array();
				
				if(strValue.indexOf("[.]")<=-1)
					return -1;
				
				arrStep=strValue.split("[.]")
				for(j=0;j<arrStep.length;j++)
				{
					arrAns[count]=arrStep[j];
					count++;
				}
			
			}
			for(var i=0;i<arrAns.length;i++)
			{
			 for(var j=i+1;j<arrAns.length;j++)
				if(arrAns[i]==arrAns[j])
					return -1;
			}
		}
		else if(strValue.indexOf("[.]")>-1)
		 {
			 var arrValue=new Array();
			 arrValue=strValue.split("[.]")
			  for(var i=0;i<arrValue.length;i++)
				if(arrValue[i]=="")
					return -1;
					
			 return 0;			
		 }
		 else
		 return -1;
	
	case "performance":
		if(strValue.indexOf("[.]")<=-1)  
			return -1;
		if(strValue.indexOf("[,]")>-1)  
		{
			var arrValue=new Array();		
			arrValue=strValue.split("[,]")
			
			if(arrValue.length>250)
				return -1;
			
			var arrAns=new Array();
			var count=0;
			for(i=0;i<arrValue.length;i++)
			{
				strValue=arrValue[i];
				var arrStep=new Array();
				
				if(strValue.indexOf("[.]")<=-1)
					return -1;
				
				arrStep=strValue.split("[.]")
				for(j=0;j<arrStep.length;j++)
				{
					arrAns[count]=arrStep[j];
					count++;
				}
			}
			for(var i=0;i<arrAns.length;i++)
			{
			 for(var j=i+1;j<arrAns.length;j++)
				if(arrAns[i]==arrAns[j])
					return -1;
			}
			for(var i=1;i<arrAns.length;i=i+2)
			{
			 if(!isNaN(arrAns[i]))
			  {	
				 if(arrAns[i].indexOf(".")>-1)
					{
					var arrValue=arrAns[i].split(".")
					if(arrValue.length>0)
					if(arrValue[1].length>7)
					return -1;
					}	
			  }
			}
			return 0;
		}
		else if(strValue.indexOf("[.]")>-1)
		{
		 arrValue=new Array();
		 arrValue=strValue.split("[.]")
		 if(!isNaN(arrValue[1]))
			  {	
				 if(arrValue[1].indexOf(".")>-1)
					{
					var arrAns=new Array();
					arrAns=arrValue[1].split(".")
					if(arrAns[1].length>7)
					return -1;
					}	
			  }
		 return 0;
		}
		else
		return 0;
		
	case "sequencing":
			if(strValue.indexOf("[,]")>-1)
			{
					arrValue1=new Array();
					arrValue1=strValue.split("[,]");
					if(arrValu1.length>35)
						return -1;
					for(var j=0;j<arrValue1.length;j++)
					{
					   for(var k=j+1;k<arrValue1.length;k++)
							if(arrValue1[j]==arrValue1[k])
								return -1;
					}
			}
			return 0;
	
	case "likert":
		 return 0;
		 
	case "numeric":
		 if(strValue.indexOf(".")>-1)
					{
					var arrstrValue=new Array();
					arrstrValue=strValue.split(".");
					if(arrstrValue[1].length<=7)
					return 0;
					else
					return -1;
					}
		 else
			return 0;
				
	case "other":
	   return 0;
	   
	default :
		return -1;
 }
}

function validateCorrect_Pattern(strElementType,strElementName,strValue)
{
 switch(strElementType)
 {
	case "true-false":
		if(strValue=="true"||strValue=="false"||strValue=="t"||strValue=="f"||strValue=="1"||strValue=="0")	
			{
				var strRegExp = new RegExp("\\.\\d+\\.");
				var intIndex = strElementName.search(strRegExp);
				var strIndexPassed, strTempParameter, strReturnValue;
				strTempParameter = strElementName.substring(intIndex + 1);
				strIndexPassed = strTempParameter.search(strRegExp);
				strTempParameter=strTempParameter.substring(strIndexPassed + 1);
				strIndexPassed=strTempParameter.substring(0, strTempParameter.indexOf(".")); 
				if(parseInt(strIndexPassed)>0)
				return -2;
				else
				return true;
			}
		return false;
	
	case "choice":
		var strRegExp = new RegExp("\\.\\d+\\.");
		var intIndex = strElementName.search(strRegExp);
		var strIndexPassed, strTempParameter, strReturnValue;
		strTempParameter = strElementName.substring(intIndex + 1);
	    strIndexPassed = strTempParameter.search(strRegExp);
		strTempParameter=strTempParameter.substring(strIndexPassed + 1);
		strIndexPassed=strTempParameter.substring(0, strTempParameter.indexOf(".")); 
		if(parseInt(strIndexPassed)>=10)
		return -1;
		if(strValue.indexOf("[,]"))
		{
		 var arrChoices=new Array();arrChoices=strValue.split("[,]");
			for(var i=0;i<arrChoices.length;i++)
				{
					for(j=i+1;j<arrChoices.length;j++)
						if(arrChoices[i]==arrChoices[j])
							return -1;
				}
		}
		return 0; 
	
	case "fill-in":
	   {
		var strRegExp = new RegExp("({case-matters=true})*({order-matters=true})*\\w{0,250}[,]\\w{0,250}");
		if(strValue.search(strRegExp) <= -1)
	 	return -1;
		if(strValue.indexOf("[,]")>-1)
		{
		 var arrFillIn=strValue.split("[,]")
		 if(arrFillIn.length>10)
		 return -1;
		}
		return 0;
	   }	
	
	case "long-fill-in":
		 return 0;
	
	case "matching":
		if(strValue.indexOf("[,]")>-1)
		{
			var arrValue=new Array();		
			arrValue=strValue.split("[,]")
			var arrAns=new Array();
			var count=0;
			for(i=0;i<arrValue.length;i++)
			{
				strValue=arrValue[i];
				var arrStep=new Array();
				if(strValue.indexOf("[.]")<=-1)
					return -1;
				arrStep=strValue.split("[.]")
				for(j=0;j<arrStep.length;j++)
				{
					arrAns[count]=arrStep[j];
					count++;
				}
			}
			for(var i=0;i<arrAns.length;i++)
			{
			 for(var j=i+1;j<arrAns.length;j++)
				if(arrAns[i]==arrAns[j])
					return -1;
			}
		}
		else if(strValue.indexOf("[.]")>-1)
		 {
			 var arrValue=new Array();
			 arrValue=strValue.split("[.]")
			  for(var i=0;i<arrValue.length;i++)
				if(arrValue[i]=="")
					return -1;
			 return 0;			
		 }
		 else
		 return -1;
		 
	case "performance":
		if(strValue.indexOf("[.]")<=-1)  
			return false;
		if(strValue.indexOf("[,]")>-1)  
		{
			var arrValue=new Array();		
			arrValue=strValue.split("[,]")
			if(arrValue.length>125)
				return -1;
			var arrAns=new Array();
			var count=0;
			for(i=0;i<arrValue.length;i++)
			{
				strValue=arrValue[i];
				var arrStep=new Array();
				if(strValue.indexOf("[.]")<=-1)
					return -1;
				arrStep=strValue.split("[.]")
				for(j=0;j<arrStep.length;j++)
				{
					arrAns[count]=arrStep[j];
					count++;
				}
			}
			for(var i=0;i<arrAns.length;i++)
			{
			 for(var j=i+1;j<arrAns.length;j++)
				if(arrAns[i]==arrAns[j])
					return -1;
			}
			for(var i=1;i<arrAns.length;i=i+2)
			{
			 if(!isNaN(arrAns[i]))
			  {	
				 if(arrAns[i].indexOf(".")>-1)
					{
					var arrValue=arrAns[i].split(".")
					if(arrValue[1].length>7)
					return -1;
					}	
			  }
			}
			return 0;
		}
		else if(strValue.indexOf("[.]")>-1)
		{
		 arrValue=new Array();
		 arrValue=strValue.split("[.]")
		 if(!isNaN(arrValue[1]))
			  {	
				 if(arrValue[1].indexOf(".")>-1)
					{
					var arrAns=new Array();
					arrAns=arrValue[1].split(".")
					if(arrAns[1].length>7)
					return -1;
					}	
			  }
		 return 0;
		}
		else
		return 0;
		
	case "sequencing":
	    var arrValue=new Array();
		if(strValue.indexOf("[:]")>-1)
	    {
			arrValue=strValue.split("[:]")
			if(arrValue.length>36)
				return -1;
			for(var i=0;i<arrValue.length;i++)
			{
				strValue=arrValue[i];
				if(strValue.indexOf("[,]")>-1)
				{
						arrValue1=new Array();
						arrValue1=strValue.split("[,]");
						for(var j=0;j<arrValue1.length;j++)
						{
						    for(var k=j+1;k<arrValue1.length;k++)
							if(arrValue1[j]==arrValue1[k])
								return -1; 
						}
				}
			}
			return 0;
		 }
		 else
		 {
			if(strValue.indexOf("[,]")>-1)
			{
					arrValue1=new Array();
					arrValue1=strValue.split("[,]");
					for(var j=0;j<arrValue1.length;j++)
					{
					   for(var k=j+1;k<arrValue1.length;k++)
							if(arrValue1[j]==arrValue1[k])
								return -1; ; 
					}
			}
			return 0;
		 } 
	
	case "likert":
		 var strRegExp = new RegExp("\\.\\d+\\.");
		 var intIndex = strElementName.search(strRegExp);
		 var strIndexPassed, strTempParameter, strReturnValue;
		 strTempParameter = strElementName.substring(intIndex + 1);
		 strIndexPassed = strTempParameter.search(strRegExp);
		 strTempParameter=strTempParameter.substring(strIndexPassed + 1);
		 strIndexPassed=strTempParameter.substring(0, strTempParameter.indexOf(".")); 
		 if(parseInt(strIndexPassed)>0)
			return -2;
		 else
			return 0;
			
	case "numeric":
		{
		 var strRegExp = new RegExp("\\.\\d+\\.");
		 var intIndex = strElementName.search(strRegExp);
		 var strIndexPassed, strTempParameter, strReturnValue;
		 strTempParameter = strElementName.substring(intIndex + 1);
		 strIndexPassed = strTempParameter.search(strRegExp);
		 strTempParameter=strTempParameter.substring(strIndexPassed + 1);
		 strIndexPassed=strTempParameter.substring(0, strTempParameter.indexOf(".")); 
		 if(parseInt(strIndexPassed)>0)
		  return -2;
		if (strValue.indexOf("[:]")<=-1)
		    return -1;
		var arrNumValue=new Array();
		arrNumValue=strValue.split("[:]")
			for(var i=0;i<arrNumValue.length;i++)
			{
			if(isNaN(arrNumValue[i]))
			return -1;
			var strNumber=arrNumValue[i];
				if(strNumber.indexOf(".")>-1)
					{
					var arrstrValue=new Array();
					arrstrValue=strNumber.split(".");
					if(arrstrValue[1].length<=7)
					return 0;
					else
					return -1;
					}
			}
		} 
	case "other":
	   return 0;
	   
	default :
		return -1;
 }

}

function validateArrayDataType(strDataType,strValue)
{
    var arrDataType=new Array();
    strDataType=strDataType.substring(strDataType.indexOf("(")+1,strDataType.length-1);
    arrDataType = strDataType.split(",");
    for(var i=0;i<arrDataType.length;i++)
    {
        if(arrDataType[i]=="_nil_")
            arrDataType[i]="";

        if(arrDataType[i]=="real(10")
            if(!isNaN(strValue))
            {
                var arrstrValue=new Array();
                if(strValue.indexOf(".")>-1)
                {
                    arrstrValue=strValue.split(".");
                    if(arrstrValue[1].length<7)
                        return 0;
                    else
                        return -1;
                }
                return 0;	
            }
        if(arrDataType[i]==strValue)
            return 0;
    }
    return -1;
}			  

function getYears(strTime)
{
    try
    {
        if(strTime.indexOf("Y") > -1)
            return parseInt(strTime.substring(0, strTime.indexOf("Y")));
    }catch(ex){alert("exception in getYears");}
    return 0;
}

function getMonths(strTime)
{
    try
    {
        if(strTime.indexOf("M") > -1)
        {
            if(strTime.indexOf("Y") > -1)
                return parseInt(strTime.substring(strTime.indexOf("Y") + 1, strTime.indexOf("M")));
            else
                return parseInt(strTime.substring(0, strTime.indexOf("M")));
        }
    }catch(ex){alert("exception in getMonths");}
    return 0;
}

function getDays(strTime)
{
    try
    {
        if(strTime.indexOf("D") > -1)
        {
            if(strTime.indexOf("M") > -1)
                return parseInt(strTime.substring(strTime.indexOf("M") + 1, strTime.indexOf("D")));
            else if(strTime.indexOf("Y") > -1)
                return parseInt(strTime.substring(strTime.indexOf("Y") + 1, strTime.indexOf("D")));
            else
                return parseInt(strTime.substring(0, strTime.indexOf("D")));
        }
    }catch(ex){alert("exception in getDays");}
    return 0;
}

function getHrs(strTime)
{
    try
    {
        if(strTime.indexOf("H") > -1)
            return parseInt(strTime.substring(0, strTime.indexOf("H")));        
    }catch(ex){alert("exception in getHrs");}
    return 0;
}

function getMins(strTime)
{
    try
    {
        if(strTime.indexOf("M") > -1)
        {
            if(strTime.indexOf("H") > -1)
                return parseInt(strTime.substring(strTime.indexOf("H") + 1, strTime.indexOf("M")));
            else
                return parseInt(strTime.substring(0, strTime.indexOf("M")));
        }
    }catch(ex){alert("exception in getMins");}
    return 0;
}

function getSeconds(strTime)
{
    try
    {
        if(strTime.indexOf("S") > -1)
        {
            if(strTime.indexOf("M") > -1)
                return parseFloat(strTime.substring(strTime.indexOf("M") + 1, strTime.indexOf("S")));
            else if(strTime.indexOf("Y") > -1)
                return parseFloat(strTime.substring(strTime.indexOf("H") + 1, strTime.indexOf("S")));
            else
                return parseFloat(strTime.substring(0, strTime.indexOf("S")));
        }
    }catch(ex){alert("exception in getSeconds");}
    return 0;
}