<%@ Page Language="C#" MasterPageFile="~/MasterPage/Basic.Master" AutoEventWireup="true"
    CodeBehind="ScormCoursePlayer.aspx.cs" Inherits="CoursePlayer.ScormCoursePlayer"
    EnableViewState="false" %>

<asp:Content ID="Content1" ContentPlaceHolderID="ContentPlaceHolder1" runat="server">  
    <div id="bodyContainer">
        <div id="Container">
            <div id="IframeContainer">
                <iframe id="testContent" name="testContent" title="<%=Internationalization("testContent")%>" frameborder="0"></iframe>
            </div>
            <div id="menu" class="dispnone">
                <div id="resources">
                    <div id="treeArea" class="cmn_flt_lft tree_width">
                        <div id="JQTreeview" class="rep_tr_bdy">
                        </div>
                        <div style="padding: 5px; text-align: center; border-top: solid 1px #666;" class="divfont">
                            <div>
                                <span id="spnTopicStatus" runat="server"></span>
                            </div>
                            <div>
                                <img alt="" src="Images/paper_last_incomp.gif" />
                                <span id="spnNotStarted" runat="server"></span>
                                <img alt="" src="Images/paper_last_inprog.gif" />
                                <span id="spnInProgress" runat="server"></span>
                                <img alt="" src="Images/paper_last_comp.gif" />
                                <span id="spnCompleted" runat="server"></span>
                            </div>
                        </div>
                    </div>
                </div>
                <div id="tab" style="display:none;">
                    <span class="tabBorder"></span><a href="javascript:void(0);" id="toggle"></a><span
                        class="tabBorder"></span>
                </div>
            </div>
            <iframe id="resourcesFrame" frameborder="0" title="<%=Internationalization("RESOURCE")%>" scrolling="no" class="dispnone"></iframe>
            <iframe id="tabFrame" frameborder="0" title="<%=Internationalization("testContent")%>" scrolling="no"></iframe>
        </div>
    </div>
    <div class="window" id="divMessage" style="overflow-x: hidden; overflow-y: scroll;
        height: 600px;">
        <div id="divTestMessage" class="modalwindow">
            <div>
                <%=Internationalization("TESTINFO")%>
            </div>
            <br />
            <br />
            <input id="btnOK" type="button" runat="server" value="OK" onclick="GetPreTests()" />
        </div>
        <div style="padding: 0px 5px; width: 645px">
            <div id="divTests" class="conetntwindow">
            </div>
        </div>
    </div>
    <div class="window" id="divBlogMessage" style="overflow-x: hidden; overflow-y: scroll;
        height: 400px;">
        <div id="divToolsMessage" class="modalwindow" style="display: block">
            <div>
                <%=Internationalization("ACTIVITYDESCRIPTION")%>
            </div>
            <br />
            <br />
            <input id="btnToolok" type="button" value="OK" onclick="javascript:return closePopup(false, $('#divBlogMessage'));" />
        </div>
    </div>
    <div class="window" id="divDFMessage" style="overflow-x: hidden; overflow-y: scroll;
        height: 400px;">
        <div id="divDFMessages" class="modalwindow" style="display: block">
            <div>
                <%=Internationalization("ACTIVITYDESCRIPTION")%>
            </div>
            <br />
            <br />
            <input id="Button1" type="button" value="OK" onclick="javascript:return closePopup(false, $('#divDFMessage'));" />
        </div>
    </div>
    <div id="progress" class="ProgreeHideImg">
        <span class="cssProgressStyle">
            <img id="ImgProgress" src='<%=Request.ApplicationPath %>/Images/progress.gif' alt="" />
        </span>
    </div>
    <%--<script type="text/javascript"  src="HttpCombiner.ashx?s=<%=Request.ApplicationPath %>/Scripts/jquery.js,<%=Request.ApplicationPath %>/Scripts/ModalPopup.js,<%=Request.ApplicationPath %>/Scripts/treeview.js,<%=Request.ApplicationPath %>/Scripts/Navigation.js,<%=Request.ApplicationPath %>/Scripts/LMSAPI.js&t=type/javascript&v=2&r=page"></script>--%>
    <script type="text/javascript" language="javascript">
        if ('<%=Request.QueryString["IsAssignment"]%>' == "1")
            var IsAssignment = true;
        var cultureKey = '<%=CultureValue%>';
        var UserType = '<%=Session["UserType"]%>';
        function getCultureKey() {
            return cultureKey;
        }
    </script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/JSon.js"
        language="javascript"></script>
    <script src="<%=Request.ApplicationPath %>/Scripts/idle.js" type="text/javascript"></script>
    <% if (Request.QueryString["Version"] == "Scorm1p2")
       {%>
    <% if (Request.QueryString["Mode"] == "preview")
       {%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSDummyAPI.js"
        language="javascript"></script>
         <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSAPI.js"
        language="javascript"></script>
    <%}
       else
       {%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSAPI.js"
        language="javascript"></script>
    <%}%>
    <%}
       else
       {%>
    <% if (Request.QueryString["Mode"] == "preview")
       {%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSDummyAPI.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSAPI.js"
        language="javascript"></script>
      <%--   <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/CommunicationSessionObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/DataElementObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/GeneralFunctions.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/GlobalObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/xml.js"></script>--%>
    <%}
       else
       {%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/CommunicationSessionObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/DataElementObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/GeneralFunctions.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/GlobalObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/xml.js"></script>
    <%}%>
    <%}%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Navigation.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/source/_lib.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/source/tree_component.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/ModalPopupForTestPlayer.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LessonViewer.js"></script>
   <%-- [if IE 6]>
			<style type="text/css">
				body { height:100%; }
				#container{ height:100%; }
			</style>
			<script language="javascript" src='<%=Request.ApplicationPath %>/Scripts/supersleight.plugin.js' type="text/javascript"></script>            
		[endif]--%>
    <script type="text/javascript" language="javascript">
        var isDescktop = 0;
        if (window.screen.height >= 1024 && window.screen.width >= 1280) {
            isDescktop = 1;
        }
        var UserType = '<%=Session["UserType"]%>';
        if (UserType == "hod" || UserType == "teacher") {

            if (isDescktop != 1) {
            $('.cpl_cont').attr('style','height: 650px; width:1024px; display:block;margin:0 auto;position : relative;top:-8px');
	        $('.bdy_outer').attr('style','background:#000');
            }
            $('#testContent').height('100%');
            $('#testContent').width('100%');
        }
        else {
            var w = screen.width - 90;
            var h = screen.height - 210;
            $('#testContent').height(h);
            $('#testContent').width('100%');
        }
        var AssetId = '<%=Session["AssetId"]%>';
        var lasbrowsedResource;
        var scheme = window.location.href.startsWith("https") == false ? "http://" : "https://";
        var appPath = scheme + '<%=HttpContext.Current.Request.Url.Host %>' + '<%=Convert.ToString(GetWebConfigKeyValue("ManageSchool")) %>';

        function LearningObject(AssetType, AssetName, AssetSubType, AssetLink, Class, Subject, Program, Module, Course, Unit, AssetId, ClassId, SubjectId, AssetTypeId, AssetSubTypeId, OrganizationName, IsTest) {
            this.AssetType = AssetType; this.AssetName = AssetName; this.AssetSubType = AssetSubType; this.AssetLink = AssetLink; this.Class = Class; this.Subject = Subject; this.Program = Program; this.Module = Module;
            this.Course = Course; this.Unit = Unit;
            this.AssetId = AssetId; this.ClassId = ClassId; this.SubjectId = SubjectId; this.AssetTypeId = AssetTypeId; this.AssetSubTypeId = AssetSubTypeId; this.OrganizationName = OrganizationName; this.IsTest = IsTest;
        }

        window.onbeforeunload = function () {
            lasbrowsedResource = new LearningObject();
            if (lasbrowsedResource != null && lasbrowsedResource != undefined) {
                lasbrowsedResource.IsTest = 2;
                lasbrowsedResource.AssetId = AssetId;
                lasbrowsedResource.AssetType = "Resource";
                FillLearningObject(lasbrowsedResource);
            }
        }
        function FillLearningObject(e) {
            if (e.AssetId != '' && e.AssetId != null && e.AssetId != undefined) {
                var t = JSON.stringify({
                    objLO: e
                });
                $.ajax({
                    url: appPath + "/GenerateLOTags",
                    data: t,
                    type: "POST",
                    dataType: "json",
                    async: !0,
                    contentType: "application/json; charset=utf-8",
                    success: function (e) {
                        try {
                        } catch (e) { }
                    },
                    error: function (e, t, n) { }
                })
            }
        }
	</script>
</asp:Content>
