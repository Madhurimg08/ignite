<%@ Page Language="C#" AutoEventWireup="true" Codebehind="StudentLinks.aspx.cs" Inherits="Presentation.Admin.Course.StudentLinks" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server" id="Head1">
    <link rel="stylesheet" type="text/css" media="screen" href="GridStyle/css/ui-lightness/jquery-ui-1.7.2.custom.css" />
    <link rel="stylesheet" type="text/css" media="screen" href="GridStyle/css/ui.jqgrid.css" />
    <link rel="stylesheet" type="text/css" href="Styles/Advanced.css" />
</head>
<body id="PopupBody">
    <form id="BrowsePlan" runat="server" method="post">
        <div id="MessageHolder" class="FS_messageClosed">
                <a id="MessageClose" href="javascript:messageCloseRef();">X</a>
                <div id="lblmessage" class="FS_messageBoxInner">
                </div>
            </div>
        <table id="tblGrid" class="scroll" cellpadding="0" cellspacing="0">
        </table>
        <div class="window" id="divLinks" style="overflow-x: hidden; overflow-y: scroll;
            height: 300px;">
        </div>
        <%--<div id="pager2" class="scroll" style="text-align:center;"></div>--%>
    </form>
</body>

<script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js"
    language="javascript"></script>

<script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/JSon.js"
    language="javascript"></script>

<script src="<%=Request.ApplicationPath %>/GridStyle/js/jquery.jqGrid.min.js" type="text/javascript"></script>

<script src="<%=Request.ApplicationPath %>/GridStyle/js/i18n/grid.locale-en.js" type="text/javascript"></script>

<script src="<%=Request.ApplicationPath %>/GridStyle/js/grid.base.js" type="text/javascript"></script>

<script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/ModalPopup.js"
            language="javascript"></script>

<script language="javascript" type="text/javascript">     

function OpenDescriptionPopUp(objThis)
{
    Popup(600, 350,$('#divLinks'),"Title", false);    
    document.getElementById("divLinks").innerHTML=objThis.innerHTML;
}

var scheme = window.location.href.indexOf("https") == -1 ? "http://" : "https://";
var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];
  try { 
        //debugger         
            var myJson={LinkType: '<%=Request.QueryString["Type"]%>', ContentStructureAssetId: '<%=Request.QueryString["csid"]%>'};
            var message=JSON.stringify(myJson, function(key, value) { return value; });
            var response=$.ajax({
            type: "POST",
            data: message,
            async: false,
            contentType: "application/json; charset=utf-8",
            dataType: "json",
            url: requestPath+"/StudentLinks.aspx/GetLinks",
            success: GetLinksSuccess,
            error: GetLinksFailure
        });	                
        }                       
        catch(ex)
        {
            alert(ex);
        }
        function GetLinksSuccess(objResponse)
        {
            objResponse = (objResponse != null) ? objResponse.d:objResponse;
            if(objResponse[1]=="false")
            {
                document.getElementById("lblmessage").className = "CssInfoMessage";
                document.getElementById("lblmessage").innerHTML = "No records found";
                document.getElementById("lblmessage").style.display = "block";
                document.getElementById("MessageHolder").className = "FS_messageBox";
            }                
            else
            {       
                jQuery("#tblGrid").jqGrid(
                {   
                   datatype : "local", 
                   colNames:['Name','Description','Link'],
                   colModel:[
                   {name:'name',index:'name', width:200},
                   {name:'description',index:'description', width:200}, 
                   {name:'link',index:'link asc', width:270}, 
                   ],
                    rowNum:10,
                    rowList:[10,20,30],
                    imgpath: "GridStyle/css/ui-lightness/images/",        
                    sortname: 'id',        
                    sortorder: "desc",
                    caption:'Topic References' })
                mydata = eval("("+objResponse[0]+")")
                for(var i=0;i<=mydata.length;i++)
                    jQuery("#tblGrid").addRowData(i+1,mydata[i]); 
            }
        }
        function GetLinksFailure(objResponse)
        {
            alert(objResponse.responseText);
        }       
        
        function messageCloseRef() { document.getElementById("MessageHolder").className="FS_messageClosed"; document.getElementById("lblmessage").innerHTML=""; };
</script>

</html>
