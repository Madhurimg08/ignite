<%@ Page Language="C#" AutoEventWireup="true" Codebehind="DisplayTools.aspx.cs" Inherits="CoursePlayer.DisplayTools" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title>SARAS - Course Player</title>
    <link rel="stylesheet" type="text/css" href="Styles/HomeStyle.css" />
</head>
<body id="PopupBody">
    <form id="form1" runat="server">
        <asp:ScriptManager ID="ScriptManager1" runat="server">
        </asp:ScriptManager>
        <input type="hidden" runat="server" id="hdnTimeZome" />

        <script language="javascript" type="text/javascript">
             var d1 = new Date()
             document.getElementById('<%= hdnTimeZome.ClientID %>').value = d1.getTimezoneOffset()/60
        </script>

        <div style="padding: 5px">
            <table id="tblContent" width="100%" border="0" cellpadding="0" cellspacing="0" style="z-index: 100;
                left: 0px; position: absolute; top: 0px; overflow: auto;">
                <tr>
                    <td>
                        <div id="MessageHolder" class="FS_messageClosed CssLeftAlign" runat="server">
                            <a id="MessageClose" href="javascript:messageClose();" runat="server">X</a>
                            <div id="lblMessage" runat="server" class="FS_messageBoxInner">
                            </div>
                        </div>
                    </td>
                </tr>
                <tr>
                    <td>
                        <asp:UpdatePanel ID="updMain" runat="server" ChildrenAsTriggers="true">
                            <ContentTemplate>
                                <div style="padding:15px;">
                                    <div style="padding-bottom: 5px">
                                    </div>
                                    <asp:GridView ID="repTagTools" runat="server" AutoGenerateColumns="False" CellPadding="0"
                                        GridLines="none" CssClass="activity widthtab" AllowPaging="false" Width="100%"
                                        OnRowCommand="repTagTools_OnRowCommand">
                                        <HeaderStyle CssClass="activty" />
                                        <AlternatingRowStyle CssClass="activityAlt" />
                                        <Columns>
                                            <asp:TemplateField>
                                                <HeaderStyle Width="5%" />
                                                <ItemStyle Width="5%" />
                                                <HeaderTemplate>
                                                    Type
                                                </HeaderTemplate>
                                                <ItemTemplate>
                                                    <img alt="" runat="server" id="imgUnresolved" src='<%#DataBinder.Eval(Container.DataItem,"Image")%>'
                                                        title='<%#DataBinder.Eval(Container.DataItem,"ImgToolTip")%>' />
                                                </ItemTemplate>
                                            </asp:TemplateField>
                                            <asp:TemplateField>
                                                <HeaderStyle Width="85%" />
                                                <ItemStyle Width="85%" />
                                                <HeaderTemplate>
                                                    <asp:Label ID="lblHeader" runat="server"></asp:Label>
                                                </HeaderTemplate>
                                                <ItemTemplate>
                                                    <div>
                                                        <asp:LinkButton ID="lnkTitle" runat="server" ToolTip='<%#DataBinder.Eval(Container.DataItem,"AssetName")%>'
                                                            Text='<%#DataBinder.Eval(Container.DataItem,"AssetName")%>' CommandArgument='<%# DataBinder.Eval(Container.DataItem,"AssetTypeName") + "~" + DataBinder.Eval(Container.DataItem,"ID") + "~" + DataBinder.Eval(Container.DataItem,"LearningSpaceID") + "~" + DataBinder.Eval(Container.DataItem,"CreatedBy") %>'
                                                            CommandName='<%#DataBinder.Eval(Container.DataItem,"AssetName")%>'></asp:LinkButton>
                                                    </div>
                                                    <div>
                                                        <asp:Label ID="lblDescription" ToolTip='<%#DataBinder.Eval(Container.DataItem,"DescriptionComplete")%>'
                                                            runat="server" Text='<%#DataBinder.Eval(Container.DataItem,"Description")%>' />
                                                    </div>
                                                    <div>
                                                        <asp:Label ID="lblLastDate" runat="server" ToolTip="Last updated date" Text="Last updated date:"></asp:Label>
                                                        <strong>
                                                            <asp:Label ID="lblLastDateValue" runat="server" Text='<%#DataBinder.Eval(Container.DataItem,"ModifiedDate")%>'
                                                                ToolTip='<%#DataBinder.Eval(Container.DataItem,"ModifiedDate")%>'></asp:Label>
                                                        </strong>&nbsp;&nbsp;&nbsp;
                                                        <asp:Label ID="lblAuthor" runat="server" ToolTip="Author" Text="Author: "></asp:Label>
                                                        <strong>
                                                            <asp:Label ID="lblAuthorValue" runat="server" ToolTip='<%#DataBinder.Eval(Container.DataItem,"FirstName")%>'
                                                                Text='<%#DataBinder.Eval(Container.DataItem,"FirstName")%>'></asp:Label>
                                                        </strong>
                                                    </div>
                                                </ItemTemplate>
                                            </asp:TemplateField>
                                            <asp:TemplateField>
                                                <HeaderStyle Width="10%" />
                                                <ItemStyle Width="10%" />
                                                <HeaderTemplate>
                                                    <asp:Label ID="lblistoolmanditory" ToolTip="Mandatory" runat="server" Text='Mandatory' />
                                                </HeaderTemplate>
                                                <ItemTemplate>
                                                    <asp:Label ID="lblmanditory" runat="server" ToolTip='<%#DataBinder.Eval(Container.DataItem,"IsToolManditory")%>'
                                                        Text='<%#DataBinder.Eval(Container.DataItem,"IsToolManditory")%>'></asp:Label>
                                                </ItemTemplate>
                                            </asp:TemplateField>
                                        </Columns>
                                    </asp:GridView>
                                </div>
                            </ContentTemplate>
                        </asp:UpdatePanel>
                    </td>
                </tr>
            </table>
    </form>

    <script language="javascript" type="text/javascript">
        function messageClose()
        {
            document.getElementById('<%=MessageHolder.ClientID %>').className="FS_messageClosed";
            document.getElementById('<%=lblMessage.ClientID %>').innerHTML="";
        }
    </script>

</body>
</html>
