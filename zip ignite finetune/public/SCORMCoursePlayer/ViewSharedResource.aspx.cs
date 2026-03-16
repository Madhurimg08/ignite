using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.UI;
using System.Web.UI.WebControls;
using CoursePlayer.Utility;
using System.Web.Services;
using UIFramework;
using UIFrameWork;
using BusinessEntities;

namespace CoursePlayer
{
    public partial class ViewSharedResource : System.Web.UI.Page
    {
        public string version { get; set; }
        public string Player { get; set; }
        public string CourseName { get; set; }
        public string ResId { get; set; }
        public string UnitId { get; set; }
        public string ResourcePath { get; set; }
        public string CultureName { get; set; }
        public string Theme { get; set; }
        BasePage objBase = new BasePage();
        public string HomeURL
        {
            get
            {
                return objBase.GetWebConfigKeyValue("HomeURL");
            }
        }
        public string CheckoutEducate
        {
            get
            {
                return objBase.Internationalization("CHECKOUTEDUCATE");
            }
        }
        protected void Page_Load(object sender, EventArgs e)
        {
            try
            {


                lnkCss.Attributes["href"] = Request.ApplicationPath + "/styles/Blue/stylesheet.css";
                if ((!IsPostBack) && (!(string.IsNullOrEmpty(Request.QueryString["rids"]))))
                {
                        
                        var rids = HttpUtility.UrlDecode(Request.QueryString["rids"]).Split('|');
                        if (rids != null && rids.Length > 0)
                        {
                            
                            Player = objBase.GetDecryptedValue(rids[0], string.Empty);
                            ResId = objBase.GetDecryptedValue(rids[1], string.Empty);
                            CourseName = objBase.GetDecryptedValue(rids[2], string.Empty);
                            UnitId = objBase.GetDecryptedValue(rids[3], string.Empty);
                            CultureName = rids[5] == "0" ? "en-us" : "ms-MY";
                            Theme = objBase.GetDecryptedValue(rids[4], string.Empty);
                            ContentPackaging objCourse = new ContentPackaging();
                            hdnShare.Value = Convert.ToString(objCourse.GetSharedStatus(Convert.ToInt64(ResId), Convert.ToInt64(UnitId)));
                            ResourcePath = objBase.GetWebConfigKeyValue("ResourceBrowsePath");
                        }
                }

            }
            catch (Exception ex)
            {
                BasePage objBase = new BasePage();
                objBase.Log.LogError(ex.Message, ex);
                objBase = null;
            }
        }

        [WebMethod(EnableSession = true)]
        public static AssetDetails GetAssetDetails(long assetId)
            
        {
            try
            {

            ContentPackaging objContent = new ContentPackaging();
            AssetDetails objAsset= objContent.GetSharedAssetDetails(assetId);
            return objAsset;

            }
            catch (Exception ex )
            {
                BasePage objBase = new BasePage();
                objBase.Log.LogError(ex.Message, ex);
                objBase = null;
                return null;
            }
            
        }

    }
}