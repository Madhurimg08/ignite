function DataElementObject(strDataElementName)
{
	try
	{
		this.strName = strDataElementName;
		this.blnImplemented = isImplemented;
		this.objDataElementNodeInDataModelXML = null;
		this.objDataElementNodeInDBValues = null;
		this.blnRead = isRead;
		this.blnWrite = isWrite;
		this.strDefaultValue = getDefaultValue;
		this.strValueFromDB = getValueFromDB;
		this.strValueToDB = getValueToDB;
		this.writeValue = writeValueToDB;
		this.blnNType = isNType;
		this.readValue = readValue;
		this.strDataType = getDataType;
		this.strDependencies = getDependency;
	}catch(ex){alert("exception in DataElementObject");}
}

function getDataType()
{
    try
    {
        if(this.objDataElementNodeInDataModelXML == null)
        {
            if(this.blnImplemented() == false) { alert("unknown dataelement object"); return null; }
        }
        return this.objDataElementNodeInDataModelXML.getAttribute("DataType");
    }catch(ex){alert("exception in getDataType");return null;}
}

function getDependency() {
    try {
        if (this.objDataElementNodeInDataModelXML == null) {
            if (this.blnImplemented() == false) { alert("unknown dataelement object"); return null; }
        }
        return this.objDataElementNodeInDataModelXML.getAttribute("Dependency");
    } catch (ex) { alert("exception in getDependency"); return null; }
}
 
function readValue()
{
    try
    {
        var strValue = this.strValueToDB();
        if(strValue == null)
        {
            strValue = this.strValueFromDB();
            if(strValue == null) { strValue = this.strDefaultValue(); }
        }
        return strValue;
    }catch(ex){alert("exception in readValue");return null;}
}

function getValueToDB()
{
    try
    {
        if(this.objDataElementNodeInDBValues == null)
        {
            var objSearchNode = selectSingleNode(top.API_1484_11.objCurrentInstanceNode.getElementsByTagName("DataElement"), "Name", this.strName);
            this.objDataElementNodeInDBValues = objSearchNode;
            if(objSearchNode == null) { return null; }
        }
        return this.objDataElementNodeInDBValues.getAttribute("ValueToDB");
    }catch(ex){alert("exception in getValueToDB");return null;}
}

function isNType()
{
    try
    {
        var strParameter = this.strName;
        var strRegExp = new RegExp("\\.\\d+\\.");
        return (strParameter.search(strRegExp) > -1);
    }catch(ex){alert("exception in isNType");return false;}
}

function writeValueToDB(strValue) {
    try
	{
		if(this.objDataElementNodeInDBValues == null)
		{
			var objSearchNode = selectSingleNode(top.API_1484_11.objCurrentInstanceNode.getElementsByTagName("DataElement"), "Name", this.strName);
			if(objSearchNode == null)
			{
			    var objNewElement = top.GlobalObject.objXMLDataElementValuesFromToDB.createElement("DataElement");
				var objNewAttribute = top.GlobalObject.objXMLDataElementValuesFromToDB.createAttribute("Name");
				objNewAttribute.value = this.strName;
				objNewElement.setAttributeNode(objNewAttribute);
				objNewAttribute = top.GlobalObject.objXMLDataElementValuesFromToDB.createAttribute("ValueToDB");
				objNewAttribute.value = strValue;
				objNewElement.setAttributeNode(objNewAttribute);
				top.API_1484_11.objCurrentInstanceNode.appendChild(objNewElement);
				this.objDataElementNodeInDBValues = null;
				return true;
			}
			this.objDataElementNodeInDBValues = objSearchNode;				
		}
		var strPresentValue = this.objDataElementNodeInDBValues.getAttribute("ValueToDB");
		if(strPresentValue == null)
		{
			var objNewAttribute = top.GlobalObject.objXMLDataModel.createAttribute("ValueToDB");
			objNewAttribute.value = strValue;
			this.objDataElementNodeInDBValues.setAttributeNode(objNewAttribute);
		}
		else
			this.objDataElementNodeInDBValues.setAttribute("ValueToDB", strValue);
		return true;
} catch (ex) {
   // alert("exception in writeValueToDB");	
    return false;}
}

function getValueFromDB() {
    try
    {
        if(this.objDataElementNodeInDBValues == null)
        {
            var objSearchNode = selectSingleNode(top.API_1484_11.objCurrentInstanceNode.getElementsByTagName("DataElement"), "Name", this.strName);
            this.objDataElementNodeInDBValues = objSearchNode;
            if(objSearchNode == null)
                return null;
        }
        return this.objDataElementNodeInDBValues.getAttribute("Value");
    }catch(ex){alert("exception in getValueFromDB");return null;}
}

function getDefaultValue()
{
    try
    {
        var strValue
        if(this.objDataElementNodeInDataModelXML == null)
        {
            if(this.blnImplemented() == false) { alert("unknown dataelement object"); return undefined; }
        }
        if(strValue==null)  
            return this.objDataElementNodeInDataModelXML.getAttribute("Value");
        else
            return strValue 
    }catch(ex){alert("exception in getDefaultValue");return null;}
}

function isImplemented()
{
    try
    {
        if(checkDataElementForN(this.strName) == true)
            return false;
        var objSearchNode = selectSingleNode(top.GlobalObject.objXMLDataModel.getElementsByTagName("DataElement"), "Name", this.strName);
        if(objSearchNode != null) { this.objDataElementNodeInDataModelXML = objSearchNode; return true; }
        else
        {
            objSearchNode = selectSingleNode(top.GlobalObject.objXMLDataModel.getElementsByTagName("DataElement"), "Name", convertToNTypeElement(this.strName));
            if(objSearchNode == null)
                return false;
            else { this.objDataElementNodeInDataModelXML = objSearchNode; return true; }								
        }
        return false;			
    }catch(ex){alert("exception in blnImplemented");return false;}
}

function isRead()
{
    try
    {
        if(this.objDataElementNodeInDataModelXML == null)
        {
            if(this.blnImplemented() == false) { alert("unknown dataelement object"); return undefined; }
        }
        return (this.objDataElementNodeInDataModelXML.getAttribute("Access").indexOf("Read") > -1)
    }catch(ex){alert("exception in blnRead");return true;}
}

function isWrite()
{
    try
    {
        if(this.objDataElementNodeInDataModelXML == null)
        {
            if(this.blnImplemented() == false) { alert("unknown dataelement object");return undefined; }
        }
        return (this.objDataElementNodeInDataModelXML.getAttribute("Access").indexOf("Write") > -1)
    }catch(ex){alert("exception in blnWrite"); return true;}
}

function checkDataElementForN(strParameter)
{
    try
    {
        return (strParameter.indexOf(".n.") > -1)
    }catch(ex){alert("exception in checkDataElementForN");return false;}
}