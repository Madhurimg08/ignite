using System;
using System.Data;
using System.Configuration;
using System.Collections;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using System.Web.UI.HtmlControls;
using ServiceProxy.ManageLearningspace;
using UIFrameWork.LearningSpace;
using System.Globalization;
using System.Collections.Generic;
using BusinessEntities;
using CoursePlayer.Utility;

namespace CoursePlayer
{
    public partial class DisplayTools : Utility.BasePage
    {

        #region Events

        protected void Page_Load(object sender, EventArgs e)
        {
            if (!IsPostBack)
            {
                SearchOnKeyword();
            }
        }

        protected void repTagTools_OnRowCommand(object sender, CommandEventArgs e)
        {
            if (e != null && Session["UserSessionData"] != null)
            {
                UserSessionData objUserSessionData = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"]));
                UIFrameWork.LearningSpace.LearningSpaceManager objLearningSpaceManager;
                List<Int64> listUserIDs;

                try
                {
                    String[] strFields = e.CommandArgument.ToString().Split('~');
                    String strAssetType = String.Empty;
                    switch (strFields[0])
                    {
                        case "Blog":
                            strAssetType = "b";
                            break;
                        case "Wiki":
                            strAssetType = "w";
                            break;
                        case "Podcast":
                            strAssetType = "p";
                            break;
                        case "RSS":
                            strAssetType = "r";
                            break;
                        case "DF":
                            strAssetType = "d";
                            break;
                    }
                    String strAssetName = e.CommandName;
                    Int64 lngAssetId = Convert.ToInt64(strFields[1]);
                    Int64 lngLSId = Convert.ToInt64(strFields[2]);
                    Int64 lngCreatedBy = Convert.ToInt64(strFields[3]);
                    Int64 lngCSId = Convert.ToInt64(Request.QueryString["csid"], CultureInfo.InvariantCulture);
                    String strUserId = Convert.ToString(objUserSessionData.UserId, CultureInfo.InvariantCulture);
                    String strCourseAssetId = Convert.ToString(objUserSessionData.CourseAssetId, CultureInfo.InvariantCulture);
                    String strTheme = String.Empty;
                    String strTimeZone = hdnTimeZome.Value;
                    if (Session["Themecolor"] != null)
                        strTheme = Session["Themecolor"].ToString();
                    String strUserType = (Request.QueryString["IsViewTool"] != null && Request.QueryString["IsViewTool"].Equals("0")) ? "0" : "1";

                    String[] strResponse = GetLearningSpaceUserStatus(Convert.ToInt64(strFields[3], CultureInfo.InvariantCulture), objUserSessionData.UserId);
                    if (strResponse != null && strResponse.Length > 0)
                    {
                        String strPackageVersion = (objUserSessionData.PackageVersion == PackageVersion.Scorm1p2) ? Convert.ToString(PackageVersion.Scorm1p2) : Convert.ToString(PackageVersion.Scorm1p3);
                        String strUrl = String.Empty;
                        if (string.Compare(strResponse[0], "false", true, CultureInfo.InvariantCulture).Equals(0) && !string.Compare(strResponse[1], "accepted", true, CultureInfo.InvariantCulture).Equals(0))
                        {
                            listUserIDs = new List<Int64>();
                            listUserIDs.Add(Convert.ToInt64(strUserId, CultureInfo.InvariantCulture));
                            objLearningSpaceManager = new UIFrameWork.LearningSpace.LearningSpaceManager();
                            if (objLearningSpaceManager.InviteORAcceptUsersToLearningSapce(listUserIDs, lngLSId, 0, true))
                            {
                                if (string.Compare(strAssetType, "p", true, CultureInfo.InvariantCulture).Equals(0))
                                    strUrl = GetWebConfigKeyValue("SLSUrl") + "?viewtool=" + strUserId + "," + lngAssetId + "," + strAssetType + "," + strAssetName + "," + lngLSId + "," + lngCSId + "," + lngCreatedBy + "," + strTimeZone + "," + strTheme + "," + strUserType + "," + "2" + "," + strCourseAssetId + "," + strPackageVersion + "," + objUserSessionData.CourseId + "," + objUserSessionData.PackageAssetId;
                                else
                                    strUrl = GetWebConfigKeyValue("SLSUrl") + "?viewtool=" + strUserId + "," + lngAssetId + "," + strAssetType + "," + string.Empty + "," + lngLSId + "," + lngCSId + "," + lngCreatedBy + "," + strTimeZone + "," + strTheme + "," + strUserType + "," + "2" + "," + strCourseAssetId + "," + strPackageVersion + "," + objUserSessionData.CourseId + "," + objUserSessionData.PackageAssetId;
                            }
                        }
                        else
                        {
                            if (string.Compare(strAssetType, "p", true, CultureInfo.InvariantCulture).Equals(0))
                                strUrl = GetWebConfigKeyValue("SLSUrl") + "?viewtool=" + strUserId + "," + lngAssetId + "," + strAssetType + "," + strAssetName + "," + lngLSId + "," + lngCSId + "," + lngCreatedBy + "," + strTimeZone + "," + strTheme + "," + strUserType + "," + "2" + "," + strCourseAssetId + "," + strPackageVersion + "," + objUserSessionData.CourseId + "," + objUserSessionData.PackageAssetId;
                            else
                                strUrl = GetWebConfigKeyValue("SLSUrl") + "?viewtool=" + strUserId + "," + lngAssetId + "," + strAssetType + "," + string.Empty + "," + lngLSId + "," + lngCSId + "," + lngCreatedBy + "," + strTimeZone + "," + strTheme + "," + strUserType + "," + "2" + "," + strCourseAssetId + "," + strPackageVersion + "," + objUserSessionData.CourseId + "," + objUserSessionData.PackageAssetId;
                        }
                        string Features = "width='+  window.screen.width +',height=' + window.screen.height +',top=0,left=0,fullscreen=yes,toolbars=no,resizable=yes,scrollbars=yes,minimize=no,maximize=yes,border=thin,status=no,menubars=no";
                        string URL = "<script type='text/javascript'>window.open('" + strUrl + "', 'Excel','" + Features + "')</script>";
                        System.Web.UI.ScriptManager.RegisterClientScriptBlock(Page, this.GetType(), "display", URL, false);
                    }
                }
                catch (Exception ex)
                {
                    Log.LogError(ex.Message, ex);
                }
                finally
                {
                    objLearningSpaceManager = null;
                    listUserIDs = null;
                }
            }
        }

        #endregion

        #region User defined methods

        private void SearchOnKeyword()
        {
            ServiceProxy.ManageLearningspace.Search objSearch;
            SearchResponse[] objSearchResponse = null;
            LearningSpaceManager objLearningSpaceManager;
            String strToolType = String.Empty;
            try
            {
                objSearch = new ServiceProxy.ManageLearningspace.Search();
                objSearch.ContentStructureID = Convert.ToInt64(Request.QueryString["csid"], CultureInfo.InvariantCulture);
                objSearch.UserId = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"])).UserId;
                objSearch.Type = new SearchType();
                objSearch.CourseID = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"])).CourseAssetId;
                objSearch.SeachType = SearchenumSeachType.ToolsTaggedToContentStructure;
                switch (Request.QueryString["assetType"])
                {
                    case "b":
                        objSearch.Type.Blog = true;
                        strToolType = Convert.ToString(WebTools.Blog, CultureInfo.InvariantCulture);
                        break;
                    case "w":
                        objSearch.Type.Wiki = true;
                        strToolType = Convert.ToString(WebTools.Wiki, CultureInfo.InvariantCulture);
                        break;
                    case "p":
                        objSearch.Type.Podcasts = true;
                        strToolType = Convert.ToString(WebTools.Podcast, CultureInfo.InvariantCulture);
                        break;
                    case "r":
                        objSearch.Type.RSS = true;
                        strToolType = Convert.ToString(WebTools.RSS, CultureInfo.InvariantCulture);
                        break;
                    case "d":
                        objSearch.Type.Discussionforum = true;
                        strToolType = "Discussion Forum";
                        break;
                    default:
                        objSearch.Type.Blog = true;
                        objSearch.Type.Wiki = true;
                        objSearch.Type.Podcasts = true;
                        objSearch.Type.RSS = true;
                        objSearch.Type.Discussionforum = true;
                        strToolType = "Taggedtools";
                        break;
                }
                objSearch.Keyword = "%";
                objLearningSpaceManager = new LearningSpaceManager();
                objSearchResponse = objLearningSpaceManager.SearchOnKeyword(objSearch);

                if (objSearchResponse != null && objSearchResponse.Length > 0)
                {
                    using (DataTable dt = new DataTable())
                    {
                        dt.Columns.Add("ID");
                        dt.Columns.Add("AssetTypeName");
                        dt.Columns.Add("Description");
                        dt.Columns.Add("DescriptionComplete");
                        dt.Columns.Add("FirstName");
                        dt.Columns.Add("ModifiedDate");
                        dt.Columns.Add("IsToolManditory");
                        dt.Columns.Add("Image");
                        dt.Columns.Add("ImgToolTip");
                        dt.Columns.Add("LearningSpaceID");
                        dt.Columns.Add("AssetName");
                        dt.Columns.Add("CreatedBy");

                        DataRow dr;
                        for (int i = 0; i < objSearchResponse.Length; i++)
                        {
                            dr = dt.NewRow();
                            dr["ID"] = objSearchResponse[i].Id;
                            dr["AssetTypeName"] = objSearchResponse[i].AssetTypeName;
                            dr["Description"] = (objSearchResponse[i].Description.Length > 400) ? objSearchResponse[i].Description.Substring(0, 400) + "..." : objSearchResponse[i].Description;
                            dr["DescriptionComplete"] = objSearchResponse[i].Description;
                            dr["FirstName"] = objSearchResponse[i].FirstName;
                            dr["ModifiedDate"] = objSearchResponse[i].ModifiedDate.ToString("dd MMM yyy");
                            dr["IsToolManditory"] = (objSearchResponse[i].IsMandatory) ? "Yes" : "No";
                            dr["LearningSpaceID"] = objSearchResponse[i].LearningSpaceId;
                            dr["AssetName"] = objSearchResponse[i].Name;
                            dr["CreatedBy"] = objSearchResponse[i].UserId;
                            switch (objSearchResponse[i].AssetTypeName.ToLower())
                            {
                                case "blog":
                                    dr["Image"] = "~/Images/icn_blog.gif";
                                    dr["ImgToolTip"] = Convert.ToString(WebTools.Blog, CultureInfo.InvariantCulture);
                                    break;
                                case "df":
                                    dr["Image"] = "~/Images/icn_discussionforum.gif";
                                    dr["ImgToolTip"] = "Discussion Forum";
                                    break;
                                case "podcast":
                                    dr["Image"] = "~/Images/icn_podcost.gif";
                                    dr["ImgToolTip"] = Convert.ToString(WebTools.Podcast, CultureInfo.InvariantCulture);
                                    break;
                                case "rss":
                                    dr["Image"] = "~/Images/icn_rss.gif";
                                    dr["ImgToolTip"] = Convert.ToString(WebTools.RSS, CultureInfo.InvariantCulture);
                                    break;
                                case "wiki":
                                    dr["Image"] = "~/Images/icn_wiki.gif";
                                    dr["ImgToolTip"] = Convert.ToString(WebTools.Wiki, CultureInfo.InvariantCulture);
                                    break;
                            }
                            dt.Rows.Add(dr);
                        }
                        repTagTools.DataSource = dt;
                        repTagTools.DataBind();
                        ((Label)repTagTools.HeaderRow.FindControl("lblHeader")).Text = strToolType;
                    }
                }
                else
                    BindNull();
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                BindNull();
            }
            finally
            {
                objLearningSpaceManager = null;
                objSearchResponse = null;
                objSearch = null;
                strToolType = string.Empty;
            }
        }

        public void BindNull()
        {
            repTagTools.DataSource = null;
            repTagTools.DataBind();
            lblMessage.InnerText = "No tools tagged";
            lblMessage.Attributes.Add("class", "CssInfoMessage");
            MessageHolder.Attributes.Add("class", "FS_messageBox");
        }

        public String[] GetLearningSpaceUserStatus(Int64 learningSpaceId, Int64 userId)
        {
            String[] arrUserStatus = null;
            UIFrameWork.LearningSpace.LearningSpaceManager objLearningSpaceManager;
            try
            {
                objLearningSpaceManager = new UIFrameWork.LearningSpace.LearningSpaceManager();
                GetLearningSpaceUserStatusResponse objGetLearningSpaceUserStatusResponse = objLearningSpaceManager.GetLearningSpaceUserStatus(learningSpaceId, userId);
                if (objGetLearningSpaceUserStatusResponse != null)
                {
                    arrUserStatus = new String[3];
                    arrUserStatus[0] = objGetLearningSpaceUserStatusResponse.IsOwner.ToString(CultureInfo.InvariantCulture);
                    arrUserStatus[1] = objGetLearningSpaceUserStatusResponse.UserStatus.ToLower(CultureInfo.InvariantCulture);
                    arrUserStatus[2] = objGetLearningSpaceUserStatusResponse.LearningSpaceType.ToLower(CultureInfo.InvariantCulture);
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                objLearningSpaceManager = null;
            }
            return arrUserStatus;
        }

        #endregion
    }
}
