<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="ViewSharedResource.aspx.cs"
    Inherits="CoursePlayer.ViewSharedResource" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>View Shared Resource</title>
    <link href="../styles/Blue/stylesheet.css" rel="stylesheet" type="text/css" id="lnkCss"
        runat="server" />
       
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js"
        language="javascript"></script>
        <script type="text/javascript" src="Scripts/jquery.rightClick.js"></script>
    <script type="text/javascript">
        var scheme = window.location.href.indexOf("https") == -1 ? "http://" : "https://";
        var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];
        var ResId = '<%=ResId %>', repositoryPath = '<%=ResourcePath %>'
        var CourseName = '<%=CourseName %>';
        var IsShare = '<%=hdnShare.ClientID %>';var theme = '<%=Theme %>';
        $(document).ready(function () {
            try {
                var height = $(window).height() - 100 + "px";
                $('#testContent').height(height);
               if (theme == "1")
                    $("#logo").addClass("back_color");
                
            } catch (e) {
            }
        });

        function Close() {
            window.close();
        }
        function Home() {
            location.href = '<%=HomeURL%>';
           
        }
        var cultureKey = 'en-us';

        function getCultureKey() {
            return cultureKey;
        }
        function load() {
            if (navigator.userAgent.indexOf("Safari") >= 0) {
                Document_type = $("#testContent")[0].contentDocument;
                disableRightClick()
            }
            else if (navigator.userAgent.indexOf("Firefox") >= 0) {
                Document_type = $("#testContent")[0].contentDocument;
                disableRightClick()
            }
            else { Document_type = window.frames['testContent'].document; disableRightClick() }
        }

        function disableRightClick() { $(Document_type).rightMouseDown(function (e) { if (e.srcElement.tagName == "IMG") { alert(clickmessage); return false } alert(clickmessage1) }); $(Document_type).rightClick(function (e) { if (e.srcElement.tagName == "IMG") { return false } }); $(Document_type).rightMouseUp(function (e) { if (e.srcElement.tagName == "IMG") { alert("Capture right mouseup"); return false } alert(clickmessage1) }); $(Document_type).noContext() }
    </script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/JSon.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSDummyAPI.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/SharedResourceView.js"
        language="javascript"></script>
</head>
<body>
    <div id="logo" class="main_header">
        <div class="imgLogo">
            <img src="<%=Request.ApplicationPath %>/Images/blue/k12-logo_Thumbnail1.png" alt="Logo"/></div>
        <div class="act_close" onclick="javascript:return Home();" title='<%=CheckoutEducate%>'><span style="color:#fff;"><%=CheckoutEducate%></span>
            <img src="<%=Request.ApplicationPath %>/Images/blue/Home.png" alt="Home"></div>
            
    </div>
    <div style="width: 100%; float: left;">
        <form id="form1" runat="server">
        <div id="lblChapter" class="lblTopic">
        </div>
        <div>
            <iframe id="testContent" name="testContent" title="testContent" width="100%" frameborder="0" onload='load()'></iframe>
        </div>
        <input type="hidden" runat="server" value="false" id="hdnShare" />
        </form>
    </div>
</body>
</html>
