<%@ Page Language="C#" AutoEventWireup="true" CodeBehind="ScoPlayer.aspx.cs" Inherits="CoursePlayer.ScoPlayer" %>

<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head id="Head1" runat="server">
    <title>Sco Player</title>
    <style type="text/css">
     #container { overflow:auto;-webkit-overflow-scrolling:touch;width:100%;}
      canvas
        {
            border: 1px solid Silver;
            margin: 5px 0px;
        }
    
    
    body{ margin:0px!important; padding:0px!important;}
    .btns{
    position: fixed;
    right: 30px;
    width: 38px;
    height: 38px;
    background: #ccc;
    border: navajowhite;
    font-size: 31px;
    border-radius: 50px; 
    color: #000;
    box-shadow: inset 0px 0px 15px #ccc;
    z-index: 1;
    color: #6b6b6b;    text-align: center;
    font-weight: bold; cursor:pointer;
        }
    
    .inputbx{width: 30px;
    text-align: center;
    padding: 6px;
    border: none;
    background: #727271;
    color: #fff;}
    
    .fitwidth_btn{bottom: 180px;}
    .plus_btn{bottom: 120px;}    
    .minus_btn{bottom: 60px;}
    
    .expand_icn{background: #ccc url(images/pdficon.png) no-repeat 10px 11px;}
    .collapse_icn{background: #ccc url(images/pdficon.png) no-repeat 11px -18px;}
    
    .pre_cls,.nxt_cls{width: 30px;
    height: 22px;
    cursor:pointer;
    border: none; display:inline-block;}
    
    .pre_cls_dis{background: url(images/pdficon.png) no-repeat 10px -76px;}
    .nxt_cls_dis{background: url(images/pdficon.png) no-repeat 10px -48px;}
     
    .pre_cls{background: url(images/pdficon.png) no-repeat 10px -130px;}
    .nxt_cls{background: url(images/pdficon.png) no-repeat 10px -103px;}
    
    
    .headre{position: fixed;
    width: 100%;
    background: #7d7e7d; /* Old browsers */
    background: -moz-linear-gradient(top, #7d7e7d 0%, #0e0e0e 100%); /* FF3.6-15 */
    background: -webkit-linear-gradient(top, #7d7e7d 0%,#0e0e0e 100%); /* Chrome10-25,Safari5.1-6 */
    background: linear-gradient(to bottom, #7d7e7d 0%,#0e0e0e 100%); /* W3C, IE10+, FF16+, Chrome26+, Opera12+, Safari7+ */
    filter: progid:DXImageTransform.Microsoft.gradient( startColorstr='#7d7e7d', endColorstr='#0e0e0e',GradientType=0 ); /* IE6-9 */
    border: navajowhite;
    color: #000;
    box-shadow: inset 0px 0px 15px #777373;
    z-index: 1;
    color: #6b6b6b;
    top: 0;
    left: 0;
    text-align: center;
    padding: 5px 0;}
    
    .page_loader
    {
    float: left;
    background: #fff;
    background-position: 0 -1352px;
    height: 85px;
    width: 100px;
    padding: 5px 15px 5px 15px;
    z-index: 16;
    position: fixed;
    top: 40%;
    left: 45%;
    -webkit-box-shadow: 0px 1px 13px -2px rgba(0,0,0,0.75);
    -moz-box-shadow: 0px 1px 13px -2px rgba(0,0,0,0.75);
    box-shadow: 0px 1px 13px -2px rgba(0,0,0,0.75);
    border-radius: 10px;
    color: #000;
    text-align: center;
    font-weight: bold;
    z-index: 999;
    visibility: hidden;
    }
    
    .fitwidth_btn,.plus_btn,.minus_btn{right: -60px;animation: example 0.5s linear 0.5s forwards; }
    
    @keyframes example {
    0%   {    right: -60px;}
    100% {    right: 20px;}
}
    
    
    </style>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/jquery.js"
        language="javascript"></script>
    <script src="Scripts/pdf.js" type="text/javascript"></script>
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
    <%}
       else
       {%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/NavigationScoPlayer.js"
        language="javascript"></script>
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
    <%}
       else
       {%>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/NavigationScoPlayer.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/LMSAPI.js"
        language="javascript"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/CommunicationSessionObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/DataElementObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/GeneralFunctions.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/GlobalObject.js"></script>
    <script type="text/javascript" src="<%=Request.ApplicationPath %>/Scripts/Scorm1.3/RTE/xml.js"></script>
    <%}%>
    <%}%>
</head>
<body onunload="javascript:return FunctionCall();" style='background: #4a4e4b;' id="bodyid">
    <div title="Zoom in" class="btns plus_btn" value="+" onclick="ZoomiframeScale()">
        +
    </div>
    <div title="Zoom out" class="btns minus_btn" value="-" onclick="ZoomOutIframe()">
        -
    </div>
    <div id="Fitwidth" class="btns fitwidth_btn collapse_icn" title="Fit to page" onclick="FitIframe()">
    </div>
    <div class="headre">
        <div id="prevbutton" class="pre_cls">
        </div>
        <input id="inputpageno" value="" onchange="goToPage()" class="inputbx" />
        <span id="slash" style="color: White;">/ </span><span id="pagelength-spacer" style="width: 1ch;
            color: white;"><span id="pagelength"></span></span>
        <div id="nextbutton" class="nxt_cls">
        </div>
    </div>
    <div id="modalblocker" class="FS_modalOverlay">
    </div>
     <div id="progress" class="page_loader" style="width:115px; height: 120px;">
        <img src="<%=Request.ApplicationPath %>/Images/indicator.gif" align="absmiddle" alt=""
            style="width: 70%;" />
        <span id="spanprogress"><%=objbasepage.Internationalization("PLEASEWAIT")%> </span>
    </div>
    <script type="text/javascript">
        var scheme = window.location.href.startsWith("https") == false ? "http://" : "https://";
        var requestPath = scheme + window.location.host + "/" + window.location.pathname.split('/')[1];
        var path = scheme + window.location.host + '/' + '<%=GetWebConfigKeyValue("CoursePlayer")%>';
        var ResId = '<%=Request.QueryString["ResId"] %>';
        var CourseName = '<%=CourseName %>';
        var cultureKey = '<%=Session["languageid"]%>';
        var Url = "<%=Convert.ToString(url)%>";
         Url = Url.split('!and$').join("&");
        var fromPage = '<%=Request.QueryString["from"] %>'; var ResourceVDs = '<%=GetWebConfigKeyValue("ResourceVDs")%>';
        var hostName = window.location.host;
        if (Url.indexOf("youtube") > -1) {
            var x = Url;
            var y = x.substring(x.indexOf("?") + 3)
            var indexWatch = x.indexOf("watch")
            var newURl = x.replace(x.substring(indexWatch), "");
            var z = newURl + "embed/" + y;
            Url = z;
        }
        if (Url.indexOf("youtu.be") > -1) {
            var x = Url.lastIndexOf("/");
            var videoId = Url.substring(x + 1);
            var embedUrl = "https://www.youtube.com/embed/" + videoId;
            Url = embedUrl;
        }
        if ((Url.indexOf("YouTube") > -1) && (Url.indexOf("url=") > -1))
          {
            var x =Url.split("&");
            Url = x[0];
        }
        if (Url.indexOf("youtube") > -1 && Url.indexOf("&") > -1) {
            var x =Url.split("&");
            Url = x[0];
        }


        if (Url.indexOf(hostName) < 0)
        {
            ResourceVDs = ResourceVDs.toLowerCase();
            var vdArray = ResourceVDs.split(',');
            var isMatch = false;
            for (var i = 0; i < vdArray.length; i++) {
                if (Url.toLowerCase().indexOf(vdArray[i])>0)
                {
                    isMatch = true;
                    break;
                }
            }
            if (isMatch) {
                var toReplace = url_domain(Url).toUpperCase();
                var chnagedUrl = Url.replace(toReplace, hostName);
                Url = chnagedUrl;
            }

        }
        function url_domain(data) {
            var a = document.createElement('a');
            a.href = data;
            return a.hostname;
        }
        function LearningObject(AssetType, AssetName, AssetSubType, AssetLink, Class, Subject, Program, Module, Course, Unit, AssetId, ClassId, SubjectId, AssetTypeId, AssetSubTypeId, OrganizationName, IsTest) {
            this.AssetType = AssetType; this.AssetName = AssetName; this.AssetSubType = AssetSubType; this.AssetLink = AssetLink; this.Class = Class; this.Subject = Subject; this.Program = Program; this.Module = Module;
            this.Course = Course; this.Unit = Unit;
            this.AssetId = AssetId; this.ClassId = ClassId; this.SubjectId = SubjectId; this.AssetTypeId = AssetTypeId; this.AssetSubTypeId = AssetSubTypeId; this.OrganizationName = OrganizationName; this.IsTest = IsTest;

            //this.IsComplete = IsComplete; this.DomainID = DomainID;
        }
        var lasbrowsedResource;

        var appPath = scheme + '<%=HttpContext.Current.Request.Url.Host %>' + '<%=Convert.ToString(GetWebConfigKeyValue("ManageSchool")) %>';
        
        $(document).ready(function ()
        {
            try
            {
                var ismobile = '<%=Convert.ToString(Request.QueryString["ismob"]) %>';
                if (ismobile == "1") {
                    $("#isMobile").attr('style', 'display:block');
                }
                else {
                    $("#isMobile").attr('style', 'display:none');
                }
            
                if ('<%=!(string.IsNullOrEmpty(Convert.ToString(Request.QueryString["assetid"]))  && string.IsNullOrEmpty(Convert.ToString(Request.QueryString["assetname"]))) %>') {
                    lasbrowsedResource = new LearningObject();
                    lasbrowsedResource.AssetType = "Resource";
                    lasbrowsedResource.AssetId = '<%=Convert.ToString(Request.QueryString["assetid"]) %>';
                    var assetName = "";
					<% if(!string.IsNullOrEmpty(Convert.ToString(Request.QueryString["assetname"]))) {%>
                    assetName = '<%=Convert.ToString(Request.QueryString["assetname"]).Replace("'", "\\'") %>';
					<%}%>											
                        if (assetName != null || assetName != "") {
                            lasbrowsedResource.AssetName = assetName.replace("'", "\\'");
                        }
                        else {
                            lasbrowsedResource.AssetName = assetName;
                        }
                        lasbrowsedResource.ResType = '<%=Convert.ToString(Request.QueryString["doctype"]) %>';
                }

                var height = $(window).height() + 10 + "px";
                if (Url.indexOf('.htm') > -1) {
                    height = $(window).height() - 40 + "px";
                }
                height = parseInt(height) < 556 ? "536px" : height;
                $('#testContent').height(height);
                
                // Hiding PDF viewer control apart from PDF
                if (lasbrowsedResource.ResType.toLowerCase() == "" || lasbrowsedResource.ResType == "null" || (lasbrowsedResource.ResType.toLowerCase() != '' && Url.toLowerCase().indexOf(".pdf") == -1)) {                    
                    document.getElementById("bodyid").removeAttribute("style");
                    var elements = document.getElementsByClassName('headre');
                    while (elements.length > 0) {
                        elements[0].parentNode.removeChild(elements[0]);
                    }
                    var elements = document.getElementsByClassName('btns');
                    while (elements.length > 0) {
                        elements[0].parentNode.removeChild(elements[0]);
                    }
                    document.getElementById("bodyid").style.overflow = "hidden";
                    $("#testContent").css("width", "100%");
                }
                // Hiding PDF viewer control apart from PDF - End

                if (Url.indexOf('.epub') > -1) {
                    if (lasbrowsedResource != null) {
                        path = path + "/ePUB.html?path=" + Url.trim() + "&assetid=" + lasbrowsedResource.AssetId + "&assetname=" + lasbrowsedResource.AssetName;
                    }
                    else {
                        path = path + "/ePUB.html?path=" + Url.trim() + "&";
                    }
                    $("#testContent").attr("src", path).attr('style', 'pointer-events:auto').height(height);
                    $("#testContent").css("width", "100%");
                }
                else if (Url.indexOf("http") > -1) {
                    if (Url.lastIndexOf("http") != Url.indexOf("http")) {
                        var y = Url.replace(Url.substring(0, Url.lastindexOf("http")), "");
                        Url = y;

                        if (Url.indexOf('.epub') > -1) {
                            if (lasbrowsedResource != null) {
                                path = path + "/ePUB.html?path=" + Url.trim() + "&assetid=" + lasbrowsedResource.AssetId + "&assetname=" + lasbrowsedResource.AssetName;
                            }
                            else {
                                path = path + "/ePUB.html?path=" + Url.trim() + "&";
                            }

                            $("#testContent").attr("src", path).attr('style', 'pointer-events:auto');
                        }
                        else {
                            $('#testContent').src = Url;
                        }
                    }
                }

            } catch (e) {
            }
            $('#testContent').load(function () {
                if (Url.indexOf('.htm') == -1) {
                    f = navigator.userAgent.search("Firefox");
                    if (f > -1) {
                        if (document.getElementById('iframe').contentDocument.getElementsByTagName("img").length >= 1) {
                            var imgWidth = document.getElementById('testContent').contentDocument.getElementsByTagName("img")[0].width;
                            var imgHeight = document.getElementById('testContent').contentDocument.getElementsByTagName("img")[0].height;
                            var iFrameHeight = $(this).height();
                            if (imgHeight != null && imgHeight != '' && imgHeight >= iFrameHeight) {
                                document.getElementById('testContent').contentDocument.getElementsByTagName("img")[0].height = $('#testContent').height() - 20;
                            }
                            var iFrameWidth = $(this).width();
                            if (imgWidth != null && imgWidth != '' && imgWidth >= iFrameWidth) {
                                document.getElementById('testContent').contentDocument.getElementsByTagName("img")[0].width = $('#testContent').width() - 20;
                            }
                        }
                    }
                    else {
                        var imgWidth = $(this).contents().find('img').width();
                        var imgHeight = $(this).contents().find('img').height();
                        var iFrameHeight = $(this).height();
                        if (imgHeight != null && imgHeight != '' && imgHeight >= iFrameHeight) {
                            $(this).contents().find('img').css({ 'height': ($('#testContent').height() - 10) });
                        }   
                        var iFrameWidth = $(this).width();
                        if (imgWidth != null && imgWidth != '' && imgWidth >= iFrameWidth) {
                            $(this).contents().find('img').css({ 'width': ($('#testContent').width() - 10) });
                        }
                    }
                }
            })
            try {

                var doctype_forebook = '<%=Convert.ToString(Request.QueryString["doctype"]) %>';
                //                var _PrivilageId = '1128';
                if (doctype_forebook != null && doctype_forebook != undefined && doctype_forebook == 'ebook') {
                    //                    _PrivilageId = '1342';
                }
                else {
                    var myJson = { resourceType: 'Resource', ParentPrivilageId: '1124', PrivilageId: '1128' };
                    var message = JSON.stringify(myJson, function (key, value) { return value; });
                    var response = $.ajax({
                        type: "POST",
                        data: message,
                        async: false,
                        contentType: "application/json; charset=utf-8",
                        dataType: "json",
                        url: appPath + "/ResourcePreviewUserActivity",
                        success: function (finalres) { },
                        failure: function (msg) { }
                    });
                }
            }
            catch (e) { }
        });

        function getCultureKey() {
            return cultureKey;
        }
        function FunctionCall() {
            if (document.referrer.toLowerCase().indexOf('activitycenter.aspx') < 0) {
                if (lasbrowsedResource != null && lasbrowsedResource != undefined) {
                    lasbrowsedResource.IsTest = 2;
                    FillLearningObject(lasbrowsedResource);

                    if (document.referrer.toLowerCase().indexOf('activitycenterdetails.aspx') > 0) {
                        window.opener.location.reload();
                    }
                }
            }
            if (document.referrer.toLowerCase().indexOf('activitycenter.aspx') > 0) {
                window.opener.location.reload();
            }
        }
        window.onbeforeunload = function () {
            if (document.referrer.toLowerCase().indexOf('activitycenter.aspx') < 0) {
                if (lasbrowsedResource != null && lasbrowsedResource != undefined) {
                    lasbrowsedResource.IsTest = 2;
                    FillLearningObject(lasbrowsedResource);

                    if (document.referrer.toLowerCase().indexOf('activitycenterdetails.aspx') > 0) {
                        window.opener.location.reload();
                    }
                }
            }
            if (document.referrer.toLowerCase().indexOf('activitycenter.aspx') > 0) {
                window.opener.location.reload();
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

        var height1;
        function icall() {
            try {
                var doctype = '<%=Convert.ToString(Request.QueryString["doctype"]) %>';
                if (doctype != null && doctype != '' && doctype != undefined)
                    doctype = doctype.toLowerCase();
                if (Url.indexOf('.epub') > -1) {
                    path = path + "/ePUB.html?path=" + Url.trim() + "&assetid=" + lasbrowsedResource.AssetId + "&assetname=" + lasbrowsedResource.AssetName;
                    $("#testContent").attr("src", path).attr('style', 'pointer-events:auto');
                }
                else if (Url.indexOf('.mp4') > -1) {
                    path = path + "/Player.htm?path=" + Url.trim() + "&assetid=" + lasbrowsedResource.AssetId + "&assetname=" + lasbrowsedResource.AssetName;
                    $("#testContent").attr("src", path);
                }
                else {
                    if (doctype != "" && (doctype == "weeklyplan" || (doctype == "ebook" && Url.toLowerCase().indexOf('.pdf') > -1))) {
                        LoadPDF();
                    }
                    else {
                        document.getElementById("bodyid").removeAttribute("style");
                        var elements = document.getElementsByClassName('headre');
                        while (elements.length > 0) {
                            elements[0].parentNode.removeChild(elements[0]);
                        }
                        var elements = document.getElementsByClassName('btns');
                        while (elements.length > 0) {
                            elements[0].parentNode.removeChild(elements[0]);
                        }
                        $("#testContent").css("width", "100%");
                        $("#testContent").attr("src", Url);
                    }
                    $.browser.device = (/iphone|ipad|ipod/i.test(navigator.userAgent.toLowerCase()));
                    if ($.browser.device == true) {
                        if (Url.toLowerCase().indexOf('.pdf') != -1) {
                            $('#hdnUrl').val(Url);
                            var elements = document.getElementsByClassName('headre');
                            while (elements.length > 0) {
                                elements[0].parentNode.removeChild(elements[0]);
                            }
                            var elements = document.getElementsByClassName('btns');
                            while (elements.length > 0) {
                                elements[0].parentNode.removeChild(elements[0]);
                            }
                            if (doctype != "" && doctype == "weeklyplan" && doctype == "student book" || doctype == "work book" || (doctype == "ebook" && Url.toLowerCase().indexOf('.pdf') > -1)) {
                                $("#testContent").css("width", "100%");
                            }
                            $('#testContent').attr('src', 'canvasPdfScroll.html').height(height);

                        }
                    }
                }

            }
            catch (e) {
            }
        }

        var canvasHeight;
        var canvasWidth;
        var canvasStandardHeight;
        var canvasStandardWidth;
        function ZoomiframeScale() {
            if (canvasHeight < 4120) {
                canvasHeight = parseInt(canvasHeight) + 30;
                canvasWidth = parseInt(canvasWidth) + 20;
                for (var i = 0; i < $(".canvasIDclass").length; i++) {
                    $($(".canvasIDclass")[i]).css({
                        'height': canvasHeight,
                        'width': canvasWidth,
                        '-ms-zoom': '0.3',
                        '-moz-transform': 'scale(1)',
                        '-moz-transform-origin': '0 0',
                        '-o-transform': 'scale(0.3)',
                        '-o-transform-origin': ' 0 0',
                        '-webkit-transform': 'scale(1)',
                        '-webkit-transform-origin': '0 0'
                    });
                }
            }
        }

        function ZoomOutIframe() {
            if (canvasHeight > 350) {
                canvasHeight = parseInt(canvasHeight) - 30;
                canvasWidth = parseInt(canvasWidth) - 20;
                for (var i = 0; i < $(".canvasIDclass").length; i++) {
                    $($(".canvasIDclass")[i]).css({
                        'height': canvasHeight,
                        'width': canvasWidth,
                        '-ms-zoom': '1',
                        '-moz-transform': 'scale(1)',
                        '-moz-transform-origin': '0 0',
                        '-o-transform': 'scale(1)',
                        '-o-transform-origin': ' 0 0',
                        '-webkit-transform': 'scale(1)',
                        '-webkit-transform-origin': '0 0'
                    });
                }

            }
        }

        function FitIframe() {
            canvasHeight = canvasStandardHeight;
            canvasWidth = canvasStandardWidth;

            if ($("#Fitwidth").val() == 'Fit to width') {
                document.getElementById("Fitwidth").classList.remove("expand_icn");
                document.getElementById("Fitwidth").classList.add("collapse_icn");
                $("#Fitwidth").val('Fit to page')
                $('#Fitwidth').attr('title', 'Fit to page');
                for (var i = 0; i < $(".canvasIDclass").length; i++) {
                    $($(".canvasIDclass")[i]).css({
                        'height': canvasStandardHeight,
                        'width': canvasStandardWidth
                    });
                }
            }
            else {
                document.getElementById("Fitwidth").classList.remove("collapse_icn");
                document.getElementById("Fitwidth").classList.add("expand_icn");
                $("#Fitwidth").val('Fit to width')
                $('#Fitwidth').attr('title', 'Fit to width');               
                $('#canvaspdfpages').css('width', 'auto');				
				canvasHeight = parseInt(canvasHeight) + 390;
                canvasWidth = parseInt(canvasWidth) + 390;
                ZoomiframeScale();
            }
        }
        window.oncontextmenu = function () {
            return false;
        }
        var pageNumber = 1;
        var currPage = 1; //Pages are 1-based not 0-based
        var shownPdf = null;
        var numPages = 0;
        function LoadPDF() {            
            PleaseWait();
            var savepdf = "";
            document.getElementById("canvaspdfpages").innerHTML = "";

            // If absolute URL from the remote server is provided, configure the CORS header on that server.
            var url = Url.trim();
            if (url.toLowerCase().indexOf('oa_resources')>-1 &&  url.split("/")[2].toLowerCase() != location.host)
                url = url.replace(url.split("/")[2], location.host);
            // Disable workers to avoid yet another cross-origin issue (workers need the URL of the script to be loaded, and dynamically loading a cross-origin script does not work).
            PDFJS.disableWorker = true;
            PDFJS.workerSrc = 'Scripts/pdf.worker.js';
            
            // Asynchronous download of PDF
            var loadingTask = PDFJS.getDocument(url);
            loadingTask.promise.then(function (pdf) {

                //How many pages it has
                numPages = pdf.numPages;
                document.getElementById("pagelength").innerHTML = numPages;

                displayPage(pdf, pageNumber);
                shownPdf = pdf;
            });

            savepdf = document.getElementById("canvaspdfpages").innerHTML;
            $("#testContent").css("width", "200px");
            $("#testContent").attr("src", savepdf);            
        }

        function handlePages(page) {
            //This gives us the page's dimensions at full scale
            var scale = (fromPage == 'lplan') ? 1.2 : 1.5;
            var viewport = page.getViewport(scale);

            //We'll create a canvas for each page to draw it on
            var canvas = document.createElement("canvas");
            canvas.setAttribute("id", "canvasID" + page.pageNumber);
            canvas.setAttribute("slideno", page.pageNumber);
            canvas.setAttribute("class", "canvasIDclass");
            canvas.style.display = "block";
            canvas.style.marginLeft = "auto";
            canvas.style.marginRight = "auto";
            var context = canvas.getContext('2d');
            canvasStandardHeight = canvasHeight = canvas.height = viewport.height;
            canvasStandardWidth = canvasWidth = canvas.width = viewport.width;

            //Draw it on the canvas
            page.render({ canvasContext: context, viewport: viewport });

            //Add it to the web page
            document.getElementById('canvaspdfpages').appendChild(canvas);

            //Move to next page
            currPage++;
            if (shownPdf !== null && currPage <= numPages) {
                shownPdf.getPage(currPage).then(handlePages);
            }
            $('#testContent').css('min-height', '');
            $('#testContent').css('height', '0px');
        }

        function displayPage(pdf, num) {
            if (fromPage == 'lplan') {
                $(".plus_btn").hide();
                $(".minus_btn").hide();
                $("#Fitwidth").hide();
            }
            document.getElementById('prevbutton').style.visibility = num <= 1 ? "hidden" : "visible";
            document.getElementById("inputpageno").value = num;
            if (num <= numPages)
                pdf.getPage(num).then(function getPage(page) { handlePages(page) });
            else {
                pdf.getPage(1).then(function getPage(page) { handlePages(page) });
                pageNumber = document.getElementById("inputpageno").value = 1;
            }
            StopPleaseWait();
        }

        var nextbutton = document.getElementById("nextbutton");
        nextbutton.onclick = function () {
            if (pageNumber >= shownPdf.numPages) {
                return;
            }
            pageNumber++;
            window.location.hash = "#canvasID" + pageNumber;
            document.getElementById("inputpageno").value = pageNumber;
            document.getElementById('prevbutton').style.visibility = pageNumber > 1 ? "visible" : "hidden";
            document.getElementById('nextbutton').style.visibility = pageNumber == shownPdf.numPages ? "hidden" : "visible";
        }

        var prevbutton = document.getElementById("prevbutton");
        prevbutton.onclick = function () {
            if (pageNumber <= 1) {
                return;
            }
            pageNumber--;
            window.location.hash = "#canvasID" + pageNumber;
            document.getElementById("inputpageno").value = pageNumber;
            document.getElementById('prevbutton').style.visibility = pageNumber <= 1 ? "hidden" : "visible";
            document.getElementById('nextbutton').style.visibility = pageNumber < shownPdf.numPages ? "visible" : "hidden";
            //alert(pageNumber);
        }

        function goToPage() {
            var inputNo = parseInt(document.getElementById("inputpageno").value);
            if (inputNo >= 1 && inputNo <= shownPdf.numPages) {
                document.getElementById("inputpageno").value = pageNumber = inputNo;
            }
            else {
                document.getElementById("inputpageno").value = pageNumber;
            }
            //alert("from Goto "+pageNumber);
            window.location.hash = "#canvasID" + pageNumber;
            document.getElementById('prevbutton').style.visibility = pageNumber <= 1 ? "hidden" : "visible";
            document.getElementById('nextbutton').style.visibility = pageNumber < shownPdf.numPages ? "visible" : "hidden";
        }

        function PleaseWait() {
            document.getElementById("progress").style.visibility = "visible";
        }
        function StopPleaseWait() {
            document.getElementById("progress").style.visibility = "hidden";
        }

        $(function () {
            $(window).scroll(function () { //when window is scrolled                
                $("#canvaspdfpages canvas").each(function (index) {
                    var eTop = $(this).offset().top;
                    var topPosition = eTop - $(window).scrollTop();
                    topPosition = topPosition + ($(this).attr("height") / 2);
                    if (topPosition > 0) {
                        pageNumber = $(this).attr("slideno");
                        document.getElementById("inputpageno").value = pageNumber;
                        document.getElementById('prevbutton').style.visibility = pageNumber <= 1 ? "hidden" : "visible";
                        document.getElementById('nextbutton').style.visibility = pageNumber < shownPdf.numPages ? "visible" : "hidden";
                        return false;
                    }
                });
            });
        });
    </script>
    <form id="form1" runat="server">
    <div>
        <div id="isMobile" style="display:none;">
            <p style="text-align:center;">
                <strong>
                    You are browsing from mobile browser, Learning Resource file will download to your device local storage and it will open from there.
                </strong>
            </p>
        </div>
    
        <input type="hidden" id="hdnUrl" name="hdnUrl" />
        <iframe id="testContent" name="testContent" title="testContent" style='min-height: 550px;' runat="server"
            frameborder="0"></iframe>
    </div>
    <div id="canvaspdfpages" style="margin: auto; margin-top: 50px;">
    </div>
    </form>
</body>
</html>
