<%@ Page Language="C#" AutoEventWireup="true" Codebehind="Login.aspx.cs" Inherits="CoursePlayer.Login" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title><%=objbase.Internationalization("COURSEPLAYER") %></title>
    <script language="javascript">
        onload = function () {
            //        Student ID=>>1862
            
            url = "/corporateScormCoursePlayer/DefaultScormPlayer.aspx?rids=2,156548,en&IsAssignment=1&Version=SCORM 1.2&CourseName=XVFS_VACCheck&Importpage=1";
            //     url = "/corporateScormCoursePlayer/Default.aspx?rids=1862,156548,en";
            window.open(url, '', 'width=' + window.screen.width + ',height=' + window.screen.height + ',top=0,left=0,fullscreen=yes,toolbars=no,resizable=yes,scrollbars=yes,minimize=no,maximize=yes,border=thin,status=no,menubars=no');
            
          
        }
    
    
    </script>
</head>
<body>
    <form id="form1" runat="server">
        
    </form>

</body>

</html>
