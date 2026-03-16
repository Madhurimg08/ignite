<%@ Page Language="C#" AutoEventWireup="true" Codebehind="VideoStream.aspx.cs" Inherits="CoursePlayer.VideoStream" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Video Streaming</title>
</head>
<body>
    <form id="form1" runat="server">
        <div style="padding-left: 250px; padding-top: 100px;">
            <input type="hidden" id="filePath" runat="server" />
            <input type="hidden" id="fileID" runat="server" />
            <div id="container">
                <a href="http://www.macromedia.com/go/getflashplayer">Get the Flash Player</a> to
                see this player.</div>

            <script type="text/javascript" language="javascript" src="<%= Request.ApplicationPath %>/VideoPlayer/swfobject.js"></script>

            <script type="text/javascript">
                    var s1 = new SWFObject("<%= Request.ApplicationPath %>/VideoPlayer/mediaplayer.swf","mediaplayer","480","292","7");
	                s1.addParam("allowfullscreen","true");
	                s1.addVariable("width","480");
	                s1.addVariable("height","292");
	                s1.addVariable("file", document.getElementById("<%= filePath.ClientID %>").value );
	                s1.addVariable("id", document.getElementById("<%= fileID.ClientID %>").value );
	                s1.addVariable("image","video.jpg");
	                s1.addVariable("allowscriptaccess", "always");
	                s1.addVariable("Wmode", "Transparent");	                
	                s1.write("container");
            </script>

        </div>
    </form>
</body>
</html>
