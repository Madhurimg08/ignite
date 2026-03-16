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
using System.Web.Services;
using ServiceProxy.MessagingManager;
using ServiceProxy.ResourceManager;
using CoursePlayer.Utility;

namespace Presentation.Admin.Course
{
    public partial class StudentLinks : System.Web.UI.Page
    {
        private static readonly SarasLog4NetLogger Log = new SarasLog4NetLogger(typeof(StudentLinks));

        protected void Page_Load(object sender, EventArgs e)
        {

        }

        [System.Web.Services.WebMethod()]
        public static String[] GetLinks(String LinkType, String ContentStructureAssetId)
        {
            try
            {
                if ((!String.IsNullOrEmpty(LinkType)) && (!String.IsNullOrEmpty(ContentStructureAssetId)))
                {
                    return GetRelatedLinks(LinkType, ContentStructureAssetId);
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            return null;
        }

        public static String[] GetRelatedLinks(String LinkType, String ContentStructureAssetId)
        {
            UIFrameWork.ResourceManagement.ResourceManagement objResourceManagement;
            ServiceProxy.ResourceManager.GetAllCourseAssetRequest objGetAllCourseAssetRequest;
            ServiceProxy.ResourceManager.GetAllCourseAssetsResponses objGetAllCourseAssetsResponses;
            String[] objString = new String[2];
            String strRelLinkTree = String.Empty;

            try
            {
                objGetAllCourseAssetRequest = new ServiceProxy.ResourceManager.GetAllCourseAssetRequest();
                objGetAllCourseAssetRequest.ContentStructureID = Convert.ToInt64(ContentStructureAssetId);
                objGetAllCourseAssetRequest.UserID = ((BusinessEntities.UserSessionData)HttpContext.Current.Session["UserSessionData"]).UserId;
                switch (LinkType)
                {
                    case "rl":
                        objGetAllCourseAssetRequest.AssetType = ServiceProxy.ResourceManager.EnumAssetType.RelatedLinks;
                        break;
                    case "ref":
                        objGetAllCourseAssetRequest.objIsFileUploaded = GetAllCourseAssetRequestIsFileUploaded.Yes;
                        objGetAllCourseAssetRequest.AssetType = ServiceProxy.ResourceManager.EnumAssetType.References;
                        break;
                    default:
                        objGetAllCourseAssetRequest.objIsFileUploaded = GetAllCourseAssetRequestIsFileUploaded.No;
                        objGetAllCourseAssetRequest.AssetType = ServiceProxy.ResourceManager.EnumAssetType.References;
                        break;
                }
                objGetAllCourseAssetRequest.PagingRequest = new CourseAssetPaging();
                objGetAllCourseAssetRequest.PagingRequest.SortFieldsCourse = CourseAssetPagingenumSortFieldsCourse.Name;
                objGetAllCourseAssetRequest.PagingRequest.SortOrder = CourseAssetPagingSortingOrder.Descending;
                objGetAllCourseAssetRequest.PagingRequest.SearchText = "*";
                objGetAllCourseAssetRequest.PagingRequest.PageNumber = 0;
                objGetAllCourseAssetRequest.PagingRequest.PageSize = 0;

                objResourceManagement = new UIFrameWork.ResourceManagement.ResourceManagement();
                objGetAllCourseAssetsResponses = objResourceManagement.GetAllCourseAsset(objGetAllCourseAssetRequest);
                
                if (objGetAllCourseAssetsResponses != null && objGetAllCourseAssetsResponses.GetAllCourseAssetResponse != null && objGetAllCourseAssetsResponses.GetAllCourseAssetResponse.Length > 0)
                {
                    strRelLinkTree = "[";
                    string strRepositoryPath = System.Configuration.ConfigurationManager.AppSettings.Get("playerRepositoryPath");
                    for (int i = 0; i < objGetAllCourseAssetsResponses.GetAllCourseAssetResponse.Length; i++)
                    {
                        string strFilePath = string.Empty;
                        string strFileName = string.Empty;
                        if (LinkType == "rl")
                        {
                            strFilePath = objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Link;
                            strFileName = objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Link;
                        }
                        else if (LinkType == "ref")
                        {
                            strFilePath = strRepositoryPath + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].FilePath.Replace("\\", "/");
                            strFileName = objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Name;
                        }
                        else
                        {
                            strFileName = objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Notes;
                            strFilePath = "javascript:OpenDescriptionPopUp(this)";
                        }
                        if (LinkType == "ref" || LinkType == "rl")
                        {
                            if (i == 0)
                            {
                                strRelLinkTree += "{ name:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Name + "\",description:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Description + "\",link:" + "\"<a href='" + strFilePath + "' target='_blank'>" + strFileName + "</a>\"}";
                            }
                            else
                            {
                                strRelLinkTree += ",{ name:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Name + "\",description:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Description + "\",link:" + "\"<a href='" + strFilePath + "' target='_blank'>" + strFileName + "</a>\"}";
                            }
                        }
                        else
                        {
                            if (i == 0)
                            {
                                strRelLinkTree += "{ name:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Name + "\",description:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Description + "\",link:" + "\"<a href='#' onclick='" + strFilePath + "'>" + strFileName + "</a>\"}";
                            }
                            else
                            {
                                strRelLinkTree += ",{ name:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Name + "\",description:\"" + objGetAllCourseAssetsResponses.GetAllCourseAssetResponse[i].Description + "\",link:" + "\"<a href='#' onclick='" + strFilePath + "'>" + strFileName + "</a>\"}";
                            }
                        }
                    }
                    strRelLinkTree += "]";
                    objString[0] = strRelLinkTree;
                    objString[1] = "true";
                    return objString;
                }
                else
                {
                    strRelLinkTree = "[{ name:\"" + string.Empty + "\",description:\"" + string.Empty + "\",link:" + "\"<a href='" + string.Empty + "' target='_blank'>" + string.Empty + "</a>\"}]";
                    objString[0] = strRelLinkTree;
                    objString[1] = "false";
                    return objString;
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                strRelLinkTree = "[{ name:\"" + string.Empty + "\",description:\"" + string.Empty + "\",link:" + "\"<a href='" + string.Empty + "' target='_blank'>" + string.Empty + "</a>\"}]";
                objString[0] = strRelLinkTree;
                objString[1] = "false";
                return objString;
            }
            finally
            {
                objResourceManagement = null;
                objGetAllCourseAssetRequest = null;
                objGetAllCourseAssetsResponses = null;
                objString = null;
                strRelLinkTree = null;
            }
        }
    }
}