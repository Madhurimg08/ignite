using System;
using System.Data;
using System.Configuration;
using System.Collections;
using System.Web;
using System.Web.Security;
using System.Web.UI;
using System.Web.UI.WebControls;
using System.Web.UI.WebControls.WebParts;
using System.Web.UI.HtmlControls;
using System.Xml;
using System.Text;
using System.Globalization;
using CoursePlayer.Utility;

namespace CoursePlayer.Report
{
    public partial class QuestionDetailsReport : Utility.BasePage
    {
        #region Initialization
        
        private XmlDocument objFullDom = new XmlDocument();
        private XmlDocument objQuesDom = new XmlDocument();
        private XmlDocument objResultsDom = new XmlDocument();

        #endregion

        #region Variables
        
        public bool isOptionPresent { get; set; }
        private bool _m_bShowChoiceRow = true;
        public bool m_bShowChoiceRow
        {
            set { _m_bShowChoiceRow = value; }
            get { return _m_bShowChoiceRow; }
        }

        #endregion

        #region Events

        protected void Page_Load(object sender, EventArgs e)
        {
            try
            {
                if (!IsPostBack)
                {
                    Internatiolization();
                    GetQuestionDetails();
                    GenerateReport();
                    lblQuestionLabel.InnerText = Request.QueryString["QuestionLabel"];
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
        }

        #endregion

        #region Methods

        /// <authorname name="Prashanth shivanna"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To genatate QuestionDetailedReport"></purpose>        
        /// <input name="none"></input>
        /// <returns name="none"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        protected void GenerateReport()
        {
            DataView objDVAnswers = null;
            DataView objDVUserAnswers = null;
            XmlDocument objQuestionDom = new XmlDocument();
            XmlDocument objFullTestXMLDom = new XmlDocument();
            XmlDocument objResultDom = new XmlDocument();
            XmlDocument objPartDetailDom = new XmlDocument();

            XmlNode objQuestionItem;
            XmlNode objFullItem;
            XmlNode objDynamicQuestionItem;
            XmlNode objResultItem = null;
            DateTime SchDate;
            XmlNode QuestionNode;
            try
            {
                objFullItem = objFullDom.SelectSingleNode(".//item");
                objPartDetailDom = new XmlDocument();
                if ((objFullDom.InnerXml != null) && (objFullDom.InnerXml.ToString().Length > 0))
                {
                        objPartDetailDom.LoadXml(objResultsDom.InnerXml);
                        string temp = "";

                        //To fetch date & time from resultxml and to store 

                        if (objPartDetailDom.SelectSingleNode("//section_result/item_result") != null)
                            temp = objPartDetailDom.SelectSingleNode("//section_result/item_result/date/datetime").InnerXml;

                        if (!string.IsNullOrEmpty(temp) && temp != null)
                        {

                            string[] DT = temp.Split('T');
                            SchDate = Convert.ToDateTime(DT[0]);
                            temp = SchDate.ToString("dd MMM yyyy");
                        }
                        else
                            temp = string.Empty;

                        lblStudentName.InnerText = Request.QueryString["StudentName"];
                        lblDateTimetaken.InnerText = temp;
                }
                objFullTestXMLDom = new XmlDocument();
                if (objResultsDom.InnerText.Trim() != "File Upload")
                {
                    if (objFullDom.InnerText.ToString().Length > 0)
                    {
                        objFullTestXMLDom.LoadXml(objFullDom.InnerXml);
                    }
                }
                else
                {
                    objFullTestXMLDom.LoadXml(objQuesDom.InnerXml);
                }
                objQuestionDom = new XmlDocument();
                objQuestionDom.LoadXml(objQuesDom.InnerXml);
                objQuestionItem = objQuestionDom.SelectSingleNode("//item");
                objDynamicQuestionItem = objFullTestXMLDom.SelectSingleNode("//item [@ident=\"" + objQuestionItem.Attributes["ident"].InnerText + "\"]");

                objResultDom = new XmlDocument();
                if (objResultsDom.InnerText != "File Upload")
                {
                    objResultDom.LoadXml(objResultsDom.InnerXml);

                    if (objQuesDom.SelectSingleNode("//item").Attributes["type"] == null)
                    {
                        if (objResultDom.SelectSingleNode("//item_result") != null)
                            objResultItem = objResultDom.SelectSingleNode("//item_result[@ident_ref='" + objQuestionItem.Attributes["ident"].Value + "']");
                        else
                            objResultItem = objResultDom.SelectSingleNode("//section_result[@ident_ref='" + objQuestionItem.Attributes["ident"].Value + "']");
                    }
                    else
                        if (objQuesDom.SelectSingleNode("//item").Attributes["type"].Value == "2p0")
                        {
                            if (objResultDom.SelectSingleNode("//itemResult") != null)
                                objResultItem = objResultDom.SelectSingleNode("//itemResult [@ident='" + objQuestionItem.Attributes["ident"].Value + "']");
                            else
                                objResultItem = objResultDom.SelectSingleNode("//section_result [@ident_ref='" + objQuestionItem.Attributes["ident"].Value + "']");
                        }

                }

                QuestionNode = objFullTestXMLDom.SelectSingleNode("//item");
                if (QuestionNode.Attributes["type"] == null)
                {
                    this.lblQuestionText.Text = GetQuestionText(objQuestionItem, objDynamicQuestionItem);
                    switch (objQuestionItem.SelectSingleNode("itemmetadata/qmd_itemtype").InnerText)
                    {
                        case "Multiple Choice Dynamic":
                        case "Multiple Response Dynamic":
                            objDVAnswers = GetDataViewForResponse_Lids(objDynamicQuestionItem, false);
                            isOptionPresent = false;
                            break;
                        case "Entry List Dynamic":
                            objDVAnswers = GetDataViewForEntryList(objDynamicQuestionItem);
                            isOptionPresent = true;
                            break;
                        case "Matrix":
                        case "Pull Down List":
                        case "Matching":
                            objDVAnswers = GetDataViewForResponse_Lids(objQuestionItem, true);
                            isOptionPresent = true;
                            break;
                        case "Multiple Choice Static":
                        case "Multiple Response Static":
                        case "Likert Scale":
                        case "True / False":
                        case "Ranking":
                            objDVAnswers = GetDataViewForResponse_Lids(objQuestionItem, false);
                            isOptionPresent = false;
                            break;
                        case "Fill In Blanks Static":
                        case "Fill In Blanks Dynamic":
                        case "Numeric":
                            objDVAnswers = GetDataViewForResponse_Strs(objQuestionItem);
                            isOptionPresent = false;
                            m_bShowChoiceRow = false;
                            break;
                        case "Entry List Static":
                            objDVAnswers = GetDataViewForEntryList(objQuestionItem);
                            isOptionPresent = true;
                            break;
                        case "Select a blank":
                            objDVAnswers = GetDataViewForSelectBlank(objQuestionItem);
                            isOptionPresent = false;
                            break;
                        case "Essay":
                        case "Text Match":
                            isOptionPresent = false;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            m_bShowChoiceRow = false;
                            break;
                        case "Slider":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForSlider(objQuestionItem, objResultItem);
                            break;
                        case "HotSpot - Multiple Choice":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForHotSpotMC(objQuestionItem, objResultItem);
                            break;
                        case "HotSpot - Multiple Response":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForHotSpotMR(objQuestionItem, objResultItem);
                            break;
                        case "Connect the Points":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForConnectThePoints(objQuestionItem, objResultItem);
                            break;
                        case "Drag and Drop":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForDragnDrop(objQuestionItem, objResultItem);
                            break;
                        case "File Upload":
                            isOptionPresent = false;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            m_bShowChoiceRow = false;
                            break;
                        default:
                            objDVAnswers = GetDataViewForResponse_Lids(objQuestionItem, false);
                            isOptionPresent = false;
                            break;
                    }
                    if (this.pnlAnswer.Visible)
                    {
                        this.AnswersRepeater.DataSource = objDVAnswers;
                        this.AnswersRepeater.DataBind();
                    }
                    if (this.pnlAnswerTable.Visible)
                    {
                        objDVUserAnswers = GetUserAnswers(objQuestionItem, objResultItem, objDynamicQuestionItem);
                        this.UserAnswerRepeater.DataSource = objDVUserAnswers;
                        this.UserAnswerRepeater.DataBind();
                    }
                    if (this.pnlAnswer.Visible == false && this.pnlAnswerTable.Visible == false)
                    {
                        try
                        {
                            if (objQuestionItem.SelectSingleNode("itemmetadata/qmd_itemtype").InnerText != "File Upload")
                            {
                                GetUserAnswers(objQuestionItem, objResultItem, objDynamicQuestionItem);
                            }
                        }
                        catch (Exception ex)
                        {
                            Log.LogError(ex.Message, ex);
                        }
                    }
                }
                else if (QuestionNode.Attributes["type"].Value == "2p0")
                {
                    hdntxt2p0.Value = "2p0";
                    this.lblQuestionText.Text = GetQuestionText2p0(objQuestionItem, objDynamicQuestionItem);

                    //To fetch the type of question
                    switch (objQuestionItem.Attributes["itemType"].Value)
                    {
                        case "Multiple Choice Dynamic":
                        case "Multiple Response Dynamic":
                        case "MultipleChoiceDynamic":
                        case "MultipleResponseDynamic":
                            objDVAnswers = GetDataViewForResponse_Lids2p0(objDynamicQuestionItem, false);
                            isOptionPresent = false;
                            break;
                        case "Entry List Dynamic":
                        case "EntryListDynamic":
                            objDVAnswers = GetDataViewForEntryList(objDynamicQuestionItem);
                            isOptionPresent = true;
                            break;
                        case "Matrix":
                        case "Pull Down List":
                        case "Matching":
                        case "PullDownList":
                            objDVAnswers = GetDataViewForResponse_Lids2p0(objQuestionItem, true);
                            isOptionPresent = true;
                            break;
                        case "Multiple Choice Static":
                        case "Multiple Response Static":
                        case "Likert Scale":
                        case "True / False":
                        case "Ranking":
                        case "MultipleChoiceStatic":
                        case "MultipleResponseStatic":
                        case "LikertScale":
                        case "True/False":
                            objDVAnswers = GetDataViewForResponse_Lids2p0(objFullItem, false);
                            isOptionPresent = false;
                            break;
                        case "Fill In Blanks Static":
                        case "Fill In Blanks Dynamic":
                        case "Numeric":
                        case "FillBlanksStatic":
                        case "FillInBlanksDynamic":
                        case "Entry List Static":
                        case "EntryListStatic":
                            objDVAnswers = GetDataViewForResponse_Strs2p0(objFullItem);
                            isOptionPresent = false;
                            m_bShowChoiceRow = false;
                            break;
                        case "Select a blank":
                        case "Selectablank":
                            objDVAnswers = GetDataViewForSelectBlank(objQuestionItem);
                            isOptionPresent = false;
                            break;
                        case "Essay":
                        case "Text Match":
                        case "TextMatch":
                            isOptionPresent = false;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            m_bShowChoiceRow = false;
                            break;
                        case "Slider":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForSlider(objQuestionItem, objResultItem);
                            break;
                        case "HotSpot - Multiple Choice":
                        case "HotSpot-MultipleChoice":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForHotSpotMC(objQuestionItem, objResultItem);
                            break;
                        case "HotSpot - Multiple Response":
                        case "HotSpot-MultipleResponse":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForHotSpotMR(objQuestionItem, objResultItem);
                            break;
                        case "Connect the Points":
                        case "ConnectthePoints":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForConnectThePoints(objQuestionItem, objResultItem);
                            break;
                        case "Drag and Drop":
                        case "DragandDrop":
                            isOptionPresent = true;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswerBlock.Visible = true;
                            this.lblUserAnswerBlock.Text = GetContentForDragnDrop(objQuestionItem, objResultItem);
                            break;
                        case "File Upload":
                        case "FileUpload":
                            isOptionPresent = false;
                            this.pnlAnswer.Visible = false;
                            this.pnlUserAnswerTable.Visible = false;
                            this.pnlUserAnswer.Visible = true;
                            m_bShowChoiceRow = false;
                            break;
                        default:
                            objDVAnswers = GetDataViewForResponse_Lids2p0(objQuestionItem, false);
                            isOptionPresent = false;
                            break;
                    }
                    if (this.pnlAnswer.Visible)
                    {
                        this.AnswersRepeater.DataSource = objDVAnswers;
                        this.AnswersRepeater.DataBind();
                    }
                    if (this.pnlAnswerTable.Visible)
                    {
                        objDVUserAnswers = GetUserAnswers2p0(objQuestionItem, objFullItem);
                        this.UserAnswerRepeater.DataSource = objDVUserAnswers;
                        this.UserAnswerRepeater.DataBind();
                    }
                    if (this.pnlAnswer.Visible == false && this.pnlAnswerTable.Visible == false)
                    {
                        try
                        {
                            if (objQuestionItem.SelectSingleNode("item[@itemType]").ToString() != "File Upload")
                            {
                                GetUserAnswers2p0(objQuestionItem, objDynamicQuestionItem);
                            }
                        }
                        catch (Exception ex)
                        {
                            Log.LogError(ex.Message, ex);
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                objDVAnswers = null;
                objDVUserAnswers = null;
                objQuestionDom = null;
                objQuesDom = null;
                objResultDom = null;
                objQuestionItem = null;
                objResultItem = null;
                objFullTestXMLDom = null;
                objPartDetailDom = null;
                objFullDom = null;
                objResultsDom = null;
                objFullItem = null;
                objDynamicQuestionItem = null;
                QuestionNode = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To call internationalization"></purpose>        
        /// <input name="none"></input>
        /// <returns name="none"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private void Internatiolization()
        {
            try
            {
                lblReportgeneratedon.InnerText = "Report Generated On : " + DateTime.Now.ToString("dd MMM yyyy"); 
                lblStuLabel.InnerText = "Participant Details";
                lblQuestionLabelHeader.InnerText = "Question Label";
                lblQuestionTextHeader.InnerText = "Question";
                lblChoice.InnerText = "Choice-Option(s)/Answer(s)";
                lblAnswer.InnerText = "Answer Given";
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally { }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get internationalized string"></purpose>        
        /// <input name="StrName"></input>
        /// <returns name="Internationalized string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        public string GetInternationalization(string StrName)
        {
            return (!string.IsNullOrEmpty(StrName)) ? Internationalization(StrName) : string.Empty;
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get Individual question details from the service"></purpose>        
        /// <input name="StrName"></input>
        /// <returns name="Internationalized string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private void GetQuestionDetails()
        {
            ServiceProxy.ReportManager.GetQuestionDetailsResponse objGetQuestionDetailsResponse;
            try
            {
                objGetQuestionDetailsResponse = UIFrameWork.Report.Reports.GetQuestionDetails(0, Convert.ToInt64(Request.QueryString["QuestionID"], CultureInfo.InvariantCulture), Convert.ToInt64(Request.QueryString["ScheduleUserID"], CultureInfo.InvariantCulture), 0);
                if (objGetQuestionDetailsResponse != null)
                {
                    if (objGetQuestionDetailsResponse.FullTestXML != null && objGetQuestionDetailsResponse.FullTestXML.Length > 0)
                    {
                        objFullDom.LoadXml(objGetQuestionDetailsResponse.FullTestXML);
                    }

                    if (objGetQuestionDetailsResponse.QuestionXML != null && objGetQuestionDetailsResponse.QuestionXML.Length > 0)
                    {
                        objQuesDom.LoadXml(objGetQuestionDetailsResponse.QuestionXML);
                    }

                    if (objGetQuestionDetailsResponse.ResultXML != null && objGetQuestionDetailsResponse.ResultXML.Length > 0)
                    {
                        objResultsDom.LoadXml(objGetQuestionDetailsResponse.ResultXML);
                    }

                    lblTestName.InnerText = objGetQuestionDetailsResponse.AssessmentName;
                    lblMaxScoreAvailabel.InnerText = objGetQuestionDetailsResponse.MaxScore.ToString();
                    lblScoreObtained.InnerText = objGetQuestionDetailsResponse.ScoreObtained.ToString();
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                objGetQuestionDetailsResponse = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get Question Text"></purpose>        
        /// <input name="objItemNode, objFullTestXMLNode"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetQuestionText(XmlNode objItemNode, XmlNode objFullTestXMLNode)
        {
            string strQuestionText = string.Empty;
            int intLoop = 0;
            XmlNode objPresentation = null;
            XmlNodeList objRender_Type = null;
            int intRender_Type = 0;
            XmlNodeList objResponse_Label = null;
            int intResponse_Label = 0;
            try
            {
                if ((objItemNode.SelectSingleNode("itemmetadata/qmd_itemtype") != null))
                {
                    // To fetch particular type of question information 
                    switch (objItemNode.SelectSingleNode("itemmetadata/qmd_itemtype").InnerText)
                    {
                        case "Multiple Choice Static":
                        case "Multiple Response Static":
                        case "Likert Scale":
                        case "True / False":
                        case "Ranking":
                        case "Text Match":
                        case "Essay":
                        case "Matrix":
                        case "Pull Down List":
                        case "Matching":
                        case "Entry List Static":
                        case "Slider":
                        case "HotSpot - Multiple Choice":
                        case "HotSpot - Multiple Response":
                        case "Connect the Points":
                        case "Drag and Drop":
                            if ((objItemNode.SelectSingleNode("presentation/material") != null) && (objItemNode.SelectSingleNode("presentation/material").HasChildNodes))
                            {
                                    strQuestionText = objItemNode.SelectSingleNode("presentation/material").ChildNodes[0].InnerText;
                            }
                            break;
                        case "Fill In Blanks Static":
                        case "Numeric":
                        case "Select a blank":
                            objPresentation = objItemNode.SelectSingleNode("presentation");
                            XmlNode Node = null;
                            for (intLoop = 0; intLoop <= objPresentation.ChildNodes.Count - 1; intLoop++)
                            {
                                Node = objPresentation.ChildNodes[intLoop];

                                // To fetch particular type of question information 
                                switch (objPresentation.ChildNodes[intLoop].Name)
                                {
                                    case "material":
                                        strQuestionText = strQuestionText + GetTextfromNode(ref Node);
                                        break;
                                    case "flow_mat":
                                        strQuestionText = strQuestionText + GetTextfromNode(ref Node);
                                        break;
                                    case "flow":
                                        strQuestionText = strQuestionText + GetTextfromNode(ref Node);
                                        break;
                                    case "response_str":
                                    case "response_num":
                                        objRender_Type = objPresentation.ChildNodes[intLoop].SelectNodes(".//render_fib");
                                        if (objRender_Type.Count > 0)
                                        {
                                            for (intRender_Type = 0; intRender_Type <= objRender_Type.Count - 1; intRender_Type++)
                                            {
                                                if (objRender_Type[intRender_Type].SelectNodes(".//response_label").Count > 0)
                                                {
                                                    objResponse_Label = objRender_Type[intRender_Type].SelectNodes(".//response_label");
                                                    // To fetch particular type of question information 
                                                    for (intResponse_Label = 0; intResponse_Label <= objResponse_Label.Count - 1; intResponse_Label++)
                                                    {
                                                        strQuestionText = string.Empty;
                                                        foreach (XmlNode objNode1 in objResponse_Label[intResponse_Label].ChildNodes)
                                                        {
                                                            switch (objNode1.Name)
                                                            {
                                                                case "material":
                                                                    strQuestionText = strQuestionText + GetTextfromNode(ref Node);
                                                                    break;
                                                                case "flow_mat":
                                                                    strQuestionText = strQuestionText + GetTextfromNode(ref Node);
                                                                    break;
                                                            }
                                                        }
                                                        strQuestionText = strQuestionText + " _____";
                                                    }
                                                }
                                                else
                                                {
                                                    strQuestionText = strQuestionText + " _____";
                                                }
                                            }
                                        }
                                        else
                                        {
                                            strQuestionText = strQuestionText + " _____";
                                        }
                                        break;
                                }
                            }
                            break;
                        case "Fill In Blanks Dynamic":
                        case "Entry List Dynamic":
                        case "Multiple Response Dynamic":
                        case "Multiple Choice Dynamic":
                        case "File Upload":
                            if ((objFullTestXMLNode.SelectSingleNode("presentation/material") != null) && (objFullTestXMLNode.SelectSingleNode("presentation/material").HasChildNodes))
                            {
                                    strQuestionText = objFullTestXMLNode.SelectSingleNode("presentation/material").ChildNodes[0].InnerText;
                            }
                            break;
                    }
                }
                return strQuestionText;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objPresentation = null;
                objRender_Type = null;
                objResponse_Label = null;
                strQuestionText = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get Question Text"></purpose>        
        /// <input name="objItemNode, objFullTestXMLNode"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetQuestionText2p0(XmlNode objItemNode, XmlNode objFullTestXMLNode)
        {
            string strQuestionText = string.Empty;
            XmlNode ItemNode = null;
            try
            {
                ItemNode = (objItemNode.SelectSingleNode("//item"));
                if (ItemNode.Attributes["itemType"] != null)
                {
                    // To fetch particular type of question information 
                    switch (ItemNode.Attributes["itemType"].Value)
                    {
                        case "Multiple Choice Static":
                        case "Multiple Response Static":
                        case "Likert Scale":
                        case "True / False":
                        case "Ranking":
                        case "Text Match":
                        case "Essay":
                        case "Matrix":
                        case "Pull Down List":
                        case "Matching":
                        case "Slider":
                        case "HotSpot - Multiple Choice":
                        case "HotSpot - Multiple Response":
                        case "Connect the Points":
                        case "Drag and Drop":
                        case "MultipleChoiceStatic":
                        case "MultipleResponseStatic":
                        case "LikertScale":
                        case "True/False":
                        case "TextMatch":
                        case "PullDownList":
                        case "HotSpot-MultipleChoice":
                        case "HotSpot-MultipleResponse":
                        case "ConnectthePoints":
                        case "DragandDrop":
                            if ((ItemNode.SelectSingleNode("//itemBody") != null) && (ItemNode.SelectSingleNode("//itemBody").HasChildNodes))
                            {
                                    strQuestionText = ItemNode.SelectSingleNode("//itemBody").ChildNodes[0].FirstChild.InnerText;
                            }
                            break;
                        case "Fill In Blanks Static":
                        case "Numeric":
                        case "Select a blank":
                        case "FillBlanksStatic":
                        case "Selectablank":
                        case "EntryListStatic":
                        case "Entry List Static":
                            if ((ItemNode.SelectSingleNode("//itemBody") != null) && (ItemNode.SelectSingleNode("//itemBody").HasChildNodes))
                            {
                                    strQuestionText = ItemNode.SelectSingleNode("//itemBody").ChildNodes[0].InnerText;
                            }
                            break;
                        case "Fill In Blanks Dynamic":
                        case "Entry List Dynamic":
                        case "Multiple Response Dynamic":
                        case "Multiple Choice Dynamic":
                        case "File Upload":
                        case "FillInBlanksDynamic":
                        case "EntryListDynamic":
                        case "MultipleResponseDynamic":
                        case "MultipleChoiceDynamic":
                        case "FileUpload":
                            if ((objFullTestXMLNode.SelectSingleNode("presentation/material") != null ) && (objFullTestXMLNode.SelectSingleNode("presentation/material").HasChildNodes))
                            {
                                    strQuestionText = objFullTestXMLNode.SelectSingleNode("presentation/material").ChildNodes[0].InnerText;  
                            }
                            break;
                    }
                }
                return strQuestionText;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                ItemNode = null;
                strQuestionText = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="Getting node value from particular node"></purpose>        
        /// <input name="objMat"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetTextfromNode(ref XmlNode objMat)
        {
            XmlNode objNode = null;
            try
            {
                objNode = objMat.SelectSingleNode(".//mattext");
                if ((objNode != null))
                {
                    return objNode.InnerText;
                }
                return string.Empty;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objNode = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get opton,choice and alloted marks for a question"></purpose>        
        /// <input name="objItemNode, IsMatrix"></input>
        /// <returns name="DataView"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetDataViewForResponse_Lids(XmlNode objItemNode, bool IsMatrix)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNodeList objResponseTypes = null;
            int intLoop = 0;
            try
            {
                objTable = new DataTable();
                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));

                objResponseTypes = objItemNode.SelectNodes("presentation/response_lid");
                for (intLoop = 0; intLoop <= objResponseTypes.Count - 1; intLoop++)
                {
                    //Iterating through each response_label node to fetch choice & score of indivdual question
                    foreach (XmlNode objNode1 in objResponseTypes[intLoop].SelectNodes("render_choice//response_label"))
                    {
                        objRow = objTable.NewRow();
                        if (IsMatrix)
                        {
                            if ((objResponseTypes[intLoop].SelectSingleNode("material") != null))
                            {
                                objRow["option"] = GetMaterials(objResponseTypes[intLoop].SelectSingleNode("material"));
                            }
                            else if ((objResponseTypes[intLoop].SelectSingleNode("flow_mat") != null))
                            {
                                if ((objResponseTypes[intLoop].SelectSingleNode("flow_mat").SelectSingleNode("material") != null))
                                {
                                    objRow["option"] = GetMaterials(objResponseTypes[intLoop].SelectSingleNode("flow_mat"));
                                }
                            }
                        }
                        else
                        {
                            objRow["option"] = string.Empty;
                        }
                        objRow["choice"] = GetStringIntheNode(objNode1);
                        objRow["score"] = GetScores(objItemNode, objNode1.Attributes["ident"].InnerText, "varequal", objResponseTypes[intLoop].Attributes["ident"].InnerText);
                        objTable.Rows.Add(objRow);
                    }
                }
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objResponseTypes = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="Getting individual question choice & score & binding to data table"></purpose>        
        /// <input name="objItemNode, IsMatrix"></input>
        /// <returns name="DataView"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetDataViewForResponse_Lids2p0(XmlNode objFullItem, bool IsMatrix)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNodeList objResponseTypes = null;
            XmlNode objNode1 = null;
            XmlNodeList objItemRes = null;
            int intLoop = 0;
            string[] ChoiceArr = null;
            char[] split = new char[1];
            split[0] = ',';

            try
            {
                objTable = new DataTable();
                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));
                objResponseTypes = objFullItem.SelectNodes("//itemBody");
                objNode1 = objResponseTypes[intLoop].SelectSingleNode("matchInteraction");
                objItemRes = objFullItem.SelectNodes("//responseDeclaration");

                for (intLoop = 0; intLoop <= objResponseTypes.Count - 1; intLoop++)
                {
                    objRow = objTable.NewRow();
                    if (IsMatrix != true)
                    {
                        objRow["option"] = string.Empty;
                    }
                }
                ChoiceArr = GetStringIntheNode2p0(objNode1, objItemRes).Split(split);
                for (int i = 0; i <= ChoiceArr.Length - 1; i++)
                {
                    objRow = objTable.NewRow();
                    objRow["choice"] = ChoiceArr[i];
                    objTable.Rows.Add(objRow);
                }
                objTable.DefaultView.RowFilter = "choice is not null";
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objResponseTypes = null;
                objNode1 = null;
                objItemRes = null;
                ChoiceArr = null;
                split = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get choice & score for entry list"></purpose>        
        /// <input name="objItemNode"></input>
        /// <returns name="DataView"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetDataViewForEntryList(XmlNode objItemNode)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNodeList objResponseTypes = null;
            int intInnerLoop = 0;
            XmlNodeList objRespCond = null;
            int intLoop = 0;
            try
            {
                objTable = new DataTable();
                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));
                objResponseTypes = objItemNode.SelectNodes("presentation/response_str");
                for (intLoop = 0; intLoop <= objResponseTypes.Count - 1; intLoop++)
                {
                    //Iterating through each response_label node to fetch choice & score
                    foreach (XmlNode objNode1 in objResponseTypes[intLoop].SelectNodes("render_fib//response_label"))
                    {
                        objRow = objTable.NewRow();
                        if ((objNode1.SelectSingleNode("material") != null))
                        {
                            objRow["option"] = GetMaterials(objNode1.SelectSingleNode("material"));
                        }
                        else if ((objNode1.SelectSingleNode("flow_mat") != null))
                        {
                            if ((objNode1.SelectSingleNode("flow_mat").SelectSingleNode("material") != null))
                            {
                                objRow["option"] = GetMaterials(objNode1.SelectSingleNode("flow_mat").SelectSingleNode("material"));
                            }
                            else
                            {
                                objRow["option"] = string.Empty;
                            }
                        }
                        else
                        {
                            objRow["option"] = string.Empty;
                        }
                        objRespCond = objItemNode.SelectNodes("resprocessing/respcondition");
                        if (objRespCond.Count > 0)
                        {
                            for (intInnerLoop = 0; intInnerLoop <= objRespCond.Count - 1; intInnerLoop++)
                            {
                                if ((objRespCond[intInnerLoop].SelectSingleNode("conditionvar/varequal") != null))
                                {
                                    if (objRespCond[intInnerLoop].SelectSingleNode("conditionvar/varequal").Attributes["respident"].InnerText == objNode1.Attributes["ident"].InnerText)
                                    {
                                        objRow["choice"] = objRespCond[intInnerLoop].SelectSingleNode("conditionvar/varequal").InnerText;
                                        objRow["score"] = objRespCond[intInnerLoop].SelectSingleNode("setvar").InnerText;
                                        break;
                                    }
                                }
                            }
                        }
                        objTable.Rows.Add(objRow);
                    }
                }
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objResponseTypes = null;
                objRespCond = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get choice & score for SelectBlank"></purpose>        
        /// <input name="objItemNode"></input>
        /// <returns name="DataView"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetDataViewForSelectBlank(XmlNode objItemNode)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNodeList objResponseTypes = null;
            int intLoop = 0;
            try
            {
                objTable = new DataTable();
                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));
                objResponseTypes = objItemNode.SelectNodes("presentation/response_str");
                for (intLoop = 0; intLoop <= objResponseTypes.Count - 1; intLoop++)
                {
                    //Iterating through each response_label node to fetch choice & score
                    foreach (XmlNode objNode1 in objResponseTypes[intLoop].SelectNodes("render_choice//response_label"))
                    {
                        objRow = objTable.NewRow();
                        objRow["option"] = string.Empty;
                        objRow["choice"] = GetStringIntheNode(objNode1);
                        objRow["score"] = GetScores(objItemNode, objNode1.InnerText, "varequal", objResponseTypes[intLoop].Attributes["ident"].Value);
                        objTable.Rows.Add(objRow);
                    }
                }
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objResponseTypes = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get choice & score for Response_Strs"></purpose>        
        /// <input name="objItemNode"></input>
        /// <returns name="DataView"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetDataViewForResponse_Strs(XmlNode objItemNode)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNodeList objTempNodeList = null;
            int intLoop = 0;
            StringBuilder strTemp = new StringBuilder();
            try
            {
                objTable = new DataTable();
                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));

                //Iterating through each respcondition node to fetch choice & score
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("resprocessing/respcondition"))
                {
                    objTempNodeList = objNode1.SelectNodes("conditionvar/varequal");
                    if (objTempNodeList.Count > 0)
                    {
                        objRow = objTable.NewRow();
                        objRow["option"] = "";
                        for (intLoop = 0; intLoop <= objTempNodeList.Count - 1; intLoop++)
                        {
                            if (strTemp.ToString().Length > 0)
                            {
                                strTemp.Append(",&nbsp;").Append(objTempNodeList[intLoop].InnerText);
                            }
                            else
                            {
                                strTemp.Append(objTempNodeList[intLoop].InnerText);
                            }
                        }
                        objRow["choice"] = strTemp.ToString();
                        objRow["score"] = GetScoreFromRespNode(objNode1);
                        objTable.Rows.Add(objRow);
                        strTemp.Length = 0;
                    }
                    objTempNodeList = objNode1.SelectNodes("conditionvar/or/varequal");
                    if (objTempNodeList.Count > 0)
                    {
                        objRow = objTable.NewRow();
                        objRow["option"] = "";
                        for (intLoop = 0; intLoop <= objTempNodeList.Count - 1; intLoop++)
                        {
                            if (strTemp.Length > 0)
                            {
                                strTemp.Append(",&nbsp;").Append(objTempNodeList[intLoop].InnerText);
                            }
                            else
                            {
                                strTemp.Append(objTempNodeList[intLoop].InnerText);
                            }
                        }
                        objRow["choice"] = strTemp;
                        objRow["score"] = GetScoreFromRespNode(objNode1);
                        objTable.Rows.Add(objRow);
                        strTemp.Length = 0;
                    }
                }
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objTempNodeList = null;
                strTemp = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get choice & score for Fill In Blanks Static,Fill In Blanks Dynamic,Numeric"></purpose>        
        /// <input name="objItemNode"></input>
        /// <returns name="DataView"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetDataViewForResponse_Strs2p0(XmlNode objItemNode)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNodeList objTempNodeList = null;
            int intLoop = 0;
            StringBuilder strTemp = new StringBuilder();
            char[] split = new char[1];
            split[0] = ',';
            try
            {
                objTable = new DataTable();
                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));

                //Iterating through each respcondition node to fetch choice & score
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("//itemResult"))
                {
                    objTempNodeList = objNode1.SelectNodes("correctAnswer/answer");
                    if (objTempNodeList.Count > 0)
                    {
                        objRow = objTable.NewRow();
                        objRow["option"] = "";
                        for (intLoop = 0; intLoop <= objTempNodeList.Count - 1; intLoop++)
                        {
                            if (strTemp.ToString().Length > 0)
                            {

                                strTemp.Append(',').Append(objTempNodeList[intLoop].InnerText);
                            }
                            else
                            {
                                strTemp.Append(objTempNodeList[intLoop].InnerText);
                            }
                        }
                        string[] strChoice = strTemp.ToString().Split(split);
                        for (int i = 0; i <= strChoice.Length - 1; i++)
                        {
                            objRow = objTable.NewRow();
                            objRow["choice"] = strChoice[i];
                            objTable.Rows.Add(objRow);
                        }
                    }
                }
                objTable.DefaultView.RowFilter = "choice is not null";
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objTempNodeList = null;
                strTemp = null;
                split = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get score from response node "></purpose>        
        /// <input name="objNode"></input>
        /// <returns name="double"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private double GetScoreFromRespNode(XmlNode objNode)
        {
            try
            {
                if ((objNode.SelectSingleNode("setvar") != null))
                {
                    if (objNode.SelectSingleNode("setvar").InnerText.Length > 0)
                    {
                        return System.Convert.ToDouble(objNode.SelectSingleNode("setvar").InnerText);
                    }
                    else
                    {
                        return 0.0;
                    }
                }
                else
                {
                    return 0.0;
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return 0;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get size and applet details for Slider"></purpose>        
        /// <input name="objItemNode,objResultItem"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetContentForSlider(XmlNode objItemNode, XmlNode objResultItem)
        {
            XmlNode objResponse = null;
            XmlNode objNode = null;
            System.Text.StringBuilder strResult = new System.Text.StringBuilder(); 
            string strIdent = string.Empty;
            string strUserAnswer = string.Empty;
            int LowerBound = 0;
            int UpperBound = 0;
            int Step = 0;
            int AppletLength = 0;

            try
            {
                if ((objResultItem.SelectSingleNode("response/response_value") != null))
                {
                    strUserAnswer = objResultItem.SelectSingleNode("response/response_value").InnerText;
                }
                if (string.IsNullOrEmpty(strUserAnswer.Trim()))
                {
                    objNode = objItemNode.SelectSingleNode("//response_lid/render_slider");
                    if ((objNode.Attributes["startval"] != null))
                    {
                        strUserAnswer = objNode.Attributes["startval"].InnerText.Trim();
                    }
                    else
                    {
                        strUserAnswer = "1";
                    }
                }
                else
                {
                    strUserAnswer = strUserAnswer.Trim();
                }
                objResponse = objItemNode.SelectSingleNode("//response_lid");
                if ((objResponse != null))
                {
                    objNode = objResponse.SelectSingleNode("render_slider");
                    if ((objNode != null))
                    {
                        strResult.Append("<applet");
                        strResult.Append(" code=\"ExcelSlider.class\"");
                        strResult.Append(" codebase=\"");
                        strIdent = objResponse.Attributes["ident"].InnerText;
                        strResult.Append(" name=\"").Append(strIdent).Append("\"");
                        strResult.Append(" id=\"").Append(strIdent).Append("\"");

                        if (objNode.Attributes["lowerbound"] != null)
                            LowerBound = Convert.ToInt32(objNode.Attributes["lowerbound"].Value);
                        if (objNode.Attributes["upperbound"] != null)
                            UpperBound = Convert.ToInt32(objNode.Attributes["upperbound"].Value);
                        if (objNode.Attributes["step"] != null)
                            Step = Convert.ToInt32(objNode.Attributes["step"].Value);

                        if (Step > 0)
                            AppletLength = (((UpperBound - LowerBound) + 3) / Step) * 50;
                        else
                            AppletLength = 200;

                        if (objNode.Attributes["orientation"] != null)
                        {
                            if (objNode.Attributes["orientation"].Value == "Horizontal")
                            {
                                if (objNode.Attributes["height"] != null)
                                {
                                    if (!string.IsNullOrEmpty(objNode.Attributes["height"].Value))// != "")
                                        strResult.Append(" height=\"").Append(objNode.Attributes["height"].InnerText).Append("\"");
                                    else
                                        strResult.Append(" height=\"").Append("50").Append("\"");
                                }
                                else
                                {
                                    strResult.Append(" height=\"").Append("50").Append("\"");
                                }

                                if (objNode.Attributes["width"] != null)
                                {
                                    if (!string.IsNullOrEmpty(objNode.Attributes["width"].Value))// != "")
                                        strResult.Append(" width=\"").Append(objNode.Attributes["width"].InnerText).Append("\" >");
                                    else
                                        strResult.Append(" width=\"").Append(AppletLength.ToString()).Append("\" >");
                                }
                                else
                                {
                                    strResult.Append(" width=\"").Append(AppletLength.ToString()).Append("\" >");
                                }
                            }
                            else
                            {
                                if (objNode.Attributes["height"] != null)
                                {
                                    if (!string.IsNullOrEmpty(objNode.Attributes["height"].Value))// != "")
                                        strResult.Append(" height=\"").Append(objNode.Attributes["height"].InnerText).Append("\"");
                                    else
                                        strResult.Append(" height=\"").Append(AppletLength.ToString()).Append("\"");
                                }
                                else
                                {
                                    strResult.Append(" height=\"").Append(AppletLength.ToString()).Append("\"");
                                }

                                if (objNode.Attributes["width"] != null)
                                {
                                    if (!string.IsNullOrEmpty(objNode.Attributes["width"].Value))//!= "")
                                        strResult.Append(" width=\"").Append(objNode.Attributes["width"].InnerText).Append("\" >");
                                    else
                                        strResult.Append(" width=\"").Append("50").Append("\" >");
                                }
                                else
                                {
                                    strResult.Append(" width=\"").Append("50\"").Append("\" >");
                                }
                            }
                        }

                        if ((objNode.Attributes["lowerbound"] != null))
                        {
                            strResult.Append("<PARAM name=\"minValue\" value=\"").Append(objNode.Attributes["lowerbound"].InnerText).Append("\" />");
                        }
                        if ((objNode.Attributes["upperbound"] != null))
                        {
                            strResult.Append("<PARAM name=\"maxValue\" value=\"").Append(objNode.Attributes["upperbound"].InnerText).Append("\" />");
                        }
                        if ((objNode.Attributes["step"] != null))
                        {
                            strResult.Append("<PARAM name=\"incrValue\" value=\"").Append(objNode.Attributes["step"].InnerText).Append("\" />");
                        }
                        else
                        {
                            strResult.Append("<PARAM name=\"incrValue\" value=\"1\" />");
                        }
                        strResult.Append("<PARAM name=\"initValue\" value=\"").Append(strUserAnswer).Append("\" />");
                        if ((objNode.Attributes["orientation"] != null))
                        {
                            strResult.Append("<PARAM name=\"sliderPos\" value=\"").Append(objNode.Attributes["orientation"].InnerText).Append("\" />");
                        }
                        else
                        {
                            strResult.Append("<PARAM name=\"sliderPos\" value=\"Horizontal\" />");
                        }
                        if ((objItemNode.SelectSingleNode("presentation/qticomment") != null))
                        {
                            string strTemp;
                            strTemp = objItemNode.SelectSingleNode("presentation/qticomment").InnerText;
                            strTemp = strTemp.Replace(strTemp.Substring(0, strTemp.IndexOf(":") + 1), "");
                            if (strTemp.Length > 0)
                            {
                                strResult.Append("<PARAM name=\"ForeColor\" value=\"").Append(strTemp).Append("\" />");
                            }
                            else
                            {
                                strResult.Append("<PARAM name=\"ForeColor\" value=\"a9a9a9\" />");
                            }
                        }
                        else
                        {
                            strResult.Append("<PARAM name=\"ForeColor\" value=\"a9a9a9\" />");
                        }
                        strResult.Append("</applet>");
                        strResult.Append("<table border=\"0\" cellpadding=\"0\" cellspacing=\"10\"><tr><td>");
                        strResult.Append("<span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(GetCorrectAnswersForSlider(objItemNode, strIdent)).Append("');this.style.color='#800080';\"><b>Correct  answer</b></span></td>");
                        strResult.Append("<td><span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(strUserAnswer).Append("');this.style.color='#800080';\"> <b>Your answer</b></span></td>");
                        strResult.Append("</tr></table>");
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                strResult = null;
                objResponse = null;
                objNode = null;
                strResult = null;
                strIdent = null;
                strUserAnswer = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for Slider"></purpose>        
        /// <input name="objItemNode,strId"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetCorrectAnswersForSlider(XmlNode objItemNode, string strId)
        {
            string strResult = string.Empty;
            int intLoop = 0;
            double sngScore = 0;
            double sngNewScore = 0;

            XmlNode objNode = null;
            XmlNodeList objTempNodeList = null;
            try
            {
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("resprocessing/respcondition"))
                {
                    objTempNodeList = objNode1.SelectNodes("conditionvar/varequal");
                    if (objTempNodeList.Count > 0)
                    {
                        for (intLoop = 0; intLoop <= objTempNodeList.Count - 1; intLoop++)
                        {
                            if (objTempNodeList[intLoop].Attributes["respident"].InnerText == strId)
                            {
                                sngNewScore = GetScoreFromRespNode(objNode1);
                                if (sngNewScore > sngScore)
                                {
                                    strResult = objTempNodeList[intLoop].InnerText;
                                    sngScore = sngNewScore;
                                }
                            }
                        }
                    }
                }
                objNode = objItemNode.SelectSingleNode("//response_label[@ident='" + strResult + "']");
                if (objNode == null)
                {
                    return string.Empty;
                }
                else
                {
                    return objNode.InnerText;
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objNode = null;
                objTempNodeList = null;
                strResult = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get content for HotSpot and Multiple choice questions"></purpose>        
        /// <input name="objItemNode,objResultItem"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetContentForHotSpotMC(XmlNode objItemNode, XmlNode objResultItem)
        {
            XmlNode objResponse = null;
            XmlNode objNode = null;
            XmlNode objTempNode = null;
            XmlNodeList objNodeList = null;
            int intInnerLoop = 0;
            System.Text.StringBuilder strResult = new System.Text.StringBuilder();
            string strIdent = string.Empty;
            string strUserAnswer = string.Empty;
            StringBuilder strX = new StringBuilder();
            StringBuilder strY = new StringBuilder();

            try
            {
                if ((objResultItem.SelectSingleNode("response/response_value") != null))
                {
                    strUserAnswer = objResultItem.SelectSingleNode("response/response_value").InnerText;
                }
                if (string.IsNullOrEmpty(strUserAnswer))
                {
                    if ((objNode != null && objNode.Attributes["startval"] != null))
                    {
                        strUserAnswer = objNode.Attributes["startval"].InnerText.Trim();
                    }
                    else
                    {
                        strUserAnswer = "1";
                    }
                }
                else
                {
                    strUserAnswer = strUserAnswer.Trim();
                }
                objResponse = objItemNode.SelectSingleNode("//response_lid");
                if ((objResponse != null))
                {
                    objNode = objResponse.SelectSingleNode("render_hotspot");
                    if ((objNode != null))
                    {
                        strResult.Append("<applet archive=\"HotSpotRadio.jar\" ");
                        strResult.Append(" code=\"HotSpotRadio.class\"");
                        strResult.Append(" codebase=\"");
                        strIdent = objResponse.Attributes["ident"].InnerText;
                        strResult.Append(" name=\"").Append(strIdent).Append("\"");
                        strResult.Append(" id=\"").Append(strIdent).Append("\"");

                        objTempNode = objNode.SelectSingleNode("material/matimage");
                        if ((objTempNode != null))
                        {
                            if ((objTempNode.Attributes["height"] != null))
                            {
                                strResult.Append(" height=\"").Append(objTempNode.Attributes["height"].InnerText).Append("\"");
                            }
                            if ((objTempNode.Attributes["width"] != null))
                            {
                                strResult.Append(" width=\"").Append(objTempNode.Attributes["width"].InnerText).Append("\" >");
                            }
                            if ((objTempNode.Attributes["uri"] != null))
                            {
                                strResult.Append("<PARAM name=\"imgback\" value=\"").Append(objTempNode.Attributes["uri"].InnerText).Append("\" />");
                            }
                        }
                        objNodeList = objResponse.SelectNodes("//response_label");
                        for (intInnerLoop = 0; intInnerLoop <= objNodeList.Count - 1; intInnerLoop++)
                        {
                            if (string.IsNullOrEmpty(strX.ToString()))
                            {
                                strX.Append(objNodeList[intInnerLoop].InnerText.Split(',')[0]);
                            }
                            else
                            {
                                strX.Append(",").Append(objNodeList[intInnerLoop].InnerText.Split(',')[0]);
                            }
                            if (string.Compare(strY.ToString(), "", true) == 0)
                            {
                                strY.Append(objNodeList[intInnerLoop].InnerText.Split(',')[1]);
                            }
                            else
                            {
                                strY.Append(",").Append(objNodeList[intInnerLoop].InnerText.Split(',')[1]);
                            }
                        }
                        strResult.Append("<PARAM name=\"CorrectValueleft\" value=\"").Append(strX).Append("\" />");
                        strResult.Append("<PARAM name=\"CorrectValuetop\" value=\"").Append(strY).Append("\" />");
                        strResult.Append("<PARAM name=\"ForeColor\" value=\"ffffff\" />");
                        strResult.Append("<PARAM name=\"Enabled\" value=\"No\" />");
                        strResult.Append("<PARAM name=\"HintArray\" value=\"1,2,3\" />");
                        strResult.Append("</applet>");
                        strResult.Append("<table border=\"0\" cellpadding=\"0\" cellspacing=\"10\"><tr><td>");
                        strResult.Append("<span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(GetCorrectAnswersForHotSpotMC(objItemNode, strIdent)).Append("');this.style.color='#800080';\"><b>Correct  answer</b></span></td>");
                        strResult.Append("<td><span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(strUserAnswer).Append("');this.style.color='#800080';\"> <b>Your answer</b></span></td>");
                        strResult.Append("</tr></table>");
                        
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                strResult = null;
                objResponse = null;
                objNode = null;
                objTempNode = null;
                objNodeList = null;
                strX = null;
                strY = null;
                strIdent = null;
                strUserAnswer = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for HotSpot and Multiple choice questions"></purpose>        
        /// <input name="objItemNode,strId"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetCorrectAnswersForHotSpotMC(XmlNode objItemNode, string strId)
        {
            string strResult = string.Empty;
            int intLoop = 0;
            double sngScore = 0;
            double sngNewScore = 0;

            XmlNodeList objTempNodeList = null;
            try
            {
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("resprocessing/respcondition"))
                {
                    objTempNodeList = objNode1.SelectNodes("conditionvar/varequal");
                    if (objTempNodeList.Count > 0)
                    {
                        for (intLoop = 0; intLoop <= objTempNodeList.Count - 1; intLoop++)
                        {
                            if (objTempNodeList[intLoop].Attributes["respident"].InnerText == strId)
                            {
                                sngNewScore = GetScoreFromRespNode(objNode1);
                                if (sngNewScore > sngScore)
                                {
                                    strResult = objTempNodeList[intLoop].InnerText;
                                    sngScore = sngNewScore;
                                }
                            }
                        }
                    }
                }
                return strResult;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objTempNodeList = null;
                strResult = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get contents for HotSpot and Multiple response questions"></purpose>        
        /// <input name="objItemNode,objResultItem"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetContentForHotSpotMR(XmlNode objItemNode, XmlNode objResultItem)
        {
            XmlNode objResponse = null;
            XmlNode objNode = null;
            XmlNode objTempNode = null;
            XmlNodeList objNodeList = null;
            int intInnerLoop = 0;
            System.Text.StringBuilder strResult = new System.Text.StringBuilder();
            string strIdent = string.Empty;
            string strUserAnswer = string.Empty;

            try
            {
                objNodeList = objResultItem.SelectNodes("response/response_value");
                for (intInnerLoop = 0; intInnerLoop <= objNodeList.Count - 1; intInnerLoop++)
                {
                    if (!string.IsNullOrEmpty(objNodeList[intInnerLoop].InnerText.Trim()))
                    {
                        if (string.IsNullOrEmpty(strUserAnswer))
                        {
                            strUserAnswer = objNodeList[intInnerLoop].InnerText.Trim();
                        }
                        else
                        {
                            strUserAnswer = strUserAnswer + ";" + objNodeList[intInnerLoop].InnerText.Trim();
                        }
                    }
                }
                objResponse = objItemNode.SelectSingleNode("//response_xy");
                if ((objResponse != null))
                {
                    objNode = objResponse.SelectSingleNode("render_hotspot");
                    if ((objNode != null))
                    {
                        strResult.Append("<applet archive=\"HotSpotUser.jar\" ");
                        strResult.Append(" code=\"HotSpotUser.class\"");
                        strResult.Append(" codebase=\"");
                        strIdent = objResponse.Attributes["ident"].InnerText;
                        strResult.Append(" name=\"").Append(strIdent).Append("\"");
                        strResult.Append(" id=\"").Append(strIdent).Append("\"");

                        objTempNode = objNode.SelectSingleNode("material/matimage");
                        if ((objTempNode != null))
                        {
                            if ((objTempNode.Attributes["height"] != null))
                            {
                                strResult.Append(" height=\"").Append(objTempNode.Attributes["height"].InnerText).Append("\"");
                            }
                            if ((objTempNode.Attributes["width"] != null))
                            {
                                strResult.Append(" width=\"").Append(objTempNode.Attributes["width"].InnerText).Append("\" >");
                            }
                            if ((objTempNode.Attributes["uri"] != null))
                            {
                                strResult.Append("<PARAM name=\"imgback\" value=\"").Append(objTempNode.Attributes["uri"].InnerText).Append("\" />");
                            }
                        }
                        strResult.Append("<PARAM name=\"BlockNo\" value=\"").Append(objResponse.SelectNodes("//response_label").Count).Append("\" />");
                        if ((objItemNode.SelectSingleNode("presentation/qticomment") != null))
                        {
                            string strTemp = objItemNode.SelectSingleNode("presentation/qticomment").InnerText;
                            if (strTemp.Length > 0)
                            {
                                strResult.Append("<PARAM name=\"ForeColor\" value=\"").Append(strTemp).Append("\" />");
                            }
                            else
                            {
                                strResult.Append("<PARAM name=\"ForeColor\" value=\"ffffff\" />");
                            }
                        }
                        else
                        {
                            strResult.Append("<PARAM name=\"ForeColor\" value=\"ffffff\" />");
                        }
                        strResult.Append("<PARAM name=\"TypeMarker\" value=\"square\" />");
                        strResult.Append("</applet>");
                        strResult.Append("<table border=\"0\" cellpadding=\"0\" cellspacing=\"10\"><tr><td>");
                        strResult.Append("<span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(GetCorrectAnswersForHotSpotMR(objItemNode)).Append("');this.style.color='#800080';\"><b>Correct  answer</b></span></td>");
                        strResult.Append("<td><span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(strUserAnswer).Append("');this.style.color='#800080';\"> <b>Your answer</b></span></td>");
                        strResult.Append("</tr></table>");

                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                strResult = null;
                objResponse = null;
                objNode = null;
                objTempNode = null;
                objNodeList = null;
                strIdent = null;
                strUserAnswer = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for HotSpot and Multiple response questions"></purpose>        
        /// <input name="objItemNode,strId"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetCorrectAnswersForHotSpotMR(XmlNode objItemNode)
        {
            string strResult = string.Empty;
            int intLoop = 0;
            string strTemp = string.Empty;
            string[] strArray = null;

            XmlNodeList objTempNodeList = null;
            try
            {
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("resprocessing/respcondition[@title!='Incorrect']"))
                {
                    objTempNodeList = objNode1.SelectNodes("conditionvar/varinside");
                    if (objTempNodeList.Count > 0)
                    {
                        for (intLoop = 0; intLoop <= objTempNodeList.Count - 1; intLoop++)
                        {
                            strTemp = objTempNodeList[intLoop].InnerText;
                            strArray = strTemp.Split(',');
                            if (string.IsNullOrEmpty(strResult))
                            {
                                strResult = (System.Convert.ToDouble(strArray[0]) + (int)Math.Abs(System.Convert.ToDouble(strArray[2]) - System.Convert.ToDouble(strArray[0])) / 2 + "," + System.Convert.ToDouble(strArray[1]) + (int)Math.Abs(System.Convert.ToDouble(strArray[3]) - System.Convert.ToDouble(strArray[1])) / 2).ToString();
                            }
                            else
                            {
                                strResult = strResult + ";" + (System.Convert.ToDouble(strArray[0]) + (int)Math.Abs(System.Convert.ToDouble(strArray[2]) - System.Convert.ToDouble(strArray[0])) / 2 + "," + System.Convert.ToDouble(strArray[1]) + (int)Math.Abs(System.Convert.ToDouble(strArray[3]) - System.Convert.ToDouble(strArray[1])) / 2);
                            }
                        }
                    }
                }
                return strResult;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objTempNodeList = null;
                strResult = null;
                strTemp = null;
                strArray = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for HotSpot and Multiple response questions"></purpose>        
        /// <input name="objItemNode,objResultItem"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetContentForConnectThePoints(XmlNode objItemNode, XmlNode objResultItem)
        {
            XmlNode objResponse = null;
            XmlNode objNode = null;
            XmlNode objTempNode = null;
            XmlNodeList objNodeList = null;

            System.Text.StringBuilder strResult = new System.Text.StringBuilder();
            StringBuilder strUserAnswer = new StringBuilder();
            StringBuilder strX = new StringBuilder();
            StringBuilder strY = new StringBuilder();

            string strIdent = string.Empty;
            string strTemp = string.Empty;
            int intInnerLoop = 0;

            try
            {
                objNodeList = objResultItem.SelectNodes("response/response_value");
                for (intInnerLoop = 0; intInnerLoop <= objNodeList.Count - 1; intInnerLoop++)
                {
                    if (!string.IsNullOrEmpty(objNodeList[intInnerLoop].InnerText.Trim()))
                    {
                        strTemp = objNodeList[intInnerLoop].InnerText.Trim();
                        if (string.IsNullOrEmpty(strUserAnswer.ToString()))
                        {
                            strUserAnswer.Append(strTemp);
                        }
                        else
                        {
                            strUserAnswer.Append(";").Append(strTemp);
                        }
                    }
                }
                objResponse = objItemNode.SelectSingleNode("//response_xy");
                if ((objResponse != null))
                {
                    objNode = objResponse.SelectSingleNode("render_hotspot");
                    if ((objNode != null))
                    {
                        strResult.Append("<applet archive=\"ConnectPointsUser.jar\" ");
                        strResult.Append(" code=\"ConnectPointsUser.class\"");
                        strResult.Append(" codebase=\"");
                        strIdent = objResponse.Attributes["ident"].InnerText;
                        strResult.Append(" name=\"").Append(strIdent).Append("\"");
                        strResult.Append(" id=\"").Append(strIdent).Append("\"");

                        objTempNode = objNode.SelectSingleNode("material/matimage");
                        if ((objTempNode != null))
                        {
                            if ((objTempNode.Attributes["height"] != null))
                            {
                                strResult.Append(" height=\"").Append(objTempNode.Attributes["height"].InnerText).Append("\"");
                            }
                            if ((objTempNode.Attributes["width"] != null))
                            {
                                strResult.Append(" width=\"").Append(objTempNode.Attributes["width"].InnerText).Append("\" >");
                            }
                            if ((objTempNode.Attributes["uri"] != null))
                            {
                                strResult.Append("<PARAM name=\"imgback\" value=\"").Append(objTempNode.Attributes["uri"].InnerText).Append("\" />");
                            }
                        }
                        objNodeList = objResponse.SelectNodes("//response_label");
                        for (intInnerLoop = 0; intInnerLoop <= objNodeList.Count - 1; intInnerLoop++)
                        {
                            if (string.IsNullOrEmpty(strX.ToString()))
                            {
                                strX.Append(objNodeList[intInnerLoop].InnerText.Split(',')[0]);
                            }
                            else
                            {
                                strX.Append(",").Append(objNodeList[intInnerLoop].InnerText.Split(',')[0]);
                            }
                            if (string.IsNullOrEmpty(strY.ToString()))
                            {
                                strY.Append(objNodeList[intInnerLoop].InnerText.Split(',')[1]);
                            }
                            else
                            {
                                strY.Append(",").Append(objNodeList[intInnerLoop].InnerText.Split(',')[1]);
                            }
                        }
                        strResult.Append("<PARAM name=\"topPos\" value=\"").Append(strY).Append("\" />");
                        strResult.Append("<PARAM name=\"leftPos\" value=\"").Append(strX).Append("\" />");
                        strResult.Append("<PARAM name=\"BlockNo\" value=\"").Append(objResponse.SelectNodes("resprocessing/respcondition").Count).Append("\" />");
                        if ((objItemNode.SelectSingleNode("presentation/qticomment") != null))
                        {
                            strTemp = objItemNode.SelectSingleNode("presentation/qticomment").InnerText;
                            if (strTemp.Length > 0)
                            {
                                strResult.Append("<PARAM name=\"PointColor\" value=\"").Append(strTemp.Split(':')[0]).Append("\" />");
                                strResult.Append("<PARAM name=\"LineColor\" value=\"").Append(strTemp.Split(':')[1]).Append("\" />");
                            }
                            else
                            {
                                strResult.Append("<PARAM name=\"PointColor\" value=\"000000\" />");
                                strResult.Append("<PARAM name=\"LineColor\" value=\"000000\" />");
                            }
                        }
                        else
                        {
                            strResult.Append("<PARAM name=\"PointColor\" value=\"000000\" />");
                            strResult.Append("<PARAM name=\"LineColor\" value=\"000000\" />");
                        }

                        string[] CorAns = GetCorrectAnswersForConnectThePoints(objItemNode).Split(';');
                        string[] Anwrs = CorAns[0].Split(',');
                        int NoOfPnts = Anwrs.Length;

                        if (strUserAnswer.ToString() == "NA" || strUserAnswer == null || string.Compare(strUserAnswer.ToString(), string.Empty, true) == 0)
                        {
                            strUserAnswer.Replace("NA", "");
                            for (int i = 0; i < NoOfPnts; i++)
                            {
                                if (string.Compare(strUserAnswer.ToString(), string.Empty, true) == 0)
                                {
                                    strUserAnswer.Append("0");
                                }
                                else
                                {
                                    strUserAnswer.Append(",").Append(strUserAnswer).Append("0");
                                }
                            }
                        }

                        strResult.Append("</applet>");
                        strResult.Append("<table border=\"0\" cellpadding=\"0\" cellspacing=\"10\"><tr><td>");
                        strResult.Append("<span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(GetCorrectAnswersForConnectThePoints(objItemNode)).Append("');this.style.color='#800080';\"><b>Correct  answer</b></span></td>");
                        strResult.Append("<td><span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(strUserAnswer).Append("');this.style.color='#800080';\"> <b>Your answer</b></span></td>");
                        strResult.Append("</tr></table>");
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                strResult = null;
                objResponse = null;
                objNode = null;
                objTempNode = null;
                objNodeList = null;
                strUserAnswer = null;
                strX = null;
                strY = null;
                strIdent = null;
                strTemp = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for Connect the point questions"></purpose>        
        /// <input name="objItemNode,strId"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetCorrectAnswersForConnectThePoints(XmlNode objItemNode)
        {
            string strResult = string.Empty;
            string[] strArray1 = null;
            string[] strArray2 = null;
            XmlNodeList objTempNodeList = null;
            try
            {
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("resprocessing/respcondition"))
                {
                    objTempNodeList = objNode1.SelectNodes("conditionvar/and/varinside");
                    strArray1 = objTempNodeList[0].InnerText.Split(',');
                    strArray2 = objTempNodeList[1].InnerText.Split(',');
                    if (string.IsNullOrEmpty(strResult))
                    {
                        strResult = strArray1[1] + "," + strArray1[0] + "," + strArray2[1] + "," + strArray2[0];
                    }
                    else
                    {
                        strResult = strResult + ";" + strArray1[1] + "," + strArray1[0] + "," + strArray2[1] + "," + strArray2[0];
                    }
                }
                return strResult;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objTempNodeList = null;
                strResult = null;
                strArray1 = null;
                strArray2 = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get  for Drag and Drop questions"></purpose>        
        /// <input name="objItemNode,objResultItem"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetContentForDragnDrop(XmlNode objItemNode, XmlNode objResultItem)
        {
            XmlNode objResponse = null;
            XmlNode objNode = null;
            XmlNode objTempNode = null;
            XmlNodeList objNodeList = null;
            int intInnerLoop = 0;
            System.Text.StringBuilder strResult = new System.Text.StringBuilder();
            string strIdent = string.Empty;
            StringBuilder strUserAnswer = new StringBuilder();
            StringBuilder strTemp = new StringBuilder();

            try
            {
                objNodeList = objResultItem.SelectNodes("response/response_value");
                for (intInnerLoop = 0; intInnerLoop <= objNodeList.Count - 1; intInnerLoop++)
                {
                    if ((objNodeList[intInnerLoop].Attributes["ident"] != null))
                    {
                        if (!string.IsNullOrEmpty(objNodeList[intInnerLoop].InnerText.Trim()))
                        {
                            strTemp.Length = 0;
                            strTemp.Append(objNodeList[intInnerLoop].Attributes["ident"].InnerText).Append(",").Append(objNodeList[intInnerLoop].InnerText.Trim());
                            if (string.IsNullOrEmpty(strUserAnswer.ToString()))
                            {
                                strUserAnswer.Append(strTemp);
                            }
                            else
                            {
                                strUserAnswer.Append(";").Append(strTemp);
                            }
                        }
                    }
                }
                objResponse = objItemNode.SelectSingleNode("//response_xy");
                if ((objResponse != null))
                {
                    objNode = objResponse.SelectSingleNode("render_hotspot");
                    if ((objNode != null))
                    {
                        strResult.Append("<applet archive=\"DragDrop.jar\" ");
                        strResult.Append(" code=\"DragDrop.class\"");
                        strResult.Append(" codebase=\"");
                        strIdent = objResponse.Attributes["ident"].InnerText;
                        strResult.Append(" name=\"").Append(strIdent).Append("\"");
                        strResult.Append(" id=\"").Append(strIdent).Append("\"");

                        objTempNode = objNode.SelectSingleNode("material/matimage");
                        if ((objTempNode.Attributes["height"] != null))
                        {
                            strResult.Append(" height=\"").Append(objTempNode.Attributes["height"].InnerText).Append("\"");
                        }
                        if ((objTempNode.Attributes["width"] != null))
                        {
                            strResult.Append(" width=\"").Append(objTempNode.Attributes["width"].InnerText).Append("\" >");
                        }
                        if ((objTempNode.Attributes["uri"] != null))
                        {
                            strResult.Append("<PARAM name=\"imgback\" value=\"").Append(objTempNode.Attributes["uri"].InnerText).Append("\" />");
                        }
                        objNodeList = objNode.SelectNodes("response_label/material/matimage");
                        strTemp.Length = 0;
                        for (intInnerLoop = 0; intInnerLoop <= objNodeList.Count - 1; intInnerLoop++)
                        {
                            if (string.Compare(strTemp.ToString(), "", true) == 0)
                            {
                                strTemp.Length = 0;
                                strTemp.Append(objNodeList[intInnerLoop].Attributes["uri"].InnerText);
                            }
                            else
                            {
                                strTemp.Append(",").Append(objNodeList[intInnerLoop].Attributes["uri"].InnerText);
                            }
                        }
                        strResult.Append("<PARAM name=\"img\" value=\"").Append(strTemp).Append("\" />");
                        strResult.Append("<PARAM name=\"ForeColor\" value=\"9FF000\" />");
                        strResult.Append("<PARAM name=\"PosX\" value=\"0\" />");
                        strResult.Append("<PARAM name=\"PosY\" value=\"0\" />");
                        strResult.Append("<PARAM name=\"Enabled\" value=\"No\" />");
                        strResult.Append("<PARAM name=\"HintArray\" value=\"Drag and Drop\" />");
                        strResult.Append("</applet>");
                        strResult.Append("<table border=\"0\" cellpadding=\"0\" cellspacing=\"10\"><tr><td>");
                        strResult.Append("<span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(GetCorrectAnswersForDragnDrop(objItemNode)).Append("');this.style.color='#800080';\"><b>Correct  answer</b></span></td>");
                        strResult.Append("<td><span style=\"CURSOR: pointer; COLOR: blue; TEXT-DECORATION: underline\" onclick=\"document.applets.item('").Append(strIdent).Append("').setParams('").Append(strUserAnswer).Append("');this.style.color='#800080';\"> <b>Your answer</b></span></td>");
                        strResult.Append("</tr></table>");
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                strResult = null;
                objResponse = null;
                objNode = null;
                objTempNode = null;
                objNodeList = null;
                strUserAnswer = null;
                strTemp = null;
                strIdent = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for Connect the point questions"></purpose>        
        /// <input name="objItemNode,strId"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetCorrectAnswersForDragnDrop(XmlNode objItemNode)
        {
            StringBuilder strResult = new StringBuilder();
            string strTemp = string.Empty;
            XmlNode objTempNode = null;
            try
            {
                foreach (XmlNode objNode1 in objItemNode.SelectNodes("resprocessing/respcondition"))
                {
                    objTempNode = objNode1.SelectSingleNode("conditionvar/or/varequal");
                    if ((objTempNode != null))
                    {
                        strTemp = objTempNode.Attributes["respident"].InnerText + "," + objTempNode.InnerText;
                        if (string.IsNullOrEmpty(strResult.ToString()))
                        {
                            strResult.Append(strTemp);
                        }
                        else
                        {
                            strResult.Append(";").Append(strTemp);
                        }
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objTempNode = null;
                strResult = null;
                strTemp = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="Getting individual question choice from node"></purpose>        
        /// <input name="objRender"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetStringIntheNode(XmlNode objRender)
        {
            XmlNodeList objMaterials = null;
            int intLoop = 0;
            StringBuilder strResult = new StringBuilder();
            try
            {
                objMaterials = objRender.SelectNodes(".//material");
                for (intLoop = 0; intLoop <= objMaterials.Count - 1; intLoop++)
                {
                    foreach (XmlNode objNode1 in objMaterials[intLoop].SelectNodes(".//mattext"))
                    {
                        strResult.Append(objNode1.InnerText);
                    }
                    foreach (XmlNode objNode2 in objMaterials[intLoop].SelectNodes(".//matimage"))
                    {
                        strResult.Append("<img src='").Append(objNode2.InnerText).Append("' >");
                    }
                    foreach (XmlNode objNode3 in objMaterials[intLoop].SelectNodes(".//mataudio"))
                    {
                        strResult.Append("<a target='new' href='").Append(objNode3.InnerText).Append("'>Audio</a>");
                    }
                    foreach (XmlNode objNode4 in objMaterials[intLoop].SelectNodes(".//matvideo"))
                    {
                        strResult.Append("<a target='new' href='").Append(objNode4.InnerText).Append("'>Video</a>");
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objMaterials = null;
                strResult = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="Getting individual question choice from node"></purpose>        
        /// <input name="objRender"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetStringIntheNode2p0(XmlNode objRender, XmlNodeList objItemRes)
        {
            XmlNodeList objMaterials = null;
            XmlNodeList objCorrectResponse = null;
            string[] corAns = null;
            int intLoop = 0;
            int intAns = 0;
            StringBuilder strResult = new StringBuilder();
            try
            {
                objMaterials = objRender.SelectNodes(".//simpleAssociableChoice");
                objCorrectResponse = objItemRes[0].SelectNodes(".//correctResponse/value");


                for (intAns = 0; intAns < objCorrectResponse.Count; intAns++)
                {
                    corAns = (objCorrectResponse[intAns].InnerText).Split(' ');

                    for (intLoop = 0; intLoop <= objMaterials.Count - 1; intLoop++)
                    {

                        if (objMaterials[intLoop].Attributes["identifier"].Value == corAns[1])
                        {
                            if (!string.IsNullOrEmpty(strResult.ToString()))
                            {
                                strResult.Append(",").Append(objMaterials[intLoop].InnerText);
                            }
                            else
                            {
                                strResult.Append(objMaterials[intLoop].InnerText);
                            }
                        }
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objMaterials = null;
                objCorrectResponse = null;
                strResult = null;
                corAns = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get correct answers for Multiple response static"></purpose>        
        /// <input name="objRender"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetCorrectAnswerMultipleResponseStatic(XmlNode objRender)
        {
            XmlNode objMaterials = null;
            int intLoop = 0;
            StringBuilder strResult = new StringBuilder();
            XmlNodeList obj;
            XmlNodeList objResparr;
            XmlNode Item;
            string Ident;
            try
            {
                objMaterials = objRender.SelectSingleNode("//item");
                obj = objRender.SelectNodes("//choiceInteraction/simpleChoice");
                objResparr = objMaterials.SelectNodes("//responseVariable/value");
                Item = null;
                for (intLoop = 0; intLoop <= obj.Count - 1; intLoop++)
                {
                    Item = obj[intLoop];
                    Ident = Item.Attributes["identifier"].Value;
                    for (int i = 0; i <= objResparr.Count - 1; i++)
                    {

                        if (objResparr[i].InnerText == Ident)
                        {
                            strResult.Append(',').Append(Item.InnerText);
                        }
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                objMaterials = null;
                strResult = null;
                obj = null;
                objResparr = null;
                Item = null;
                Ident = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="Fetching the type of material"></purpose>        
        /// <input name="objMatNode"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetMaterials(XmlNode objMatNode)
        {
            StringBuilder strResult = new StringBuilder();
            try
            {
                //fetching the type of material like text,image,audio or video
                foreach (XmlNode objNode1 in objMatNode.ChildNodes)
                {
                    switch (objNode1.Name)
                    {
                        case "mattext":
                            strResult.Append(objNode1.InnerText);
                            break;
                        case "matimage":
                            if ((objNode1.Attributes["uri"] != null))
                            {
                                strResult.Append("<img src='").Append(objNode1.Attributes["uri"].InnerText).Append("' >");
                            }
                            break;
                        case "mataudio":
                            if ((objNode1.Attributes["uri"] != null))
                            {
                                strResult.Append("<a target='new' href='").Append(objNode1.InnerText).Append("'>Audio</a>");
                            }
                            break;
                        case "matvideo":
                            if ((objNode1.Attributes["uri"] != null))
                            {
                                strResult.Append("<a target='new' href='").Append(objNode1.InnerText).Append("'>Video</a>");
                            }
                            break;
                    }
                }
                return strResult.ToString();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return string.Empty;
            }
            finally
            {
                strResult = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get user's score for the question"></purpose>        
        /// <input name="objItemNode,strId,strVarType,strRespIdent"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private string GetScores(XmlNode objItemNode, string strId, string strVarType, string strRespIdent)
        {
            XmlNodeList objRespCond = null;
            XmlNodeList objTempNodes = null;
            int intLoop = 0;
            try
            {

                objRespCond = objItemNode.SelectNodes("resprocessing/respcondition");
                if (objRespCond.Count > 0)
                {
                    //Getting score for particular type of question
                    foreach (XmlNode objNodes in objRespCond)
                    {
                        if (objNodes.Attributes["title"] != null)
                        {
                            if (string.Compare(objNodes.Attributes["title"].Value, strId) == 0)
                            {
                                if (!string.IsNullOrEmpty(objNodes.SelectSingleNode("setvar").InnerText))
                                    return objNodes.SelectSingleNode("setvar").InnerText;
                            }
                        }

                        objTempNodes = objNodes.SelectNodes("conditionvar/" + strVarType);

                        if (objTempNodes.Count == 0)
                            objTempNodes = objNodes.SelectNodes("conditionvar/or/" + strVarType);

                        if (objTempNodes.Count > 0)
                        {
                            for (intLoop = 0; intLoop <= objTempNodes.Count - 1; intLoop++)
                            {
                                if (string.Compare(objTempNodes[intLoop].Attributes["respident"].Value, strRespIdent, false) == 0 || strRespIdent.Length == 0)
                                {

                                    if (objTempNodes[intLoop].Attributes["case"] == null)
                                    {
                                        if (string.Compare(objTempNodes[intLoop].InnerText, strId, true) == 0)
                                        {
                                            return objNodes.SelectSingleNode("setvar").InnerText;
                                        }
                                    }
                                    else if (string.Compare(objTempNodes[intLoop].Attributes["case"].Value, "No", true) == 0)
                                    {
                                        if (string.Compare(objTempNodes[intLoop].InnerText, strId, true) == 0)
                                        {
                                            return objNodes.SelectSingleNode("setvar").InnerText;
                                        }
                                    }
                                    else if (string.Compare(objTempNodes[intLoop].InnerText, strId, false) == 0)
                                    {
                                        return objNodes.SelectSingleNode("setvar").InnerText;
                                    }
                                }
                            }
                        }
                    }
                }
                return "0";
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return "0";
            }
            finally
            {
                objTempNodes = null;
                objRespCond = null;
            }
        }

        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get user answers for the question"></purpose>        
        /// <input name="objQuestionItem,objResultItem,objFullTestXMLNode"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetUserAnswers(XmlNode objQuestionItem, XmlNode objResultItem, XmlNode objFullTestXMLNode)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNode objRespNode = null;
            XmlNode objTempNode = null;
            try
            {
                objTable = new DataTable();

                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));

                //Iterating through each response_value node to fetch choice & score
                foreach (XmlNode objNode1 in objResultItem.SelectNodes("response/response_value"))
                {
                    if (!string.IsNullOrEmpty(objNode1.InnerText))
                    {
                        if ((objQuestionItem.SelectSingleNode("itemmetadata/qmd_itemtype") != null))
                        {
                            // To fetch particular type of questions score & choices
                            switch (objQuestionItem.SelectSingleNode("itemmetadata/qmd_itemtype").InnerText)
                            {
                                case "Multiple Choice Dynamic":
                                case "Multiple Response Dynamic":
                                    if ((objFullTestXMLNode.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']") != null))
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["option"] = "";
                                        objRow["choice"] = GetStringIntheNode(objFullTestXMLNode.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                        objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                        objTable.Rows.Add(objRow);
                                    }
                                    break;
                                case "Multiple Choice Static":
                                case "Multiple Response Static":
                                case "Likert Scale":
                                case "True / False":
                                case "Ranking":
                                case "HotSpot - Multiple Choice":
                                    if ((objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']") != null))
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["option"] = "";
                                        objRow["choice"] = GetStringIntheNode(objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                        objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                        objTable.Rows.Add(objRow);
                                    }
                                    break;
                                case "Matrix":
                                case "Pull Down List":
                                case "Matching":
                                    if ((objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']") != null))
                                    {
                                        objRow = objTable.NewRow();
                                        objRespNode = objQuestionItem.SelectSingleNode("presentation//response_lid[@ident='" + objNode1.Attributes["ident"].InnerText + "']");
                                        if ((objRespNode != null))
                                        {
                                            if ((objRespNode.SelectSingleNode("material") != null))
                                            {
                                                objRow["option"] = GetMaterials(objRespNode.SelectSingleNode("material"));
                                            }
                                            else if ((objRespNode.SelectSingleNode("flow_mat") != null))
                                            {
                                                if ((objRespNode.SelectSingleNode("flow_mat").SelectSingleNode("material") != null))
                                                {
                                                    objRow["option"] = GetMaterials(objRespNode.SelectSingleNode("flow_mat").SelectSingleNode("material"));
                                                }
                                                else
                                                {
                                                    objRow["option"] = "";
                                                }
                                            }
                                        }
                                        else
                                        {
                                            objRow["option"] = "";
                                        }
                                        objRow["choice"] = GetStringIntheNode(objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                        objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                        objTable.Rows.Add(objRow);
                                    }
                                    break;
                                case "Fill In Blanks Static":
                                case "Fill In Blanks Dynamic":
                                case "Numeric":
                                    if (objNode1.InnerText.ToLower() != "na")
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["option"] = string.Empty;
                                        objRow["choice"] = objNode1.InnerText;
                                        objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                        objTable.Rows.Add(objRow);
                                    }
                                    break;
                                case "Entry List Static":
                                case "Entry List Dynamic":
                                    objRow = objTable.NewRow();
                                    if ((objNode1.Attributes["ident"] != null))
                                    {
                                        objTempNode = objQuestionItem.SelectSingleNode("presentation//response_label[@ident='" + objNode1.Attributes["ident"].InnerText + "']");
                                        if ((objTempNode != null))
                                        {
                                            if ((objTempNode.SelectSingleNode("material") != null))
                                            {
                                                objRow["option"] = GetMaterials(objTempNode.SelectSingleNode("material"));
                                            }
                                            else if ((objTempNode.SelectSingleNode("flow_mat") != null))
                                            {
                                                if ((objTempNode.SelectSingleNode("flow_mat").SelectSingleNode("material") != null))
                                                {
                                                    objRow["option"] = GetMaterials(objTempNode.SelectSingleNode("flow_mat").SelectSingleNode("material"));
                                                }
                                            }
                                        }
                                    }
                                    objRow["choice"] = objNode1.InnerText.Trim();
                                    objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                    objTable.Rows.Add(objRow);
                                    break;
                                case "Select a blank":
                                    if (objNode1.Attributes["ident"] != null)
                                    {
                                        objRespNode = objQuestionItem.SelectSingleNode("presentation//response_str[@ident='" + objNode1.Attributes["ident"].InnerText + "']");
                                        if ((objRespNode != null))
                                        {
                                            if ((objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']") != null))
                                            {
                                                XmlNode ObjTempNodes = null;
                                                string StrCorAns = string.Empty;
                                                string Ans = objFullTestXMLNode.SelectSingleNode("user_feedback/response_value").InnerText;

                                                ObjTempNodes = objFullTestXMLNode.SelectSingleNode("presentation/response_str/render_choice/response_label[@ident='" + Ans + "']");

                                                if (ObjTempNodes != null)
                                                {
                                                    StrCorAns = ObjTempNodes.SelectSingleNode("material/mattext").InnerText;
                                                }
                                                else
                                                    StrCorAns = Ans;
                                                objRow = objTable.NewRow();
                                                objRow["option"] = string.Empty;
                                                objRow["choice"] = GetStringIntheNode(objRespNode.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                                objRow["score"] = GetScores(objFullTestXMLNode, StrCorAns, "varequal", objNode1.Attributes["ident"].InnerText);
                                                objTable.Rows.Add(objRow);
                                            }
                                        }
                                    }
                                    else if (string.Compare(objNode1.InnerText, "NA", false) == 0)
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["option"] = string.Empty;
                                        objRow["choice"] = "NA";
                                        objRow["score"] = "0";
                                        objTable.Rows.Add(objRow);
                                    }
                                    break;
                                case "Text Match":
                                    if (objNode1.InnerText.ToLower() != "na")
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["option"] = "";
                                        objRow["choice"] = objNode1.InnerText;
                                        if ((objQuestionItem.SelectSingleNode("user_feedback/score") != null))
                                        {
                                            if ((objQuestionItem.SelectSingleNode("user_feedback/score").Attributes["scoredmarks"] != null))
                                            {
                                                objRow["score"] = System.Convert.ToDouble(objQuestionItem.SelectSingleNode("user_feedback/score").Attributes["scoredmarks"].InnerText);
                                            }
                                            else
                                            {
                                                objRow["score"] = "0.00";
                                            }
                                        }
                                        else
                                        {
                                            objRow["score"] = "0.00";
                                        }
                                        objTable.Rows.Add(objRow);
                                        pnlUserAnswerBlock.Visible = true;
                                        this.lblUserAnswerBlock.Visible = true;
                                        this.lblUserAnswerBlock.Text = objNode1.InnerText;
                                    }
                                    break;
                                case "Essay":
                                    pnlUserAnswerBlock.Visible = true;
                                    this.lblUserAnswerBlock.Visible = true;
                                    this.lblUserAnswerBlock.Text = objNode1.InnerText;
                                    break;
                            }
                        }
                    }
                }
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objTable = null;
                objRow = null;
                objRespNode = null;
                objTempNode = null;
            }
        }

        //****************************************************************************************
        // Author           : Rajalakshmi.A
        // Name		        : GetUserAnswers2p0
        // Purpose          : To get user answers	
        //// Inputs	        : objQuestionItem,objResultItem,objFullTestXMLNode
        // Created Date 	:   
        // Modified Date    :   
        // Returns          : DataView	
        //*****************************************************************************************
        /// <authorname name="Rajalakshmi.A"></authorname>	
        /// <date name="01-Oct-2007"></date>        
        /// <purpose name="To get user answer for the question format QTI 2.0"></purpose>        
        /// <input name="objQuestionItem,objResultItem,objFullTestXMLNode"></input>
        /// <returns name="string"></returns>
        /// <modified name="Prashanth shivanna 23-Oct-2008"></modified>
        private DataView GetUserAnswers2p0(XmlNode objQuestionItem, XmlNode objFullTestXMLNode)
        {
            DataTable objTable = null;
            DataRow objRow = null;
            XmlNode objRespNode = null;
            XmlNode objTempNode = null;
            string[] ChoiceArr = null;
            XmlNodeList objItem;
            XmlNode QuestionItem;
            XmlNode Choice;
            XmlNode Item;
            try
            {
                objTable = new DataTable();

                objTable.Columns.Add(new DataColumn("option"));
                objTable.Columns.Add(new DataColumn("choice"));
                objTable.Columns.Add(new DataColumn("score"));
                QuestionItem = objQuestionItem.SelectSingleNode("//item");

                //Iterating through each response_value node to fetch choice & score
                foreach (XmlNode objNode1 in objFullTestXMLNode.SelectNodes("//itemResult"))
                {
                    if (QuestionItem.Attributes["type"].InnerText == "2p0")
                    {
                        // To fetch particular type of questions score & choices
                        switch (QuestionItem.Attributes["itemType"].Value)
                        {
                            case "Multiple Choice Dynamic":
                            case "Multiple Response Dynamic":
                            case "MultipleChoiceDynamic":
                            case "MultipleResponseDynamic":
                                if ((objFullTestXMLNode.SelectSingleNode(".//response_label[@ident=" + objNode1.InnerText + "']") != null))
                                {
                                    objRow = objTable.NewRow();
                                    objRow["option"] = "";
                                    objRow["choice"] = GetStringIntheNode(objFullTestXMLNode.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                    objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                    objTable.Rows.Add(objRow);
                                }
                                break;

                            case "Multiple Choice Static":
                            case "Multiple Response Static":
                            case "Likert Scale":
                            case "True / False":
                            case "Ranking":
                            case "HotSpot - Multiple Choice":
                            case "MultipleChoiceStatic":
                            case "MultipleResponseStatic":
                            case "True/False":
                            case "HotSpot-MultipleChoice":
                                Choice = objQuestionItem.SelectSingleNode(".//choiceInteraction");
                                Item = objFullTestXMLNode.SelectSingleNode("//item");
                                if ((Choice != null))
                                {
                                    objRow = objTable.NewRow();
                                    objRow["option"] = "";

                                    char[] split = new char[1];
                                    split[0] = ',';
                                    ChoiceArr = GetCorrectAnswerMultipleResponseStatic(Item.SelectSingleNode(".//choiceInteraction")).Split(split);
                                    for (int i = 0; i < ChoiceArr.Length; i++)
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["choice"] = ChoiceArr[i];
                                        objTable.Rows.Add(objRow);
                                    }
                                }
                                break;

                            case "Matrix":
                            case "Pull Down List":
                            case "Matching":
                            case "PullDownList":
                                if ((objQuestionItem.SelectSingleNode("//item") != null))
                                {
                                    objRow = objTable.NewRow();
                                    objRespNode = objQuestionItem.SelectSingleNode("//responseDeclaration");
                                    if ((objRespNode != null))
                                    {
                                        if ((objRespNode.SelectSingleNode("material") != null))
                                        {
                                            objRow["option"] = GetMaterials(objRespNode.SelectSingleNode("material"));
                                        }
                                        else if ((objRespNode.SelectSingleNode("flow_mat") != null))
                                        {
                                            if ((objRespNode.SelectSingleNode("flow_mat").SelectSingleNode("material") != null))
                                            {
                                                objRow["option"] = GetMaterials(objRespNode.SelectSingleNode("flow_mat").SelectSingleNode("material"));
                                            }
                                            else
                                            {
                                                objRow["option"] = "";
                                            }
                                        }
                                    }
                                    else
                                    {
                                        objRow["option"] = "";
                                    }
                                    objRow["choice"] = GetStringIntheNode(objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                    objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                    objTable.Rows.Add(objRow);
                                }
                                break;
                            case "Fill In Blanks Static":
                            case "Fill In Blanks Dynamic":
                            case "Numeric":
                            case "FillBlanksStatic":
                            case "FillInBlanksDynamic":
                            case "EntryListStatic":
                            case "Entry List Static":

                                objItem = objNode1.SelectNodes("//responseVariable");
                                if ((objNode1 != null))
                                {
                                    for (int i = 0; i < objItem.Count; i++)
                                    {
                                        if (objItem.Count != 0)
                                        {
                                            objRow = objTable.NewRow();
                                            objRow["option"] = string.Empty;
                                            objRow["choice"] = objItem[i].SelectSingleNode("value").InnerText;
                                            objTable.Rows.Add(objRow);
                                        }
                                    }
                                }
                                break;

                            case "Entry List Dynamic":
                            case "EntryListDynamic":
                                objRow = objTable.NewRow();
                                if ((objNode1.Attributes["ident"] != null))
                                {
                                    objTempNode = objQuestionItem.SelectSingleNode("presentation//response_label[@ident='" + objNode1.Attributes["ident"].InnerText + "']");
                                    if ((objTempNode != null))
                                    {
                                        if ((objTempNode.SelectSingleNode("material") != null))
                                        {
                                            objRow["option"] = GetMaterials(objTempNode.SelectSingleNode("material"));
                                        }
                                        else if ((objTempNode.SelectSingleNode("flow_mat") != null))
                                        {
                                            if ((objTempNode.SelectSingleNode("flow_mat").SelectSingleNode("material") != null))
                                            {
                                                objRow["option"] = GetMaterials(objTempNode.SelectSingleNode("flow_mat").SelectSingleNode("material"));
                                            }
                                        }
                                    }
                                }
                                objRow["choice"] = objNode1.InnerText.Trim();
                                objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                objTable.Rows.Add(objRow);
                                break;
                            case "Select a blank":
                            case "Selectablank":
                                objRespNode = objQuestionItem.SelectSingleNode("presentation//response_str[@ident='" + objNode1.Attributes["ident"].InnerText + "']");
                                if ((objRespNode != null))
                                {
                                    if ((objQuestionItem.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']") != null))
                                    {
                                        objRow = objTable.NewRow();
                                        objRow["option"] = string.Empty;
                                        objRow["choice"] = GetStringIntheNode(objRespNode.SelectSingleNode(".//response_label[@ident='" + objNode1.InnerText + "']"));
                                        objRow["score"] = GetScores(objFullTestXMLNode, objNode1.InnerText, "varequal", objNode1.Attributes["ident"].InnerText);
                                        objTable.Rows.Add(objRow);
                                    }
                                }
                                break;
                            case "Text Match":
                            case "TextMatch":
                                if (objNode1.InnerText.ToLower() != "na")
                                {
                                    objRow = objTable.NewRow();
                                    objRow["option"] = "";
                                    objRow["choice"] = objNode1.InnerText;
                                    if ((objQuestionItem.SelectSingleNode("user_feedback/score") != null))
                                    {
                                        if ((objQuestionItem.SelectSingleNode("user_feedback/score").Attributes["scoredmarks"] != null))
                                        {
                                            objRow["score"] = System.Convert.ToDouble(objQuestionItem.SelectSingleNode("user_feedback/score").Attributes["scoredmarks"].InnerText);
                                        }
                                        else
                                        {
                                            objRow["score"] = "0.00";
                                        }
                                    }
                                    else
                                    {
                                        objRow["score"] = "0.00";
                                    }
                                    objTable.Rows.Add(objRow);
                                    pnlUserAnswerBlock.Visible = true;
                                    this.lblUserAnswerBlock.Visible = true;
                                    this.lblUserAnswerBlock.Text = objNode1.InnerText;
                                }
                                break;
                            case "Essay":
                                pnlUserAnswerBlock.Visible = true;
                                this.lblUserAnswerBlock.Visible = true;
                                this.lblUserAnswerBlock.Text = objNode1.InnerText;
                                break;
                        }
                    }
                }
                return objTable.DefaultView;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return null;
            }
            finally
            {
                objRow = null;
                objRespNode = null;
                objTempNode = null;
                ChoiceArr = null;
                objItem = null;
                QuestionItem = null;
                Choice = null;
                Item = null;
            }
        }

        #endregion
    }
}
