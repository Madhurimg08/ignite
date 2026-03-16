<%@ Page Language="C#" AutoEventWireup="true" Codebehind="SendMail.aspx.cs" Inherits="CoursePlayer.Mail.SendMail" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Course Player</title>
</head>
<body>
    <form id="form1" runat="server">
        <table cellspacing="0" cellpadding="5" width="100%" border="0">
            <tr>
                <td style="width: 15%" nowrap="nowrap">
                    <strong>To</strong>
                </td>
                <td>
                    <input type="text" id="to" runat="server" style="width: 300px;" />&nbsp;<span style="color:Red;">*</span>
                </td>
            </tr>
            <tr>
                <td style="width: 15%" nowrap="nowrap">
                    <strong>CC</strong>
                </td>
                <td>
                    <input type="text" id="cc" runat="server" style="width: 300px;" />
                </td>
            </tr>
            <tr>
                <td style="width: 15%" nowrap="nowrap">
                    <strong>Subject</strong>
                </td>
                <td>
                    <asp:TextBox ID="subject" runat="server" Width="300px"></asp:TextBox>
                </td>
            </tr>
            <tr>
                <td style="width: 15%" nowrap="nowrap">
                    <strong>Message</strong>
                </td>
                <td style="vertical-align:top;">
                    <asp:TextBox ID="txtbody" runat="server" TextMode="MultiLine" Rows="6" Width="300px"></asp:TextBox>&nbsp;<span style="color:Red;">*</span>
                </td>
            </tr>
        </table>
        <div style="text-align: center; padding: 5px;">
            <input type="button" value="Send" onclick="javascript:return ValidateMails(<%= Request.QueryString["userid"]%>,'<%= Request.QueryString["mailType"]%>')" />
            <%--<input name="btnCancel" type="button" value="Cancel" onclick="javascript:ClosePopUpWindow();" />--%>
        </div>
    </form>

    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js"
        language="javascript"></script>

    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/JSon.js"
        language="javascript"></script>

    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/SendMail.js"
        language="javascript"></script>

</body>
</html>
