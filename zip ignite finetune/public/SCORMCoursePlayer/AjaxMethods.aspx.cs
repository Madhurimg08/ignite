using System;
using System.Globalization;
using System.Collections;
using System.Collections.Generic;
using System.Web.Services;
using System.Web;
using System.Xml;
using CoursePlayer.Utility;
using BusinessEntities;
using UIFrameWork.ProgressTracking;
using ServiceProxy.ProgressTrackingManager;

namespace CoursePlayer
{
    public partial class AjaxMethods : Utility.BasePage
    {
        #region Initialization
        #endregion
        protected void Page_Load(object sender, EventArgs e)
        {
        }
        #region GetManifest/Course Tree
        [WebMethod]
        public static CourseDetails GetJsonTree()
        {
            ServiceProxy.ContentPackagingManager.GetManifestStructureRequestType objGetManifestStructureRequestType;
            UIFrameWork.ContentPackaging objContentPackaging;
            UserSessionData objUserSessionData;
            CourseDetails objCourseDetails;
            try
            {
                if (System.Web.HttpContext.Current.Session["UserSessionData"] != null || System.Web.HttpContext.Current.Session["GuestUser"] != null)
                {
                    objUserSessionData = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"]));
                    objGetManifestStructureRequestType = new ServiceProxy.ContentPackagingManager.GetManifestStructureRequestType();
                    objGetManifestStructureRequestType.PackageAssetID = objUserSessionData.PackageAssetId;
                    objGetManifestStructureRequestType.UserID = objUserSessionData.UserId;
                    objGetManifestStructureRequestType.CourseAssetID = objUserSessionData.PackageAssetId;
                    objGetManifestStructureRequestType.PackageVersion = objUserSessionData.PackageVersion.ToString();
                    objContentPackaging = new UIFrameWork.ContentPackaging();
                    objCourseDetails = objContentPackaging.GetJsontreeStructure(objGetManifestStructureRequestType, objUserSessionData.CourseId, objUserSessionData.OrganizationId, objUserSessionData.IsParticipant, objUserSessionData.defaultNodeId, objUserSessionData.FirstName);
                    objCourseDetails.Preferences.scheduleId = Convert.ToInt64(System.Web.HttpContext.Current.Session["ScheduleID"]);
                    return objCourseDetails;
                }
                else
                {
                    objCourseDetails = new CourseDetails();
                    objCourseDetails.IsSessionExpired = true;
                    return objCourseDetails;
                }
            }
            catch (Exception ex)
            {
                BasePage basepage = new BasePage();
                basepage.Log.LogError(ex.Message, ex);
                basepage = null;
                objCourseDetails = new CourseDetails();
                return objCourseDetails;
            }
            finally
            {
                objCourseDetails = null;
                objUserSessionData = null;
                objContentPackaging = null;
                objGetManifestStructureRequestType = null;
            }
            
        }
        #endregion

        #region Get PreRequisite and Activities
        [WebMethod]
        public static List<String[]> GetPreRequisites(String ContentstructureId)
        {
            List<String[]> objTestList = null;
            String[] objTestDetails;
            UIFrameWork.Product.ProductManagement objProductManagement;
            ServiceProxy.ProductManager.GetRequisiteForCourseRequest objGetRequisiteForCourseRequest;
            ServiceProxy.ProductManager.GetRequisiteForCourseResponses objGetRequisiteForCourseResponse;
            try
            {
                objGetRequisiteForCourseRequest = new ServiceProxy.ProductManager.GetRequisiteForCourseRequest();
                objGetRequisiteForCourseRequest.CourseID = Convert.ToInt64(ContentstructureId);
                objGetRequisiteForCourseRequest.CourseAssetID = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]).CourseAssetId;
                objGetRequisiteForCourseRequest.UserID = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]).UserId;

                objProductManagement = new UIFrameWork.Product.ProductManagement();
                objGetRequisiteForCourseResponse = objProductManagement.GetPreRequisites(objGetRequisiteForCourseRequest, true);

                if (objGetRequisiteForCourseResponse != null && objGetRequisiteForCourseResponse.ListPreRequisite != null && objGetRequisiteForCourseResponse.ListPreRequisite.Length > 0)
                {
                    objTestList = new List<String[]>();
                    for (int i = 0; i < objGetRequisiteForCourseResponse.ListPreRequisite.Length; i++)
                    {
                        if (string.Compare(objGetRequisiteForCourseResponse.ListPreRequisite[i].Type, "Test", true).Equals(0))
                        {
                            objTestDetails = new String[9];
                            objTestDetails[0] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].AssetID);
                            objTestDetails[1] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].CourseAssetID);
                            objTestDetails[2] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].IsCompleted);
                            objTestDetails[3] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].MinimumScore);
                            objTestDetails[4] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].NoOfQuestion);
                            if (!String.IsNullOrEmpty(objGetRequisiteForCourseResponse.ListPreRequisite[i].PackageName))
                                objTestDetails[5] = objGetRequisiteForCourseResponse.ListPreRequisite[i].PackageName;
                            objTestDetails[6] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].PreRequisiteID);
                            objTestDetails[7] = objGetRequisiteForCourseResponse.ListPreRequisite[i].Title;
                            objTestDetails[8] = Convert.ToString(objGetRequisiteForCourseResponse.ListPreRequisite[i].Version);
                            objTestList.Add(objTestDetails);
                            objTestDetails = null;
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
            }
            finally
            {
                objProductManagement = null;
                objGetRequisiteForCourseRequest = null;
                objGetRequisiteForCourseResponse = null;
                objTestDetails = null;
            }
            return objTestList;
        }

        [WebMethod]
        public static List<Tools> GetTaggedTools(String strContentStructureId, Int64 courseAssetId)
        {
            UIFrameWork.LearningSpace.LearningSpaceManager objLearningSpaceManager;
            List<Tools> tools;
            try
            {
                objLearningSpaceManager = new UIFrameWork.LearningSpace.LearningSpaceManager();
                return objLearningSpaceManager.GetTaggedWebTools(Convert.ToInt64(strContentStructureId, CultureInfo.InvariantCulture), courseAssetId);
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                tools = new List<Tools>();
                return tools;
            }
            finally
            {
                objLearningSpaceManager = null;
                tools = null;
                strContentStructureId = null;
            }
        }
        #endregion

        #region Tracking
        [WebMethod]
        public static String CheckSessionExpiry()
        {
            BasePage objBasePage;
            try
            {
                objBasePage = new BasePage();
                if (objBasePage.SessionIsOut())
                    return "timeout";
                else
                    return String.Empty;
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                return String.Empty;
            }
            finally
            {
                objBasePage = null;
            }
        }

        [WebMethod]
        public static String SetBrowsedStatus(String strXML, Int64 userId, Int64 courseId, Int64 packageAssetId, Int64 scheduleId)
        {
            BasePage objBasePage;
            UIFrameWork.ProgressTracking.ProgressTracking objProgressTracking;
            ServiceProxy.ProgressTrackingManager.UpdateRequest objUpdateRequest;
            ServiceProxy.ProgressTrackingManager.Status objStatus = null;
            List<ServiceProxy.ProgressTrackingManager.ContentStruct> objListContentStruct;
            System.Xml.XmlDocument objXmlDocument;
            ServiceProxy.ProgressTrackingManager.ContentStruct objstruct;
            try
            {
                objBasePage = new BasePage();
                if (!objBasePage.SessionIsOut())
                {
                    objUpdateRequest = new ServiceProxy.ProgressTrackingManager.UpdateRequest();
                    objUpdateRequest.UserID = userId;
                    objUpdateRequest.CourseAssetID = packageAssetId;
                    objUpdateRequest.CourseId = courseId;
                    objUpdateRequest.isInsert = false;
                    if (HttpContext.Current.Session["ScheduleID"] != null)
                        objUpdateRequest.ScheduleId = Convert.ToInt64(HttpContext.Current.Session["ScheduleID"]);
                    if (scheduleId > 0)
                        objUpdateRequest.ScheduleId = scheduleId;

                    objXmlDocument = new System.Xml.XmlDocument();
                    objXmlDocument.LoadXml(strXML);
                    objListContentStruct = new List<ServiceProxy.ProgressTrackingManager.ContentStruct>();                    
                    foreach (System.Xml.XmlNode objNode in objXmlDocument.SelectNodes("//DataElements/SCO"))
                    {
                        for (int i = 0; i <= objNode.ChildNodes.Count - 1; i++)
                        {
                            objstruct = new ServiceProxy.ProgressTrackingManager.ContentStruct();
                            objstruct.CSAssetID = Convert.ToInt64(objNode.Attributes["Id"].Value);
                            objstruct.Element = new ServiceProxy.ProgressTrackingManager.Element[objNode.Attributes.Count];
                            objstruct.Element[0] = new ServiceProxy.ProgressTrackingManager.Element();
                            objstruct.Element[0].ElementName = objNode.ChildNodes[i].Attributes["Name"].Value;
                            switch (((UserSessionData)HttpContext.Current.Session["UserSessionData"]).PackageVersion)
                            {
                                case PackageVersion.Scorm1p2:
                                    if (string.Compare(objNode.ChildNodes[i].Attributes["Name"].Value, "cmi.core.total_time", true, CultureInfo.InvariantCulture).Equals(0))
                                    {
                                        String[] arrTimeSpentValue;
                                        if (objNode.ChildNodes[i].Attributes["ValueToDB"] != null)
                                        {
                                            arrTimeSpentValue = objNode.ChildNodes[i].Attributes["ValueToDB"].Value.Split('T');
                                            objstruct.Element[0].ElementValue = Convert.ToString(arrTimeSpentValue[1].Split('H')[0] + ":" + arrTimeSpentValue[1].Split('H')[1].Split('M')[0] + ":" + arrTimeSpentValue[1].Split('H')[1].Split('M')[1].Split('S')[0]);
                                        }
                                        else
                                        {
                                            objstruct.Element[0].ElementValue = objNode.ChildNodes[i].Attributes["Value"].Value;
                                        }
                                        arrTimeSpentValue = null;
                                    }
                                    else
                                    {
                                        objstruct.Element[0].ElementValue = objNode.ChildNodes[i].Attributes["Value"].Value;
                                    }
                                    break;
                                case PackageVersion.Scorm1p3:
                                    if (string.Compare(objNode.ChildNodes[i].Attributes["Name"].Value, "cmi.total_time", true, CultureInfo.InvariantCulture).Equals(0))
                                    {
                                        String[] arrTimeSpentValue = objNode.ChildNodes[i].Attributes["ValueToDB"].Value.Split('T');
                                        objstruct.Element[0].ElementValue = Convert.ToString(arrTimeSpentValue[1].Split('H')[0] + ":" + arrTimeSpentValue[1].Split('H')[1].Split('M')[0] + ":" + arrTimeSpentValue[1].Split('H')[1].Split('M')[1].Split('S')[0]);
                                        arrTimeSpentValue = null;
                                    }
                                    else
                                    {
                                        if (objNode.ChildNodes[i].Attributes["ValueToDB"] != null)
                                        {
                                            objstruct.Element[0].ElementValue = objNode.ChildNodes[i].Attributes["ValueToDB"].Value;
                                        }
                                    }
                                    break;
                            }
                            objListContentStruct.Add(objstruct);
                            objstruct = null;
                        }
                    }
                    objUpdateRequest.ContentStruct = objListContentStruct.ToArray();
                    objProgressTracking = new UIFrameWork.ProgressTracking.ProgressTracking();
                    objStatus = objProgressTracking.UpdateContentStructure(objUpdateRequest);
                    return String.Empty;
                }
                else
                {
                    return "timeout";
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                return "error";
            }
            finally
            {
                objProgressTracking = null;
                objUpdateRequest = null;
                objXmlDocument = null;
                objListContentStruct = null;
                objBasePage = null;
                objstruct = null;
            }
        }

        [WebMethod()]
        public static String SetDefaultBrowsedStatus(String contentstructureAssetId, Int64 userId, Int64 courseId, Int64 packageAssetId, String timeSpent, Boolean isStatusRequired, String strVersion)
        {
            BasePage objBasePage;
            ProgressTracking objProgressTracking;
            UpdateRequest objUpdateRequest;
            ServiceProxy.ProgressTrackingManager.Status objResponse;
            List<Element> objListElement;
            Element objElement;
            try
            {
                objBasePage = new BasePage();
                if (!objBasePage.SessionIsOut())
                {
                    objUpdateRequest = new UpdateRequest();
                    objUpdateRequest.UserID = userId;
                    objUpdateRequest.CourseAssetID = packageAssetId;
                    objUpdateRequest.CourseId = courseId;
                    objUpdateRequest.isInsert = false;
                    objUpdateRequest.ContentStruct = new ContentStruct[1];
                    objUpdateRequest.ContentStruct[0] = new ContentStruct();
                    objUpdateRequest.ContentStruct[0].CSAssetID = Convert.ToInt64(contentstructureAssetId);
                    objListElement = new List<Element>();
                    switch (strVersion)
                    {
                        case "Scorm1p2":
                            if (isStatusRequired)
                            {
                                objElement = new Element();
                                objElement.ElementName = "cmi.core.lesson_status";
                                objElement.ElementValue = "completed";
                                objListElement.Add(objElement);
                                objElement = null;
                            }                            
                            objElement = new Element();
                            objElement.ElementName = "cmi.core.session_time";
                            objElement.ElementValue = timeSpent;
                            objListElement.Add(objElement);
                            objElement = null;
                            objElement = new Element();
                            objElement.ElementName = "cmi.total_time";
                            objElement.ElementValue = timeSpent;
                            objListElement.Add(objElement);
                            objElement = null;
                            break;
                        case "Scorm1p3":
                            if (isStatusRequired)
                            {
                                objElement = new Element();
                                objElement.ElementName = "cmi.completion_status";
                                objElement.ElementValue = "completed";
                                objListElement.Add(objElement);
                                objElement = null;
                            }
                            objElement = new Element();
                            objElement.ElementName = "cmi.total_time";
                            objElement.ElementValue = timeSpent;
                            objListElement.Add(objElement);
                            objElement = null;
                            break;
                    }
                    objUpdateRequest.ContentStruct[0].Element = objListElement.ToArray();
                    objProgressTracking = new ProgressTracking();
                    objResponse = objProgressTracking.UpdateContentStructure(objUpdateRequest);
                    return "true";
                }
                else
                {
                    return "timeout";
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                return "false";
            }
            finally
            {
                objBasePage = null;
                objProgressTracking = null;
                objUpdateRequest = null;
                objResponse = null;
                contentstructureAssetId = null;
                objElement = null;
                objListElement = null;
            }
        }

        [WebMethod]
        public static String GetBrowsedStatus(Int64 userId, Int64 contentStructureAssetId)
        {
            BasePage objBasePage = new BasePage();
            UserSessionData objUserSessionData = null;
            UIFrameWork.ProgressTracking.ProgressTracking objProgressTracking;
            ServiceProxy.ProgressTrackingManager.SearchRequest objSearchRequest;
            ServiceProxy.ProgressTrackingManager.SearchResponse objSearchResponse;
            ServiceProxy.ProgressTrackingManager.Status objStatus;
            XmlDocument xmlDocument;
            XmlNode objRoot = null;
            XmlNode objNewNode = null;
            XmlAttribute objAttribute = null;
            XmlDocument xml2;
            try
            {
                if (!objBasePage.SessionIsOut())
                {
                    if (System.Web.HttpContext.Current.Session["UserSessionData"] != null)
                        objUserSessionData = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"]));
                    objSearchRequest = new ServiceProxy.ProgressTrackingManager.SearchRequest();
                    objSearchRequest.Request = new ServiceProxy.ProgressTrackingManager.Searchcriteriarequest();
                    objSearchRequest.Request.UserId = userId;
                    objSearchRequest.Request.CAssetID = contentStructureAssetId;
                    if(objUserSessionData!=null)
                        objSearchRequest.Request.CourseAssetID = objUserSessionData.PackageAssetId;
                    objStatus = new ServiceProxy.ProgressTrackingManager.Status();

                    objProgressTracking = new UIFrameWork.ProgressTracking.ProgressTracking();
                    objSearchResponse = new SearchResponse();
                    objSearchResponse.Search = objProgressTracking.SearchBrowsedStatus(objSearchRequest.Request, objStatus);

                    xmlDocument = new XmlDocument();
                    if (objSearchResponse.Search != null && objSearchResponse.Search.Length > 0)
                    {
                        objRoot = xmlDocument.CreateNode(XmlNodeType.Element, "SCO", string.Empty);
                        objAttribute = xmlDocument.CreateAttribute("Id");
                        objAttribute.Value = Convert.ToString(objSearchResponse.Search[0].CSAssetRef, CultureInfo.InvariantCulture);
                        objRoot.Attributes.Append(objAttribute);
                        for (int i = 0; i < objSearchResponse.Search.Length; i++)
                        {
                            objNewNode = xmlDocument.CreateNode(XmlNodeType.Element, "DataElement", string.Empty);
                            objAttribute = xmlDocument.CreateAttribute("Name");
                            objAttribute.Value = objSearchResponse.Search[i].Name;
                            objNewNode.Attributes.Append(objAttribute);

                            objAttribute = xmlDocument.CreateAttribute("Value");
                            objAttribute.Value = objSearchResponse.Search[i].Value;

                            objNewNode.Attributes.Append(objAttribute);
                            objRoot.AppendChild(objNewNode);
                            objNewNode = null;
                        }
                        xmlDocument.AppendChild(objRoot);
                        return xmlDocument.OuterXml;
                    }
                    else
                    {
                        if (System.Web.HttpContext.Current.Session["UserSessionData"] != null)
                        {
                            XmlNode objNewNode1 = null;
                            objUserSessionData = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"]));
                            objRoot = xmlDocument.CreateNode(XmlNodeType.Element, "SCO", string.Empty);
                            HttpContext.Current.Session["TimeAppend"] = null;
                            objNewNode = xmlDocument.CreateNode(XmlNodeType.Element, "DataElement", string.Empty);

                            objAttribute = xmlDocument.CreateAttribute("Name");
                            objAttribute.Value = "cmi.core.student_id";
                            objNewNode.Attributes.Append(objAttribute);

                            objAttribute = xmlDocument.CreateAttribute("Value");
                            objAttribute.Value = objUserSessionData.UserId.ToString();
                            objNewNode.Attributes.Append(objAttribute);
                            objRoot.AppendChild(objNewNode);

                            objNewNode1 = xmlDocument.CreateNode(XmlNodeType.Element, "DataElement", string.Empty);
                            objAttribute = xmlDocument.CreateAttribute("Name");
                            objAttribute.Value = "cmi.core.student_name";
                            objNewNode1.Attributes.Append(objAttribute);

                            objAttribute = xmlDocument.CreateAttribute("Value");
                            objAttribute.Value = objUserSessionData.FirstName + "," + objUserSessionData.LastName;
                            objNewNode1.Attributes.Append(objAttribute);
                            objRoot.AppendChild(objNewNode1);
                            objNewNode1 = null;
                        }
                        xmlDocument.AppendChild(objRoot);
                        return xmlDocument.OuterXml;
                    }
                }
                else
                {
                    return "timeout";
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                xml2 = new XmlDocument();
                xml2.LoadXml("<DataElements></DataElements>");
                return xml2.OuterXml;
            }
            finally
            {
                objProgressTracking = null;
                objSearchRequest = null;
                objSearchResponse = null;
                objStatus = null;
                xmlDocument = null;
                objRoot = null;
                objNewNode = null;
                objAttribute = null;
                objBasePage = null;
                objUserSessionData = null;
                xml2 = null;
            }
        }

        [WebMethod]
        public static string[] GetPreviousNodeStatus(String CurrentNodeID, Int64 userId, Int64 courseAssetId, Object[] moduleDetails)
        {
            string[] objStatus = new string[4];
            objStatus[0] = "incomplete";
            objStatus[1] = CurrentNodeID;
            Hashtable objHashtable = null;
            Hashtable objHashedNodes;
            GetCurrentAndPreviousNodesRequest objGetCurrentAndPreviousNodesRequest;
            CurrentAndPreviuosNodeStatus[] objCurrentAndPreviuosNodeStatus = null;
            ProgressTracking objProgressTracking;            
            System.Collections.ObjectModel.Collection<Int64> objList;
            Artifacts[] artifacts;
            try
            {
                if (HttpContext.Current.Session["nodes"] != null)
                {
                    if (moduleDetails != null)
                        objHashtable = GetModuleDetails(moduleDetails);
                    objHashedNodes = ((Hashtable)System.Web.HttpContext.Current.Session["hashednodes"]);
                    objGetCurrentAndPreviousNodesRequest = new GetCurrentAndPreviousNodesRequest();
                    objGetCurrentAndPreviousNodesRequest.CurrentNodeID = Convert.ToInt64(CurrentNodeID);
                    objGetCurrentAndPreviousNodesRequest.UserId = userId;
                    objGetCurrentAndPreviousNodesRequest.CourseId = courseAssetId;
                    objList = (System.Collections.ObjectModel.Collection<Int64>)HttpContext.Current.Session["nodes"];
                    objGetCurrentAndPreviousNodesRequest.PreviousNodeID = Convert.ToInt64(objList[objList.IndexOf(Convert.ToInt64(CurrentNodeID)) - 1]);
                    objStatus[2] = Convert.ToString(objGetCurrentAndPreviousNodesRequest.PreviousNodeID);
                    if ((objHashtable != null) && (Convert.ToInt64(objHashedNodes[objGetCurrentAndPreviousNodesRequest.PreviousNodeID]) != Convert.ToInt64(objHashedNodes[Convert.ToInt64(CurrentNodeID)])))
                    {
                            object ParentId = (objHashedNodes[objGetCurrentAndPreviousNodesRequest.PreviousNodeID]);
                            Int64 TimeRemaing = Convert.ToInt64(objHashtable[ParentId]);
                            objStatus[0] = (TimeRemaing <= 0) ? "completed" : "incomplete";
                            objStatus[3] = "no";
                            ParentId = null;
                    }
                    if (objStatus[0] != "completed")
                    {
                        objProgressTracking = new ProgressTracking();
                        objCurrentAndPreviuosNodeStatus = objProgressTracking.GetCurrentAndPreviousNodeStatus(objGetCurrentAndPreviousNodesRequest, out artifacts).ToArray();
                        if (objCurrentAndPreviuosNodeStatus != null)
                        {
                            objStatus[0] = (objCurrentAndPreviuosNodeStatus[0].IsCompleted == true && objCurrentAndPreviuosNodeStatus[0].IsToolComplete == true) ? "completed" : "incomplete";
                            objStatus[3] = "yes";
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);                
            }
            finally
            {
                objGetCurrentAndPreviousNodesRequest = null;
                objCurrentAndPreviuosNodeStatus = null;
                objProgressTracking = null;
                objList = null;
                objHashtable = null;
                objHashedNodes = null;
                artifacts = null;
            }
            return objStatus;
        }

        private static Hashtable GetModuleDetails(object[] moduleDetails)
        {               
            Hashtable objHashtable = new Hashtable();
            Dictionary<String, object> objDictionary;
            object ModuleAssetId = null;
            object TimeRemainingInSeconds = null;
            try
            {
                for (Int32 loop = 0; loop < moduleDetails.Length; loop++)
                {
                    objDictionary = (Dictionary<String, object>)moduleDetails[loop];
                    objDictionary.TryGetValue("ModuleAssetId", out ModuleAssetId);
                    objDictionary.TryGetValue("TimeRemainingInSeconds", out TimeRemainingInSeconds);
                    objHashtable.Add(Convert.ToInt64(ModuleAssetId), Convert.ToInt64(TimeRemainingInSeconds));
                }
                return objHashtable;
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                return null;
            }
            finally
            {                
                objDictionary = null;
                ModuleAssetId = null;
                TimeRemainingInSeconds = null;
            }            
        }
        #endregion

        #region BookMark

        [WebMethod]
        public static String CreateBookMark(String strContentStructureId, String strContentStructureName, String strCourseName, Int64 packageAssetId)
        {
            UIFrameWork.PersonalizationManagement.PersonalizationManagement objPersonalizationManagement;
            UserSessionData objUserSessionData;
            BookMark objBookMark;
            BasePage objBasePage;
            String strResponse = String.Empty;
            try
            {
                objBasePage = new BasePage();
                if (!objBasePage.SessionIsOut())
                {
                    objUserSessionData = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]);
                    objBookMark = new BookMark();
                    objBookMark.BookMarkName = strContentStructureName;
                    objBookMark.ContentStructureId = Convert.ToInt64(strContentStructureId, CultureInfo.InvariantCulture);
                    objBookMark.CourseId = objUserSessionData.CourseId;
                    objBookMark.CourseName = strCourseName;
                    objBookMark.OrganizationId = objUserSessionData.OrganizationId;
                    objBookMark.PackageId = packageAssetId;
                    objBookMark.UserId = objUserSessionData.UserId;
                    objPersonalizationManagement = new UIFrameWork.PersonalizationManagement.PersonalizationManagement();
                    switch (objPersonalizationManagement.CreateBookmark(objBookMark))
                    {
                        case "Bookmark operation is successful":
                            strResponse = "CssSuccessMessage,Bookmark created successfully";
                            break;
                        case "Asset doesn't exist":
                            strResponse = "CssInfoMessage,Asset doesn't exist";
                            break;
                        case "Bookmark already exist":
                            strResponse = "CssInfoMessage,Bookmark already exist";
                            break;
                        case "Bookmark operation failed":
                            strResponse = "CssErrorMessage,Bookmark operation failed";
                            break;
                        default:
                            strResponse = "CssErrorMessage,Please select a content structure";
                            break;
                    }
                }
                else
                {
                    strResponse = "timeout";
                }
                return strResponse;
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                return "CssErrorMessage,Bookmark operation failed";
            }
            finally
            {
                objPersonalizationManagement = null;
                objUserSessionData = null;
                objBookMark = null;
                strResponse = null;
                objBasePage = null;
            }            
        }
        #endregion

        #region Test Schedule
        [WebMethod()]
        public static String ScheduleTest(String TestAssetid, String strTimeZone, Int64 assessmentId)
        {
            ServiceProxy.SchedulingManager.ListOfScheduleResponse objGetAllSchedulesResponseType;
            try
            {
                if (HttpContext.Current.Session["UserSessionData"] != null)
                {
                    if (!((UserSessionData)HttpContext.Current.Session["UserSessionData"]).IsParticipant)
                    {
                        return System.Configuration.ConfigurationManager.AppSettings.Get("AssessementTryOut") + "?&mode=tryOut&msg=b&P2=" + assessmentId + "&P1=1&lang=English";
                    }
                    else
                    {
                        objGetAllSchedulesResponseType = GetScheduleDetails(((UserSessionData)HttpContext.Current.Session["UserSessionData"]).UserId);
                        if (objGetAllSchedulesResponseType != null && objGetAllSchedulesResponseType.Schedules != null && objGetAllSchedulesResponseType.Status != null && string.Compare(objGetAllSchedulesResponseType.Status.Code, "ISH019", true).Equals(0))
                        {
                            if (objGetAllSchedulesResponseType.Schedules.Length > 0)
                            {
                                long ScheduleUserID = 0;
                                for (int i = 0; i < objGetAllSchedulesResponseType.Schedules.Length; i++)
                                {
                                    if (objGetAllSchedulesResponseType.Schedules[i].AssetID.Equals(Convert.ToInt64(TestAssetid)))
                                    {
                                        ScheduleUserID = objGetAllSchedulesResponseType.Schedules[i].ScheduleUserID;
                                        break;
                                    }
                                }

                                if (ScheduleUserID > 0)
                                    return System.Configuration.ConfigurationManager.AppSettings.Get("TakeTest") + "?&lang=english&Fides=Yes&msg=b&MainClassID=1&P1=" + ScheduleUserID + "&P2=" + TestAssetid;
                                else
                                    return CreateSchedule(TestAssetid, strTimeZone);
                            }
                            else
                                return CreateSchedule(TestAssetid, strTimeZone);
                        }
                        else
                            return CreateSchedule(TestAssetid, strTimeZone);
                    }
                }
                else
                {
                    return String.Empty;
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
                return String.Empty;
            }
            finally
            {
                objGetAllSchedulesResponseType = null;
            }
        }
        private static String CreateSchedule(String testAssetId, String strTimeZone)
        {
            BasePage objBasePage;
            UIFrameWork.Scheduling.SchedulingManagement objSchedulingManagement;
            Schedule objSchedule;
            ServiceProxy.SchedulingManager.CreateScheduleResponse objCreateScheduleResponse;
            ServiceProxy.SchedulingManager.ListOfScheduleResponse objGetAllSchedulesResponseType;
            try
            {
                objBasePage = new BasePage();
                objSchedule = new Schedule();
                objSchedule.UserId = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]).UserId;
                objSchedule.OrganizationId = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]).OrganizationId;
                objSchedule.CourseId = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]).CourseId;
                objSchedule.StartDate = System.DateTime.Now;
                objSchedule.StartTime = System.DateTime.Now;
                objSchedule.EndDate = objBasePage.GetUtcDateTime(DateTime.Today.AddYears(500), strTimeZone);
                objSchedule.EndTime = objBasePage.GetUtcDateTime(DateTime.Now.AddYears(500), strTimeZone);
                objSchedule.TestAssetId = Convert.ToInt64(testAssetId);

                objSchedulingManagement = new UIFrameWork.Scheduling.SchedulingManagement();
                objCreateScheduleResponse = objSchedulingManagement.CreateSchedule(objSchedule);

                if (objCreateScheduleResponse != null && objCreateScheduleResponse.Response != null)
                {
                    objGetAllSchedulesResponseType = GetScheduleDetails(objSchedule.UserId);
                    if ((objGetAllSchedulesResponseType.Schedules.Length > 0) && (objGetAllSchedulesResponseType != null && objGetAllSchedulesResponseType.Schedules != null && objGetAllSchedulesResponseType.Status != null && string.Compare(objGetAllSchedulesResponseType.Status.Code, "ISH019", true).Equals(0)))
                    {
                            long ScheduleUserID = 0;
                            for (int i = 0; i < objGetAllSchedulesResponseType.Schedules.Length; i++)
                            {
                                if (objGetAllSchedulesResponseType.Schedules[i].AssetID == Convert.ToInt64(testAssetId))
                                {
                                    ScheduleUserID = objGetAllSchedulesResponseType.Schedules[i].ScheduleUserID;
                                    break;
                                }
                            }
                            if (ScheduleUserID > 0)
                                return System.Configuration.ConfigurationManager.AppSettings.Get("TakeTest") + "?&lang=english&Fides=Yes&P1=" + ScheduleUserID + "&P2=" + testAssetId + "&msg=b&MainClassID=1";
                    }
                }
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
            }
            finally
            {
                objBasePage = null;
                objSchedulingManagement = null;
                objSchedule = null;
                objCreateScheduleResponse = null;
                objGetAllSchedulesResponseType = null;
            }
            return String.Empty;
        }
        private static ServiceProxy.SchedulingManager.ListOfScheduleResponse GetScheduleDetails(long userid)
        {
            Schedule objSchedule;
            BasePage objBasePage;
            UIFrameWork.Scheduling.SchedulingManagement objSchedulingManagement;
            try
            {
                objBasePage = new BasePage();
                objSchedule = new Schedule();
                objSchedulingManagement = new UIFrameWork.Scheduling.SchedulingManagement();
                objSchedule.UserId = userid;
                objSchedule.FromDate = objBasePage.GetUtcDateTime(System.DateTime.Now.AddYears(-30), String.Empty);
                return objSchedulingManagement.GetAllSchedules(objSchedule);
            }
            catch (Exception ex)
            {
                Logging.log.Error(ex.Message, ex);
            }
            finally
            {
                objSchedulingManagement = null;
                objSchedule = null;
                objBasePage = null;
            }
            return null;
        }
        #endregion
    }
}