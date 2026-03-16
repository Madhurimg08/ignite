function GlobalObject()
{
    try
    {
        this.objXMLDataModel = null;
        this.objXMLDataModelErrors = null;
        this.objXMLDataElementValuesFromToDB = null;
        this.objXMLManifest = null;
        this.objXMLTrackingModel = null;
        this.getAllXMLObjects = getAllXMLObjects;
        this.objXMLMyResources=null;
        this.strRelativePath = "";
        this.strImsManifestPath=""
        this.mode="";
        this.isRandomize=false;
        this.isForwardOnly=false;
        this.scoId="";
        this.isSuspendedData="notPresent";
    }catch(ex){alert("Exception in GlobalObject");}
}

function getAllXMLObjects()
{
    try
    {					
        strForwardOnly="false";
		this.objXMLDataModel = XmlHttp.create();
		this.objXMLDataModel.open("GET", requestPath + "/Scripts/Scorm1.3/RTE/SCORM_RTE_1p3.xml", false);
		this.objXMLDataModel.send(null);
		this.objXMLDataModel = this.objXMLDataModel.responseXML
		
		this.objXMLDataModelErrors = XmlHttp.create();
		this.objXMLDataModelErrors.open("GET", requestPath +"/Scripts/Scorm1.3/RTE/SCORM_RTE_1p3Errors.xml", false);
		this.objXMLDataModelErrors.send(null);
		this.objXMLDataModelErrors = this.objXMLDataModelErrors.responseXML;
		
        var Value='<TrackingModel>' + '<Activity ID="0"><GlobalStateInformation CurrentActivity="0" SuspendedActivity="0" /></Activity>' + '</TrackingModel>'
        this.objXMLTrackingModel = XmlDocument.create();
        this.objXMLTrackingModel.loadXML(Value);
    }catch(ex){return false;}		
}

function getXmldocumentFor_getDataModel() {    
    try
    {
        var myJson = {userId: CoursePreferences.UserId, contentStructureAssetId: currentNodeId};
        var message = JSON.stringify(myJson, function(key, value) { return value; });
        var response = $.ajax({
        type: "POST",
        data: message,
        async: false,
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        url: requestPath+"/AjaxMethods.aspx/GetBrowsedStatus",
        success: SucceededCallback,
        error: OnFailed 
        });
    }catch(ex){return false;}
}

function SucceededCallback(result) {
    this.objXMLDataElementValuesFromToDB = XmlDocument.create();
    this.objXMLDataElementValuesFromToDB.loadXML(result.d);
    top.GlobalObject.objXMLDataElementValuesFromToDB = this.objXMLDataElementValuesFromToDB;
}

function OnFailed(error){alert(error.get_message());}