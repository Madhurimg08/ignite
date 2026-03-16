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
using System.Globalization;
using CoursePlayer.Utility;

namespace CoursePlayer.Report
{
    public partial class ParticipantReport : Utility.BasePage
    {
        #region Initialization
        

        #endregion

        #region Events

        protected void Page_Load(System.Object sender, System.EventArgs e)
        {
            if ((!IsPostBack) && (Session["UserSessionData"] != null))
            {
                    GenerateReport();
            }
        }

        #endregion

        #region Methods

        protected void GenerateReport()
        {
            DataSet ds;
            string TestStatus = "2";            
            try
            {   
                if (!string.IsNullOrEmpty(Request.QueryString["Participants"]) && Convert.ToInt64(Request.QueryString["Participants"], CultureInfo.InvariantCulture) > 0)
                {
                    ds = UIFrameWork.Report.Reports.GetDataForStudentReport(Convert.ToInt64(Request.QueryString["cboContent"]), Convert.ToInt64(Request.QueryString["cboAssessment"]), Convert.ToInt64(Request.QueryString["cboSchedule"]), TestStatus, Request.QueryString["Participants"], ((BusinessEntities.UserSessionData)Session["UserSessionData"]).OrganizationId);
                }
                else
                {
                    ds = UIFrameWork.Report.Reports.GetDataForStudentReport(Convert.ToInt64(Request.QueryString["cboContent"]), Convert.ToInt64(Request.QueryString["cboAssessment"]), Convert.ToInt64(Request.QueryString["cboSchedule"]), TestStatus, string.Empty, ((BusinessEntities.UserSessionData)Session["UserSessionData"]).OrganizationId);
                }

                PartRepeater.DataSource = ds;
                PartRepeater.DataBind();
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
            }
            catch (IndexOutOfRangeException iorEx)
            {
                Log.LogError(iorEx.Message, iorEx);
            }
            catch (InvalidCastException icx)
            {
                Log.LogError(icx.Message, icx);
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
            }
            finally
            {
                ds = null;
                TestStatus = null;
            }
        }

        protected DataView GetAssessment(String participantId)
        {
            try
            {
                return UIFrameWork.Report.Reports.GetAssessmentForParticipantReport(Convert.ToInt64(participantId, CultureInfo.InvariantCulture), Convert.ToInt64(Request.QueryString["cboContent"], CultureInfo.InvariantCulture), Convert.ToInt64(Request.QueryString["cboSchedule"], CultureInfo.InvariantCulture), Convert.ToInt64(Request.QueryString["cboAssessment"], CultureInfo.InvariantCulture), "0");
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return null;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return null;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return null;
            }
            catch (IndexOutOfRangeException iorEx)
            {
                Log.LogError(iorEx.Message, iorEx);
                return null;
            }
            catch (InvalidCastException icx)
            {
                Log.LogError(icx.Message, icx);
                return null;
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
                return null;
            }
        }

        protected DataView GetQuestionsForAssessment(String strScheduleDetailId)
        {
            try
            {
                return UIFrameWork.Report.Reports.GetQuestionForStudentReport(Convert.ToInt64(strScheduleDetailId, CultureInfo.InvariantCulture));
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return null;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return null;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return null;
            }
            catch (IndexOutOfRangeException iorEx)
            {
                Log.LogError(iorEx.Message, iorEx);
                return null;
            }
            catch (InvalidCastException icx)
            {
                Log.LogError(icx.Message, icx);
                return null;
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
                return null;
            }
        }

        protected string GetTestDuration(String TestDuration)
        {
            try
            {
                if (!string.IsNullOrEmpty(TestDuration))
                {
                    int decTestDuration = Convert.ToInt32(TestDuration, CultureInfo.InvariantCulture);
                    int Hr = 0, min = 0;
                    string Duration = string.Empty;

                    if (decTestDuration > 60)
                    {
                        Hr = decTestDuration / 60;
                        min = decTestDuration % 60;

                        if (Hr < 10)
                            Duration = "0" + Convert.ToString(Hr, CultureInfo.InvariantCulture);
                        else
                            Duration = Convert.ToString(Hr, CultureInfo.InvariantCulture); ;

                        if (min < 10)
                            Duration += " : 0" + Convert.ToString(min, CultureInfo.InvariantCulture);
                        else
                            Duration += " : " + Convert.ToString(min, CultureInfo.InvariantCulture);

                    }
                    else
                    {
                        if (Convert.ToInt32(TestDuration, CultureInfo.InvariantCulture) < 10)
                            Duration = "00 : 0" + Convert.ToString(TestDuration, CultureInfo.InvariantCulture);
                        else
                            Duration = "00 : " + Convert.ToString(TestDuration, CultureInfo.InvariantCulture);
                    }
                    return Duration;
                }
                else
                    return string.Empty;
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return string.Empty;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return string.Empty;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return string.Empty;
            }
            catch (IndexOutOfRangeException iorEx)
            {
                Log.LogError(iorEx.Message, iorEx);
                return string.Empty;
            }
            catch (InvalidCastException icx)
            {
                Log.LogError(icx.Message, icx);
                return string.Empty;
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
                return string.Empty;
            }
        }

        protected decimal GetPercentage(String Per)
        {
            decimal intPer = Convert.ToDecimal(Per, CultureInfo.InvariantCulture);
            if (intPer < 0)
                return 0;
            else
                return intPer;
        }

        protected string GetImage(String Score, String MaxScore, Boolean Attempted)
        {
            try
            {
                decimal DecScore = Convert.ToDecimal(Score, CultureInfo.InvariantCulture);
                decimal DecMaxScore = Convert.ToDecimal(MaxScore, CultureInfo.InvariantCulture);
                string ImgSuit = string.Empty;

                if (Attempted)
                {
                    if (DecScore.Equals(DecMaxScore))
                        ImgSuit = "<img src='../Images/Icon_right.gif' alt='' />";
                    else
                        if ((DecMaxScore - DecScore) == DecMaxScore)
                            ImgSuit = "<img src='../Images/Icon_wrong.gif' alt='' />";
                        else
                            ImgSuit = "<img src='../Images/Icon_right.gif' alt='' />";
                }
                else
                {
                    ImgSuit = "<img src='../Images/Icon_NA.gif' alt='' />";
                }
                return ImgSuit;
            }
            catch (NullReferenceException nEx)
            {
                Log.LogError(nEx.Message, nEx);
                return string.Empty;
            }
            catch (ArgumentException argEx)
            {
                Log.LogError(argEx.Message, argEx);
                return string.Empty;
            }
            catch (FormatException fEx)
            {
                Log.LogError(fEx.Message, fEx);
                return string.Empty;
            }
            catch (IndexOutOfRangeException iorEx)
            {
                Log.LogError(iorEx.Message, iorEx);
                return string.Empty;
            }
            catch (InvalidCastException icx)
            {
                Log.LogError(icx.Message, icx);
                return string.Empty;
            }
            catch (HttpException httpEx)
            {
                Log.LogError(httpEx.Message, httpEx);
                return string.Empty;
            }
        }

        #endregion
    }
}
