<%@ Page Language="C#" AutoEventWireup="true" Codebehind="ParticipantReport.aspx.cs"
    Inherits="CoursePlayer.Report.ParticipantReport" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head runat="server">
    <title>Course Player</title>
    <link rel="stylesheet" type="text/css" href="../Styles/HomeStyle.css" />
</head>
<body onload="hideQuestions();" id="PopupBody">
    <form id="form1" runat="server">
        <div class="contentarea">
            <table border="0" width="100%" cellspacing="0" cellpadding="0" class="border">
                <tr class="tableheaderBg">
                    <td>
                        <div class="bredthCrumb">
                            <ul>
                                <li><a href="#" class="current">Participant Report </a></li>
                            </ul>
                        </div>
                    </td>
                    <td align="right">
                        <div class="tableright">
                            <ul>
                                <%--<li><a id="ancExport" onclick="showExportReport('<%=Request.ApplicationPath%>/Reports/Export.aspx')"
                                    title='Export' href="#">
                                    <img alt="" src="../Images/icon/icn_view.gif" />Export</a></li>--%>
                                <li><a id="ancPrint" onclick="window.print();" href="#" title='Print'>
                                    <img id="print" style="cursor: auto;" alt="" />&nbsp;Print</a></li>
                            </ul>
                        </div>
                    </td>
                </tr>
                <tr>
                    <td colspan="2" class="contentpad">
                        <asp:Repeater ID="PartRepeater" runat="server">
                            <ItemTemplate>
                                <table cellpadding="0" align="center" cellspacing="0" border="0" width="98%">
                                    <tr>
                                        <td>
                                            <asp:Repeater ID="AsnmntRepeater" runat="server" DataSource='<%# GetAssessment(DataBinder.Eval(Container.DataItem, "ParticipantId").ToString()) %>'>
                                                <ItemTemplate>
                                                    <table class="activity" border="0" width="100%" cellspacing="0" cellpadding="0">
                                                        <tr>
                                                            <th align="left" colspan="7">
                                                                <strong>Participant Name &nbsp;:</strong> &nbsp;<%# DataBinder.Eval(Container.DataItem, "ParticipantName")%>
                                                            </th>
                                                        </tr>
                                                        <tr class="activityAlt">
                                                            <td align="center">
                                                                Test Name
                                                            </td>
                                                            <td align="center">
                                                                Date Taken
                                                            </td>
                                                            <td align="center">
                                                                Duration &nbsp;(hh:mm)
                                                            </td>
                                                            <td align="center">
                                                                Time Taken (hh:mm)
                                                            </td>
                                                            <td align="center">
                                                                Questions Attempted
                                                            </td>
                                                            <td align="center">
                                                                Score
                                                            </td>
                                                            <td align="center">
                                                                Percentage &nbsp;(%)
                                                            </td>
                                                        </tr>
                                                        <tr align="center">
                                                            <td align="center">
                                                                <a id='<%# DataBinder.Eval(Container.DataItem, "ScheduleDetailID").ToString() + DataBinder.Eval(Container.DataItem, "AssessmentID").ToString() + DataBinder.Eval(Container.DataItem, "GroupID").ToString() + DataBinder.Eval(Container.DataItem, "ParticipantID").ToString() %>'
                                                                    href="javascript:displayHideQuestions(this,0);" onclick="displayHideQuestions(this,0);">
                                                                    <%# DataBinder.Eval(Container.DataItem, "AssessmentName")%>
                                                                </a>
                                                            </td>
                                                            <td align="center">
                                                                <%#((DateTime)(DataBinder.Eval(Container.DataItem, "StartDate"))).ToString("dd MMM yyyy")%>
                                                            </td>
                                                            <td align="center">
                                                                <input type="hidden" id="hdnTestDuration" runat="server" value='<%#DataBinder.Eval(Container.DataItem, "TestDuration").ToString()%>' />
                                                                <%#GetTestDuration(DataBinder.Eval(Container.DataItem, "TestDuration").ToString())%>
                                                                <asp:Label runat="server" ID="lblDuration"></asp:Label>
                                                            </td>
                                                            <td align="center">
                                                                <%# DataBinder.Eval(Container.DataItem, "TimeTaken")%>
                                                            </td>
                                                            <td align="center">
                                                                <%# DataBinder.Eval(Container.DataItem, "QuestionsAttempted")%>
                                                            </td>
                                                            <td align="center">
                                                                <%# DataBinder.Eval(Container.DataItem, "Score").ToString().Replace(".00","") + "/" + DataBinder.Eval(Container.DataItem, "MaxScore").ToString().Replace(".00","")%>
                                                            </td>
                                                            <td align="center">
                                                                <%#GetPercentage(DataBinder.Eval(Container.DataItem, "Percentage").ToString())%>
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td colspan="8" valign="top">
                                                                <div id="divHdnVals">
                                                                    <input type="hidden" id='<%# "hdnDisplayQuestions" + DataBinder.Eval(Container.DataItem, "ScheduleDetailID").ToString() + DataBinder.Eval(Container.DataItem, "AssessmentID").ToString() + DataBinder.Eval(Container.DataItem, "GroupID").ToString() + DataBinder.Eval(Container.DataItem, "ParticipantID").ToString() %>'
                                                                        name='<%# "hdnDisplayQuestions" + DataBinder.Eval(Container.DataItem, "AssessmentID").ToString() + DataBinder.Eval(Container.DataItem, "GroupID").ToString() + DataBinder.Eval(Container.DataItem, "ParticipantID").ToString() %>'
                                                                        value="" />
                                                                </div>
                                                                <div id='<%# "dvDisplayQuestions" + DataBinder.Eval(Container.DataItem, "ScheduleDetailID").ToString() + DataBinder.Eval(Container.DataItem, "AssessmentID").ToString() + DataBinder.Eval(Container.DataItem, "GroupID").ToString() + DataBinder.Eval(Container.DataItem, "ParticipantID").ToString() %>'
                                                                    style="display: none; width: 100%">
                                                                    <table id="Table1" border="0" class="activity" width="100%" cellspacing="0" cellpadding="0">
                                                                        <tr>
                                                                            <th>
                                                                                QUESTIONS
                                                                            </th>
                                                                            <th>
                                                                                SCORE /MAXSCORE
                                                                            </th>
                                                                            <th>
                                                                                CORRECT /WRONG
                                                                            </th>
                                                                        </tr>
                                                                        <asp:Repeater ID="QuestionRepeater" runat="server" DataSource='<%# GetQuestionsForAssessment(DataBinder.Eval(Container.DataItem, "ScheduleDetailID").ToString()) %>'>
                                                                            <ItemTemplate>
                                                                                <tr>
                                                                                    <td>
                                                                                        <a href="#" title='View Question Detailed Report' onclick="javascript:CheckType('<%# DataBinder.Eval(Container.DataItem, "QuestionId")%>','<%#DataBinder.Eval(Container.DataItem, "QuestionLabel")%>','<%# DataBinder.Eval(Container.DataItem, "ScheduleUserID")%>','<%# DataBinder.Eval(Container.DataItem, "StudentName")%>','<%# DataBinder.Eval(Container.DataItem, "AssetSubTypeName")%>');">
                                                                                            <%# DataBinder.Eval(Container.DataItem, "QuestionLabel")%>
                                                                                        </a>
                                                                                    </td>
                                                                                    <td>
                                                                                        <%# DataBinder.Eval(Container.DataItem, "Score").ToString().Replace(".00","") + "/" + DataBinder.Eval(Container.DataItem, "maxScore").ToString().Replace(".00","") %>
                                                                                    </td>
                                                                                    <td>
                                                                                        <%#GetImage(DataBinder.Eval(Container.DataItem, "Score").ToString(), DataBinder.Eval(Container.DataItem, "maxScore").ToString(), Convert.ToBoolean(DataBinder.Eval(Container.DataItem, "attempted")))%>
                                                                                    </td>
                                                                                </tr>
                                                                            </ItemTemplate>
                                                                            <AlternatingItemTemplate>
                                                                                <tr class="activityAlt">
                                                                                    <td>
                                                                                        <a href="#" title='View Question Detailed Report' onclick="javascript:CheckType('<%# DataBinder.Eval(Container.DataItem, "QuestionId")%>','<%#DataBinder.Eval(Container.DataItem, "QuestionLabel")%>','<%# DataBinder.Eval(Container.DataItem, "ScheduleUserID")%>','<%# DataBinder.Eval(Container.DataItem, "StudentName")%>','<%# DataBinder.Eval(Container.DataItem, "AssetSubTypeName")%>');">
                                                                                            <%# DataBinder.Eval(Container.DataItem, "QuestionLabel")%>
                                                                                        </a>
                                                                                    </td>
                                                                                    <td>
                                                                                        <%# DataBinder.Eval(Container.DataItem, "Score").ToString().Replace(".00","") + "/" + DataBinder.Eval(Container.DataItem, "maxScore").ToString().Replace(".00","") %>
                                                                                    </td>
                                                                                    <td>
                                                                                        <%#GetImage(DataBinder.Eval(Container.DataItem, "Score").ToString(), DataBinder.Eval(Container.DataItem, "maxScore").ToString(), Convert.ToBoolean(DataBinder.Eval(Container.DataItem, "attempted")))%>
                                                                                    </td>
                                                                                </tr>
                                                                            </AlternatingItemTemplate>
                                                                        </asp:Repeater>
                                                                    </table>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </ItemTemplate>
                                            </asp:Repeater>
                                        </td>
                                    </tr>
                                </table>
                            </ItemTemplate>
                        </asp:Repeater>
                    </td>
                </tr>
                <tr>
                    <td colspan="2" align="center" class="contentpad">
                        <input type="button" id="btnClose" value="Close" onclick="window.close()" />
                    </td>
                </tr>
            </table>
        </div>
    </form>
</body>

<script language="javascript" type="text/javascript">
    //<!--[CDATA[
    
    // To hide the questions at the begining    
    function hideQuestions()
    {    
        var divs = document.getElementsByTagName("DIV");
        
        for(var i=0;i<divs.length;i++) 
	    {
	        if(divs[i].id.indexOf("dvDisplayQuestions")>-1)
	        {
	            var DIVStore=divs[i].id;
	            var hdnStore;
	            hdnStore=DIVStore.replace("dvDisplayQuestions","hdnDisplayQuestions");
	            document.getElementById(hdnStore).value=divs[i].innerHTML;
	            divs[i].innerHTML="";
	            divs[i].style.display = "none";
	        }
        }
    }
    
    // To display or hide the questions
    function displayHideQuestions(obj,Type)
    {            
		var dvID;
		if(Type == 0)     
		    dvID = "dvDisplayQuestions"+obj.id;
		else
		    dvID = "dvBlockQuestions"+obj.id;
		    
		var divs = document.getElementsByTagName("DIV");
		
		for(var i=0;i<divs.length;i++) 
		{
			if(divs[i].id.indexOf(dvID)>-1)
			{
				if(divs[i].style.display == "none")
				{
				    var hdnID;
				    if(Type == 0)
				    {				        
				        hdnID="hdnDisplayQuestions"+obj.id;
				        divs[i].innerHTML=document.getElementById(hdnID).value;
				    }				    
				    divs[i].style.display = "block";
				}
				else
				{
				    if(Type == 0)
				    {
				      divs[i].innerHTML="";
				    }
				    divs[i].style.display = "none";
				    
				}
			}
			obj.focus();
		}
	}
	
    // To open a window to display the question detailed report
    function openWindow(strQuestionId,strQuestName,ScheduleUserID,strStudentName)
	{
        var url = '<%=Request.ApplicationPath%>/Report/QuestionDetailsReport.aspx';
		url = url + "?QuestionId=" + strQuestionId;
		url = url + "&ScheduleUserID=" + ScheduleUserID + "&QuestionLabel=" + strQuestName +"&StudentName=" + strStudentName;
		var x = screen.width; 
		var y = screen.height; 
		var wth = x-15; 
		var ht = y-15; 
		var lft = 0; 
		var tp = 0; 
		var wind = window.open(url,"","Menubar=0,resizable=1,scrollbars=1,width="+wth+",height="+ht+",left="+lft+",top="+tp);
	}
			
	// To check for the file upload question
	function CheckType(strQuestionId,strQuestName,ScheduleUserID,strStudentName,QuestionType)
	{			    
	    if(QuestionType != 'File Upload')
	        openWindow(strQuestionId,strQuestName,ScheduleUserID,strStudentName);
	}
	
	
	
    //]]-->
</script>

</html>
