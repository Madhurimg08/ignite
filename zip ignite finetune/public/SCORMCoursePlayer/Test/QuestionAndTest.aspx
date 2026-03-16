<%@ Page Language="C#" AutoEventWireup="true" Codebehind="QuestionAndTest.aspx.cs"
    Inherits="CoursePlayer.Test.QuestionAndTest" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>SARAS - Course Player</title>
</head>
<body>
    <form id="form1" runat="server">
        <div>
        </div>
        <input type="hidden" id="hdnCSId" runat="server" />
    </form>

    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js" language="javascript"></script>

    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/JSon.js" language="javascript"></script>

    <script type="text/javascript" language="javascript">
        var scheme = window.location.href.indexOf("https") == -1 ? "http://" : "https://";
        var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];
    window.onload = function() {
        try {            
            var d1 = new Date()
            var gmtHours = d1.getTimezoneOffset() / 60;
            var myJson = { strContentStructureId: document.getElementById('<%= hdnCSId.ClientID %>').value, strTimeZone: gmtHours };
            var objScheduleRequest = JSON.stringify(myJson, function(key, value) { return value; });
            var response = $.ajax({
                type: "POST", data: objScheduleRequest, async: false, contentType: "application/json; charset=utf-8", dataType: "json",
                url: requestPath + "/Test/QuestionAndTest.aspx/ComposeTest", success: ComposeTestSuccess, error: ComposeTestFailure
            });
        } catch (e) { }
    };

    function ComposeTestSuccess(objResponseUrl) {        
        objResponseUrl = (objResponseUrl != null) ? objResponseUrl.d:objResponseUrl;
        x = screen.width; y = screen.height;  wth = x-20; ht = y-20; lft = 0; tp=0;	
        window.open(objResponseUrl,'','width='+wth +',height='+ht +',top=0,left=0,fullscreen=yes,toolbars=no,resizable=yes,scrollbars=yes,minimize=no,maximize=yes,border=thin,status=no,menubars=no',"_self");
    };

    function ComposeTestFailure(data){alert(data.responseText);};
    
    </script>

</body>
</html>
