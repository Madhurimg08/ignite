using System;
using System.Globalization;
using System.Text;
using CoursePlayer.Utility;
using System.Data;
using System.Configuration;
using System.Data.SqlClient;
using System.Web;
using System.Web.SessionState;
namespace CoursePlayer
{
    public partial class DefaultScormPlayer : Utility.BasePage
    {
        public String CourseName = "";

        protected void Page_Load(object sender, EventArgs e)
        {
            try
            {
                if (Session["v1"] == null && IsPostBack)
                {
                    if (Convert.ToString(Request.QueryString["v1"]) != null)
                    {
                        Session["v1"] = Convert.ToString(Request.QueryString["v1"]);
                    }
                }
                if (Convert.ToString(Session["v1"]).Equals(Convert.ToString(Request.QueryString["v1"])))
                {
                    SessionIDManager manager = new SessionIDManager();
                    string newID = manager.CreateSessionID(Context);
                    bool redirected = false;
                    bool isAdded = false;
                    manager.SaveSessionID(Context, newID, out redirected, out isAdded);
                }
            }
            catch(Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }




            if (!IsPostBack)
            {
                if (Request.QueryString["Importpage"] != null)
                {
                    Session["Importpage"] = Request.QueryString["Importpage"];
                }

                if (Request.QueryString["ScheduleID"] != null)
                {
                    Session["ScheduleID"] = Request.QueryString["ScheduleID"];
                }

                if (Request.QueryString["AssetId"] != null)
                {
                    Session["AssetId"] = Request.QueryString["AssetId"];
                }

                if (Request.QueryString["rids"] != null)
                {
                    String[] strIds = Request.QueryString["rids"].Split(',');
                    try
                    {
                        if (strIds != null && strIds.Length >= 2)
                        {
                            if (Request.QueryString["refid"] != null)
                                Session["RefernceID"] = Request.QueryString["refid"];
                            Int64 userId = 0;
                            Int64 courseId = 0;
                            Int64.TryParse(strIds[0], out userId);
                            Int64.TryParse(strIds[1], out courseId);
                            Session["PackageID"] = courseId;
                            Session["Version"] = Request.QueryString["Version"];
                            Session["UserType"] = Request.QueryString["UserType"];
                            Session["language"] = (strIds.Length > 2 && strIds[2] != null)
                                                      ? strIds[2]
                                                      : GetWebConfigKeyValue("Culture");
                            if (userId > 0 && Request.QueryString["IsAssignment"] != null &&
                                Request.QueryString["IsAssignment"] == "1")
                            {
                                AssignmentDetails(userId, courseId);
                            }
                            else if (userId > 0 && courseId > 0)
                            {
                                GetUserDetails(userId, courseId);
                            }
                            else
                            {
                                divMessage.Visible = true;
                                spnErrorMessage.InnerHtml = Internationalization("INVALIDREQUESTS");
                            }
                        }
                        else
                        {
                            divMessage.Visible = true;
                            spnErrorMessage.InnerHtml = Internationalization("WRONGPLAYCOURSE");
                        }
                    }
                    catch (Exception ex)
                    {
                        Log.LogError(ex.Message, ex);
                    }
                    finally
                    {
                        strIds = null;
                    }
                }
                else
                {
                    if (Request.QueryString["rids2"] != null)
                    {
                        String[] rids2 = Request.QueryString["rids2"].Split(',');
                        try
                        {
                            if (rids2 != null && rids2.Length >= 2)
                            {

                                Int64 userID = 0;
                                Int64 courseID = 0;

                                Int64.TryParse(rids2[0], out userID);
                                Int64.TryParse(rids2[1], out courseID);
                                Session["PackageID"] = courseID;
                                Session["Version"] = Request.QueryString["Version"];
                                //CourseName
                                if (Request.QueryString["CourseName"] != null)
                                {
                                    CourseName = Request.QueryString["CourseName"].ToString();
                                }
                                StringBuilder script = new StringBuilder();
                                script.Append("<script>");
                                script.Append("LaunchCoursePlayer(" + userID + "," + courseID + ");");
                                script.Append("</script>");
                                System.Web.UI.ScriptManager.RegisterClientScriptBlock(this, GetType(), "",
                                                                                      script.ToString(), false);
                            }
                        }
                        catch (Exception ex)
                        {
                            throw ex;
                        }
                    }
                }

                if (!String.IsNullOrEmpty(Convert.ToString(Request.QueryString["langid"])))
                {
                    Session["languageid"] = null;
                    if (HttpContext.Current.Request.Cookies["Culture"] != null)
                    {
                        HttpContext.Current.Request.Cookies["Culture"].Value = Convert.ToString(Request.QueryString["langid"]);
                    }
                    else
                    {
                        HttpCookie cultureCookie = new HttpCookie("Culture", Convert.ToString(Request.QueryString["langid"]));
                        HttpContext.Current.Response.Cookies.Add(cultureCookie);

                    }
                  //  HttpContext.Current.Request.Cookies["Culture"].Value = Convert.ToString(Request.QueryString["langid"]);
                    Session["languageid"] = Convert.ToString(Request.QueryString["langid"]);
                }
            }
        }

        private void GetUserDetails(Int64 userId, Int64 courseId)
        {
            UIFrameWork.User.UserManagement objUserManagement;
            BusinessEntities.UserSessionData objUserSessionData = null;

            try
            {
                objUserManagement = new UIFrameWork.User.UserManagement();
                objUserSessionData = objUserManagement.GetUserDetails(userId);

                if (objUserSessionData != null)
                {
                    Session["UserSessionData"] = objUserSessionData;

                    GetCourseDetail(courseId);
                }
                else
                {
                    divMessage.Visible = true;
                    spnErrorMessage.InnerHtml = Internationalization("LOGINFAILURE");
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                divMessage.Visible = true;
                spnErrorMessage.InnerHtml = Internationalization("COURSENOTAVAILABLE");
            }
            finally
            {
                objUserManagement = null;
                objUserSessionData = null;
            }
        }

        private void GetCourseDetail(Int64 courseId)
        {
            UIFrameWork.Course.CourseManagement objCourseManagement;
            BusinessEntities.Preferences objPreferences;
            BusinessEntities.UserSessionData objUserSessionData = null;

            try
            {
                objCourseManagement = new UIFrameWork.Course.CourseManagement();
                objPreferences = objCourseManagement.GetCoursePreferences(courseId);

                if (objPreferences != null)
                {
                    objUserSessionData = ((BusinessEntities.UserSessionData)Session["UserSessionData"]);
                    objUserSessionData.CourseId = courseId;
                    objUserSessionData.PackageAssetId = objPreferences.PackageAssetId;
                    objUserSessionData.CourseAssetId = objPreferences.CourseAssetId;
                    objUserSessionData.CourseName = Request.QueryString["CourseName"].ToString();
                    //SCORM 1.2 hema

                    switch (objPreferences.Version)
                    {
                        case "Scorm1p2":
                            objUserSessionData.PackageVersion = BusinessEntities.PackageVersion.Scorm1p2;
                            break;
                        case "Scorm1p3":
                            objUserSessionData.PackageVersion = BusinessEntities.PackageVersion.Scorm1p3;
                            break;
                    }

                    if (Request.QueryString["csid"] != null)
                    {
                        Int64 contentStructureId = 0;
                        Int64.TryParse(Request.QueryString["csid"], out contentStructureId);
                        objUserSessionData.defaultNodeId = contentStructureId;
                        if (contentStructureId > 0)
                            objPreferences.DefaultNodeId = contentStructureId;
                    }
                    //else if (objPreferences.EnableAutomaticBookMark)                      
                    else if (String.Compare(GetWebConfigKeyValue("EnableAutomaticBookMark"), "1").Equals(0))
                    {
                        objUserSessionData.defaultNodeId = GetLastBrowsedNodeId(objUserSessionData.UserId, objPreferences.PackageAssetId);
                    }
                    Session["UserSessionData"] = objUserSessionData;
                    Session["Preferences"] = objPreferences;
                    objUserSessionData.IsParticipant = objPreferences.Tracking.TrackingEnabled;

                    Session["Version"] = objPreferences.Version;
                    if (!string.IsNullOrEmpty(Convert.ToString(Request.QueryString["ResId"])))
                    {
                        Response.Redirect(Request.ApplicationPath + "/ScoPlayer.aspx" + "?Version=" + objPreferences.Version + "&Mode=" + ((objUserSessionData.IsParticipant) ? "tracking" : "preview") + "&player=" + objPreferences.Player + "&ResId=" + Request.QueryString["ResId"], false);
                    }
                    else
                        Response.Redirect(Request.ApplicationPath + "/ScormCoursePlayer.aspx" + "?Version=" + objPreferences.Version + "&Mode=" + ((objUserSessionData.IsParticipant) ? "tracking" : "preview") + "&player=" + objPreferences.Player, false);
                }
                else
                {
                    divMessage.Visible = true;
                    spnErrorMessage.InnerHtml = Internationalization("ERRORWHILEFETCHING");
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                divMessage.Visible = true;
                spnErrorMessage.InnerHtml = Internationalization("ERRORWHILEFETCHING");
            }
            finally
            {
                objCourseManagement = null;
                objPreferences = null;
                objUserSessionData = null;
            }
        }

        private Int64 GetLastBrowsedNodeId(Int64 userId, Int64 CourseAssetId)
        {
            SqlDataReader sqlReader;
            Int64 LastBrowsedCSId = 0;
            try
            {
                using (SqlConnection sqlCon = new SqlConnection(ConfigurationManager.AppSettings["ConnectionString"]))
                {
                    using (SqlCommand sqlCmd = sqlCon.CreateCommand())
                    {
                        sqlCmd.CommandType = System.Data.CommandType.StoredProcedure;
                        sqlCmd.CommandText = "UspGetLastBrowsedContent";
                        sqlCmd.Parameters.Add("@UserId", SqlDbType.BigInt).Value = userId;
                        sqlCmd.Parameters.Add("@CourseAssetId", SqlDbType.BigInt).Value = CourseAssetId;
                        sqlCmd.Connection = sqlCon;
                        sqlCon.Open();
                        sqlReader = sqlCmd.ExecuteReader();
                        if (sqlReader.HasRows)
                        {
                            while (sqlReader.Read())
                            {
                                LastBrowsedCSId = (sqlReader["CSAssetId"] != null) ? Convert.ToInt32(sqlReader["CSAssetId"]) : 0;
                            }
                        }
                        sqlCon.Close();
                    }
                }

            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                sqlReader = null;
            }
            return LastBrowsedCSId;
        }
        private void AssignmentDetails(Int64 userId, Int64 courseId)
        {
            BusinessEntities.UserSessionData objUserSessionData = new BusinessEntities.UserSessionData();
            UIFrameWork.User.UserManagement objUserManagement = new UIFrameWork.User.UserManagement();
            BusinessEntities.Preferences objPreferences = new BusinessEntities.Preferences();
            var v1 = (Convert.ToString(Request.QueryString["v1"]) == string.Empty ?"1" : Convert.ToString(Request.QueryString["v1"]));
            try
            {
                objUserSessionData = objUserManagement.GetUserDetails(userId);
                if (objUserSessionData != null)
                {
                    if (Request.QueryString["Version"] == "SCORM 1.3" || Request.QueryString["Version"].ToString().Equals("SCORM 1.3"))
                    {
                        objUserSessionData.PackageVersion = BusinessEntities.PackageVersion.Scorm1p3;

                    }
                    else
                    {
                        objUserSessionData.PackageVersion = BusinessEntities.PackageVersion.Scorm1p2;

                    }
                    objUserSessionData.PackageAssetId = courseId;
                    objUserSessionData.CourseName = Request.QueryString["CourseName"].ToString();
                    Session["UserSessionData"] = objUserSessionData;
                }
                Session["PackageID"] = courseId;
                Session["Version"] = Request.QueryString["Version"];
                //Response.Redirect(Request.ApplicationPath + "/ScormCoursePlayer.aspx" + "?Version=" + Request.QueryString["Version"] + "&Mode=" + "preview" + "&player=" + BusinessEntities.Player.None + "&IsAssignment=1", false);
                Response.Redirect(Request.ApplicationPath + "/ScormCoursePlayer.aspx" + "?Version=" + Request.QueryString["Version"] + "&Mode=" + "preview" + "&player=" + BusinessEntities.Player.None + "&IsAssignment=1" + "&v1=" + v1, false);
            }
            catch (Exception ex) { Log.LogError(ex.Message, ex); }
            finally
            {
                objUserSessionData = null;
                objUserManagement = null;
                objPreferences = null;
            }
        }
    }
}
