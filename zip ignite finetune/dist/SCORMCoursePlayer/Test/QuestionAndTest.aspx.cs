using System;
using System.Data;
using System.Web;
using System.Data.SqlClient;
using System.Configuration;
using UIFrameWork.ComposeManagement;
using BusinessEntities;
using CoursePlayer.Utility;
using System.Text;
using System.Security.Cryptography;
using System.IO;

namespace CoursePlayer.Test
{
    public partial class QuestionAndTest : System.Web.UI.Page
    {
        private static readonly SarasLog4NetLogger Log = new SarasLog4NetLogger(typeof(QuestionAndTest));

        protected void Page_Load(object sender, EventArgs e)
        {
            if ((!IsPostBack) && (Request.QueryString["csid"] != null))
            {
                    hdnCSId.Value = Request.QueryString["csid"];
            }
        }

        [System.Web.Services.WebMethod(EnableSession = true)]
        public static string ComposeTest(string strContentStructureId, string strTimeZone)
        {            
            string strUrl = string.Empty;
            if (HttpContext.Current.Session["UserSessionData"] != null)
            {
                long contentStructureId = 0;
                Int64.TryParse(strContentStructureId, out contentStructureId);
                if (contentStructureId > 0)
                {
                    Compose objCompose;
                    ServiceProxy.ComposeManager.QuestionListRequestType objQuestionListRequestType;
                    ServiceProxy.ComposeManager.QuestionListResponseType objQuestionListResponseType;

                    try
                    {
                        objQuestionListRequestType = new ServiceProxy.ComposeManager.QuestionListRequestType();
                        objQuestionListRequestType.id = contentStructureId;
                        objQuestionListRequestType.questionType = ServiceProxy.ComposeManager.QuestionListRequestTypeQuestionRequest.Standard;
                        objCompose = new Compose();
                        objQuestionListResponseType = objCompose.GetTestQuestionsList(objQuestionListRequestType);

                        if (objQuestionListResponseType != null && objQuestionListResponseType.questionList != null && objQuestionListResponseType.questionList.Length > 0)
                        {
                            switch (objQuestionListResponseType.questionList[0].assetSubTypeName)
                            {
                                case "Test":
                                    if (!((BusinessEntities.UserSessionData)HttpContext.Current.Session["UserSessionData"]).IsParticipant)
                                    {
                                        UserSessionData objUserSessionData = ((UserSessionData)(System.Web.HttpContext.Current.Session["UserSessionData"]));
                                        string riDs = Convert.ToString(objUserSessionData.UserId) + ",";
                                        riDs = GetEncryptedValue(riDs, "");

                                        
                                        strUrl = ConfigurationManager.AppSettings["AssessmentTryoutUrl"] + "InstructionsTryOut.aspx?P2=" + objQuestionListResponseType.questionList[0].questionID + "&P1=1&msg=b&RIDs=" + riDs + "&mode=tryOut&sid=10&theme=Blue&lang=en-us&CID=1";
                                    }
                                    else
                                    {
                                        Int64 assessmentAssetId = objQuestionListResponseType.questionList[0].questionAssetID;
                                        Int64 TestId = objQuestionListResponseType.questionList[0].questionID;

                                        if (assessmentAssetId > 0)
                                        {
                                            ServiceProxy.SchedulingManager.ListOfScheduleResponse objGetAllSchedulesResponseType = GetScheduleDetails(((BusinessEntities.UserSessionData)HttpContext.Current.Session["UserSessionData"]).UserId);

                                            if (objGetAllSchedulesResponseType != null && objGetAllSchedulesResponseType.Status.Code == "ISH019")
                                            {
                                                if (objGetAllSchedulesResponseType.Schedules.Length > 0)
                                                {
                                                    long ScheduleUserID = 0;
                                                    for (int i = 0; i < objGetAllSchedulesResponseType.Schedules.Length; i++)
                                                    {
                                                        if (objGetAllSchedulesResponseType.Schedules[i].AssetID.Equals(assessmentAssetId))
                                                        {
                                                            ScheduleUserID = objGetAllSchedulesResponseType.Schedules[i].ScheduleUserID;
                                                            break;
                                                        }
                                                    }

                                                    if (ScheduleUserID > 0)
                                                        return System.Configuration.ConfigurationManager.AppSettings.Get("TakeTest") + "?&lang=1&Fides=Yes&P1=" + ScheduleUserID + "&P2=" + assessmentAssetId + "&msg=b&MainClassID=1";
                                                    else
                                                        return CreateSchedule(assessmentAssetId, strTimeZone, TestId);
                                                }
                                                else
                                                    return CreateSchedule(assessmentAssetId, strTimeZone, TestId);
                                            }
                                            else
                                                return CreateSchedule(assessmentAssetId, strTimeZone, TestId);
                                        }
                                    }
                                    break;

                                case "Question":
                                    if (!((BusinessEntities.UserSessionData)HttpContext.Current.Session["UserSessionData"]).IsParticipant)
                                    {
                                        strUrl = ConfigurationManager.AppSettings["Tryout1p2"] + "?&QID=" + objQuestionListResponseType.questionList[0].questionAssetID + "&lang=en-us&IsWorkflow=false";
                                    }      
                                    else
                                        strUrl = ConfigurationManager.AppSettings["Tryout1p2"] + "?&QID=" + objQuestionListResponseType.questionList[0].questionAssetID + "&lang=en-us&IsWorkflow=false";
                                    break;
                            }
                        }                       
                    }
                    catch (Exception ex)
                    {
                        Log.LogError(ex.Message, ex);
                    }
                    finally
                    {
                        objCompose = null;
                    }
                }
            }
            return strUrl;
        }


        public static string GetEncryptedValue(string strString, string strKey)
        {
            try
            {
                if (strString.Length > 0)
                {
                    var objEncDcr = new EncryptDecrypt();
                    if (strKey.Length > 0)
                        return objEncDcr.Encrypt(strString.Trim(), strKey);
                    return objEncDcr.Encrypt(strString.Trim(), "yugadi2k");
                }
                return String.Empty;
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                return String.Empty;
            }
        }
        


        private static Int64 GetAssetIdFromAssessment(Int64 assessmntId)
        {
            Int64 assessmentAssetId = 0;
            try
            {
                using (SqlConnection objSqlConnection = new SqlConnection(ConfigurationManager.AppSettings["ConnectionString"]))
                {
                    using (SqlCommand objSqlCommand = objSqlConnection.CreateCommand())
                    {
                        objSqlCommand.Parameters.Add("@assessmentid", SqlDbType.BigInt).Value = assessmntId;
                        objSqlConnection.Open();                        
                        assessmentAssetId = Convert.ToInt64(objSqlCommand.ExecuteScalar());
                        objSqlConnection.Close();
                    }
                }
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
                throw ex;
            }
            return assessmentAssetId;
        }

        private static ServiceProxy.SchedulingManager.ListOfScheduleResponse GetScheduleDetails(Int64 userid)
        {
            Utility.BasePage objBasePage = new Utility.BasePage();
            Schedule objSchedule;
            UIFrameWork.Scheduling.SchedulingManagement objSchedulingManagement;
            try
            {
                objSchedule = new Schedule();
                objSchedulingManagement = new UIFrameWork.Scheduling.SchedulingManagement();
                objSchedule.UserId = userid;
                objSchedule.FromDate = objBasePage.GetUtcDateTime(System.DateTime.Now.AddYears(-30), String.Empty);
                return objSchedulingManagement.GetAllSchedules(objSchedule);
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                objBasePage = null;
                objSchedulingManagement = null;
                objSchedule = null;
            }
            return null;
        }

        private static String CreateSchedule(Int64 testAssetId, String strTimeZone, Int64 TestId)
        {
            Utility.BasePage objBasePage = new Utility.BasePage();
            UIFrameWork.Scheduling.SchedulingManagement objSchedulingManagement;
            Schedule objSchedule;
            ServiceProxy.SchedulingManager.CreateScheduleResponse objCreateScheduleResponse;

            try
            {
                objSchedule = new Schedule();
                objSchedule.CourseId = ((UserSessionData)HttpContext.Current.Session["UserSessionData"]).CourseId;
                objSchedule.UserId = ((BusinessEntities.UserSessionData)HttpContext.Current.Session["UserSessionData"]).UserId;
                objSchedule.StartDate = System.DateTime.Now;
                objSchedule.StartTime = System.DateTime.Now;
                objSchedule.EndDate = objBasePage.GetUtcDateTime(DateTime.Today.AddYears(500), strTimeZone);
                objSchedule.EndTime = objBasePage.GetUtcDateTime(DateTime.Now.AddYears(500), strTimeZone);
                objSchedule.TestAssetId = Convert.ToInt64(testAssetId);
                objSchedule.OrganizationId = ((BusinessEntities.UserSessionData)HttpContext.Current.Session["UserSessionData"]).OrganizationId;
                objSchedulingManagement = new UIFrameWork.Scheduling.SchedulingManagement();
                objCreateScheduleResponse = objSchedulingManagement.CreateSchedule(objSchedule);

                if (objCreateScheduleResponse != null && objCreateScheduleResponse.Response != null)
                {
                    ServiceProxy.SchedulingManager.ListOfScheduleResponse objGetAllSchedulesResponseType = GetScheduleDetails(objSchedule.UserId);
                    if (objGetAllSchedulesResponseType != null && objGetAllSchedulesResponseType.Status.Code == "ISH019")
                    {
                        if (objGetAllSchedulesResponseType.Schedules.Length > 0)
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
                            return System.Configuration.ConfigurationManager.AppSettings.Get("TakeTest") + "?&lang=1&Fides=Yes&P1=" + ScheduleUserID + "&P2=" + TestId + "&msg=b&MainClassID=1";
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
                objBasePage = null;
                objSchedulingManagement = null;
                objSchedule = null;
                objCreateScheduleResponse = null;
            }
            return String.Empty;
        }
    }


    public partial class EncryptDecrypt
    {
        public EncryptDecrypt()
        {
        }

        //private byte[] Key;
        //private byte[] IV = { 18, 52, 86, 120, 144, 171, 205, 239 };

        //public string Encrypt(string stringToEncrypt, string sEncryptionKey)
        //{
        //    try
        //    {
        //        Key = Encoding.UTF8.GetBytes(sEncryptionKey.Substring(0, 8));
        //        var objDes = new DESCryptoServiceProvider();
        //        byte[] inputByteArray = Encoding.UTF8.GetBytes(stringToEncrypt);
        //        var objMs = new MemoryStream();
        //        var objCs = new CryptoStream(objMs, objDes.CreateEncryptor(Key, IV), CryptoStreamMode.Write);
        //        objCs.Write(inputByteArray, 0, inputByteArray.Length);
        //        objCs.FlushFinalBlock();
        //        return Convert.ToBase64String(objMs.ToArray());
        //    }
        //    catch (Exception ex)
        //    {
        //        BasePage objBase = new BasePage();
        //        objBase.Log.LogError(ex.Message, ex);
        //        return ex.Message;
        //    }
        //}

        //public string Decrypt(string stringToDecrypt, string sEncryptionKey)
        //{
        //    stringToDecrypt = stringToDecrypt.Replace(" ", "+");
        //    byte[] inputByteArray;
        //    try
        //    {
        //        Key = Encoding.UTF8.GetBytes(sEncryptionKey.Substring(0, 8));
        //        var objDes = new DESCryptoServiceProvider();
        //        inputByteArray = Convert.FromBase64String(stringToDecrypt);
        //        var objMs = new MemoryStream();
        //        var objCs = new CryptoStream(objMs, objDes.CreateDecryptor(Key, IV), CryptoStreamMode.Write);
        //        objCs.Write(inputByteArray, 0, inputByteArray.Length);
        //        objCs.FlushFinalBlock();
        //        Encoding encoding = Encoding.UTF8;
        //        return encoding.GetString(objMs.ToArray());
        //    }
        //    catch (Exception ex)
        //    {
        //        var objBase = new BasePage();
        //        objBase.Log.LogError(ex.Message, ex);
        //        return ex.Message;
        //    }
        //}
        public string Encrypt(string plainText, string encryptionKey)
        {
            byte[] clearBytes = Encoding.Unicode.GetBytes(plainText);
            try
            {
                using (Aes encryptor = Aes.Create())
                {
                    Rfc2898DeriveBytes pdb = new Rfc2898DeriveBytes(encryptionKey, new byte[] { 0x88, 0x76, 0x56, 0x6e, 0x20, 0x8e, 0x65, 0x64, 0x76, 0x65, 0x64, 0x65, 0x76 });
                    encryptor.Key = pdb.GetBytes(32);
                    encryptor.IV = pdb.GetBytes(16);
                    using (MemoryStream ms = new MemoryStream())
                    {
                        using (CryptoStream cs = new CryptoStream(ms, encryptor.CreateEncryptor(), CryptoStreamMode.Write))
                        {
                            cs.Write(clearBytes, 0, clearBytes.Length);
                            cs.Close();
                        }
                        plainText = Convert.ToBase64String(ms.ToArray());
                    }
                }
            }
            catch (Exception Ex)
            {
                BasePage objBase = new BasePage();
                objBase.Log.LogError(Ex.Message, Ex);
                return Ex.Message;
            }
            return plainText;
        }

        public string Decrypt(string cipherText, string encryptionKey)
        {
            cipherText = cipherText.Replace(" ", "+");
            byte[] cipherBytes = Convert.FromBase64String(cipherText);
            try
            {
                using (Aes encryptor = Aes.Create())
                {
                    Rfc2898DeriveBytes pdb = new Rfc2898DeriveBytes(encryptionKey, new byte[] { 0x88, 0x76, 0x56, 0x6e, 0x20, 0x8e, 0x65, 0x64, 0x76, 0x65, 0x64, 0x65, 0x76 });
                    encryptor.Key = pdb.GetBytes(32);
                    encryptor.IV = pdb.GetBytes(16);
                    using (MemoryStream ms = new MemoryStream())
                    {
                        using (CryptoStream cs = new CryptoStream(ms, encryptor.CreateDecryptor(), CryptoStreamMode.Write))
                        {
                            cs.Write(cipherBytes, 0, cipherBytes.Length);
                            cs.Close();
                        }
                        System.Text.Encoding Encoding = System.Text.Encoding.Unicode;
                        cipherText = Encoding.GetString(ms.ToArray());
                    }
                }
            }
            catch (Exception Ex)
            {
                BasePage objBase = new BasePage();
                objBase.Log.LogError(Ex.Message, Ex);
                return Ex.Message;
            }
            return cipherText;
        }
    }
}