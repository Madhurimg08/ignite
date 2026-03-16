<%@ Page Language="C#" AutoEventWireup="true" Codebehind="QuestionDetailsReport.aspx.cs"
    Inherits="CoursePlayer.Report.QuestionDetailsReport" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Course Player</title>
    <link rel="stylesheet" type="text/css" href="../Styles/HomeStyle.css" />
</head>
<body>
    <form id="form1" runat="server">
        <div class="contentarea">
            <input type="hidden" id="hdntxt2p0" runat="server" />
            <table border="0" cellspacing="0" cellpadding="0" class="border" width="100%">
                <tr class="tableheaderBg">
                    <td>
                        <div class="bredthCrumb">
                            <ul>
                                <li><a href="#" class="current">Question Detailed Report </a></li>
                            </ul>
                        </div>
                    </td>
                    <td>
                        <div class="tableright">
                            <ul>
                                <%--<li><a onclick="showExportReport('../Reports/Export.aspx')" title='Export' href="#">
                                    <img alt="" title='Export' src="../Images/icon/icn_view.gif" />
                                    &nbsp;Export </a></li>--%>
                                <li><a onclick="window.print();" href="#" title='Print'>
                                    <%--<img id="print" alt="" />--%>&nbsp;Print</a></li>
                            </ul>
                        </div>
                    </td>
                </tr>
                <tr>
                    <td colspan="2" style="padding: 5px 5px 5px 5px;">
                        <table border="0" cellpadding="4" cellspacing="0" width="100%">
                            <tr>
                                <td>
                                    <label id="lblReportgeneratedon" runat="server">
                                    </label>
                                </td>
                            </tr>
                        </table>
                        <br />
                        <table class="activity" cellpadding="4" cellspacing="0" width="100%">
                            <tr>
                                <th colspan="2">
                                    <label id="lblStuLabel" runat="server">
                                    </label>
                                </th>
                            </tr>
                            <tr>
                                <td colspan="2">
                                    Participant name :
                                    <label id="lblStudentName" runat="server">
                                    </label>
                                </td>
                            </tr>
                            <tr class="activityAlt">
                                <td>
                                    Test title :
                                    <label id="lblTestName" runat="server">
                                    </label>
                                </td>
                                <td>
                                    Date taken :
                                    <label id="lblDateTimetaken" runat="server">
                                    </label>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    Maximum score available :
                                    <label id="lblMaxScoreAvailabel" runat="server">
                                    </label>
                                </td>
                                <td>
                                    Score obtained :
                                    <label id="lblScoreObtained" runat="server">
                                    </label>
                                </td>
                            </tr>
                        </table>
                        <br />
                        <hr />
                        <br />
                        <table class="activity" cellspacing="0" cellpadding="4" width="100%">
                            <tr>
                                <th>
                                    <label id="lblQuestionLabelHeader" runat="server">
                                    </label>
                                </th>
                            </tr>
                            <tr>
                                <td>
                                    <label id="lblQuestionLabel" runat="server">
                                    </label>
                                </td>
                            </tr>
                        </table>
                        <br />
                        <table class="activity" width="100%" cellpadding="4" cellspacing="0">
                            <tr>
                                <th>
                                    <label id="lblQuestionTextHeader" runat="server">
                                    </label>
                                </th>
                            </tr>
                            <tr>
                                <td>
                                    <asp:Label ID="lblQuestionText" runat="server"></asp:Label>
                                </td>
                            </tr>
                        </table>
                        <asp:Panel ID="pnlAnswer" runat="server">
                            <br />
                            <table class="activity" cellspacing="0" cellpadding="4" width="100%">
                                <tr>
                                    <th colspan="3">
                                        <label id="lblChoice" runat="server">
                                        </label>
                                    </th>
                                </tr>
                                <asp:Panel ID="pnlAnswerTable" runat="server">
                                    <% if (m_bShowChoiceRow)
                                       {%>
                                    <tr class="activityAlt">
                                        <%if (isOptionPresent == true)
                                          {%>
                                        <td>
                                            <strong>Choice </strong>
                                        </td>
                                        <%} %>
                                        <td>
                                            <strong>Option </strong>
                                        </td>
                                        <%if (hdntxt2p0.Value == "2p0")
                                          {%>
                                        <%} %>
                                        <%else
                                            {%>
                                        <td style="width: 20%">
                                            <strong>Score </strong>
                                        </td>
                                        <%} %>
                                    </tr>
                                    <%} %>
                                    <asp:Repeater ID="AnswersRepeater" runat="Server">
                                        <ItemTemplate>
                                            <tr>
                                                <%if (isOptionPresent == true)
                                                  {%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "option")%>
                                                </td>
                                                <%} %>
                                                <%if (hdntxt2p0.Value == "2p0")
                                                  {%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "choice")%>
                                                </td>
                                                <%} %>
                                                <%else
                                                    {%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "choice")%>
                                                </td>
                                                <%} %>
                                                <%if (hdntxt2p0.Value == "2p0")
                                                  {%>
                                                <%} %>
                                                <%else
                                                    {%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "score")%>
                                                </td>
                                                <%} %>
                                            </tr>
                                        </ItemTemplate>
                                    </asp:Repeater>
                                </asp:Panel>
                            </table>
                        </asp:Panel>
                        <br />
                        <asp:Panel ID="pnlUserAnswer" runat="server">
                            <table class="activity" cellspacing="0" cellpadding="4" width="100%">
                                <tr>
                                    <th colspan="3">
                                        <label id="lblAnswer" runat="server">
                                        </label>
                                    </th>
                                </tr>
                                <asp:Panel ID="pnlUserAnswerTable" runat="server">
                                    <% if (m_bShowChoiceRow)
                                       { %>
                                    <tr class="activityAlt">
                                        <%if (isOptionPresent == true)
                                          {%>
                                        <td>
                                            <strong>Choice </strong>
                                        </td>
                                        <%}%>
                                        <td>
                                            <strong>Option </strong>
                                        </td>
                                        <%if (hdntxt2p0.Value == "2p0")
                                          {%>
                                        <%} %>
                                        <%else
                                            {%>
                                        <td style="width: 20%">
                                            <strong>Score </strong>
                                        </td>
                                        <%} %>
                                    </tr>
                                    <%}%>
                                    <asp:Repeater ID="UserAnswerRepeater" runat="Server">
                                        <ItemTemplate>
                                            <tr>
                                                <%if (isOptionPresent == true)
                                                  {%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "option")%>
                                                </td>
                                                <%}%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "choice")%>
                                                </td>
                                                <%if (hdntxt2p0.Value == "2p0")
                                                  {%>
                                                <%} %>
                                                <%else
                                                    {%>
                                                <td>
                                                    <%# DataBinder.Eval(Container.DataItem, "score")%>
                                                </td>
                                                <%} %>
                                            </tr>
                                        </ItemTemplate>
                                    </asp:Repeater>
                                </asp:Panel>
                                <asp:Panel ID="pnlUserAnswerBlock" runat="server" Visible="False">
                                    <tr>
                                        <td colspan="3">
                                            <div>
                                                <asp:Label ID="lblUserAnswerBlock" runat="server"></asp:Label>
                                            </div>
                                        </td>
                                    </tr>
                                </asp:Panel>
                            </table>
                        </asp:Panel>
                        <br />
                    </td>
                </tr>
                <tr>
                    <td align="center" class="contentpad" colspan="2">
                        <input type="button" id="btnClose" value="Close" onclick="window.close()" />
                    </td>
                </tr>
            </table>
        </div>
    </form>
</body>
</html>
