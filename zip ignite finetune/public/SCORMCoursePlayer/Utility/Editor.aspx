<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="Editor.aspx.cs" Inherits="CoursePlayer.Utility.Editor" ValidateRequest="false" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Notepad</title>
    <link rel="stylesheet" type="text/css" href="../Styles/style_sub.css" />
    <script language="javascript" type="text/javascript">


        function Validate() {
            var TextBox = document.getElementById("<%=  txtNodeWorkArea.ClientID %>");
            var Message = document.getElementById("<%=  lblMessage.ClientID %>");
            var MessDiv = document.getElementById("<%=  divMsg.ClientID %>");

            if (TextBox.value.trim() == "") {
                Message.innerHTML = "Please enter text to save!";
                MessDiv.setAttribute("class", "CssErrorMessage");
                MessDiv.style.display = "";
                TextBox.focus();
                return false;
            }
            else if (TextBox.value.length > 5000) {
                Message.innerHTML = "entered text cannot exceed 5000 characters!";
                MessDiv.setAttribute("class", "CssErrorMessage");
                MessDiv.style.display = "";
                TextBox.focus();
                return false;
            }
            else
                return true;
        }

        function CloseMessage() {
            var TextBox = document.getElementById("<%=  txtNodeWorkArea.ClientID %>");
            var Message = document.getElementById("<%=  lblMessage.ClientID %>");
            var MessDiv = document.getElementById("<%=  divMsg.ClientID %>");

            Message.innerHTML = "";
            MessDiv.style.display = "none";
        }
    </script>
</head>
<body style="background-color: white;">
    <form id="form1" runat="server">
    <asp:ScriptManager runat="server" ID="SM1">
    </asp:ScriptManager>
    <div style="width: 510px;" align="left">
        <div id="divMsg" runat="server" style="display: none; vertical-align: top;">
            <table cellpadding="0" cellspacing="0" width="100%">
                <tr>
                    <td align="left">
                        <asp:Label runat="server" ID="lblMessage" />
                    </td>
                    <td align="right">
                        <div class="FS_messageBox" style="border:0px;">
                            <a onclick="javascript:return CloseMessage();" href="#" id="MessageClose">X</a>
                        </div>
                    </td>
                </tr>
            </table>
        </div>
        <table>
            <tr align="left" valign="top">
                <td>
                    Course
                </td>
                <td>
                    :
                </td>
                <td>
                    <asp:Label runat="server" ID="lblCourseName" Text="CourseNameHere"></asp:Label>
                </td>
            </tr>
            <tr>
                <td>
                    Topic
                </td>
                <td>
                    :
                </td>
                <td>
                    <asp:Label runat="server" ID="lblTopicName" Text="TopicsNameHere"></asp:Label>
                </td>
            </tr>
        </table>
        <div align="center">
            <asp:TextBox runat="server" MaxLength="5000" TextMode="MultiLine" ID="txtNodeWorkArea"
                Height="400" BorderStyle="Solid" Columns="2" BorderWidth="1px" BorderColor="Gray"
                Width="500"></asp:TextBox>
            <asp:HiddenField runat="server" ID="hdnID" />
        </div>
        <div align="center">
            <asp:RequiredFieldValidator runat="server" ID="rfvtxtNodeWorkArea" ControlToValidate="txtNodeWorkArea"
                ErrorMessage="Please enter Text to save" Display="None" SetFocusOnError="true"
                ValidationGroup="NodeTextArea"></asp:RequiredFieldValidator>
            <asp:RegularExpressionValidator ID="revtxtNodeWorkArea" ControlToValidate="txtNodeWorkArea"
                ErrorMessage="Special instruction can't exceed 5000 characters" ValidationExpression="^[\s\S]{0,5000}$"
                runat="server" SetFocusOnError="true" Display="None" ValidationGroup="NodeTextArea" />
        </div>
        <div align="center">
            <asp:Button runat="server" Text="Save" ID="btnSaveText" ValidationGroup="NodeTextArea"
                OnClick="btnSaveText_Click" CssClass="button" OnClientClick="javascript:return Validate();" />
        </div>
    </div>
    </form>
</body>
</html>
