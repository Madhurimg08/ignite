<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="DefaultScormPlayer.aspx.cs"
    Inherits="CoursePlayer.DefaultScormPlayer" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>
        <%=Internationalization("COURSEPLAYER") %></title>
    <script language="javascript">
        function LaunchCoursePlayer(userId, CourseId) {
            var version = '<%=Session["Version"]%>';
            //from k12 var url = "../ScormCoursePlayer/DefaultScormPlayer.aspx?rids2=" + rids2 + "&IsAssignment=1&Version=SCORM 1.2&CourseName=XVFS_VACCheck&Importpage=1";
            //old url url = "/corporateScormCoursePlayer/DefaultScormPlayer.aspx?rids=2,156548,en&IsAssignment=1&Version=SCORM 1.2&CourseName=XVFS_VACCheck&Importpage=1";
            url = "/" + '<%=GetWebConfigKeyValue("CoursePlayer")%>' + "/DefaultScormPlayer.aspx?rids=" + userId + "," + CourseId + ",en&IsAssignment=0&Version=" + version + "&CourseName=" + coursename + "&Importpage=1";
            window.open(url, '', 'width=' + window.screen.width + ',height=' + window.screen.height + ',top=0,left=0,fullscreen=yes,toolbars=no,resizable=yes,scrollbars=no,minimize=no,maximize=yes,border=thin,status=no,menubars=no');
            window.close();
        }
        
    </script>
</head>
<body>
    <form id="form1" runat="server">
    <div id="divMessage" runat="server" visible="false" style="padding: 100px;">
        <center>
            <div style="border: solid 5px #d9d9d9; padding: 10px; width: 500px; background-color: #FFFFFF;">
                <div style="display: inline; font-weight: bold; font-size: medium; width: 500px;
                    color: #73964A; height: 37px; text-align: center;">
                    <span id="spnErrorMessage" runat="server" style="color: Red;"></span>
                </div>
                <br />
                <br />
                <br />
                <a href="#" onclick="window.close();">
                    <%=Internationalization("CLOSE") %></a>
            </div>
        </center>
    </div>
    </form>
</body>
</html>
