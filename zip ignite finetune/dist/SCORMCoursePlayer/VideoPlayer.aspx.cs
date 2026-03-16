using System;
using System.Web.UI;
using System.Text;

namespace CoursePlayer
{
    public partial class VideoPlayer : Utility.BasePage
    {
        protected void Page_Load(object sender, EventArgs e)
        {
            string play = String.Empty;
            var objBuilder = new StringBuilder();
            try
            {
                if (Request.QueryString.Count > 0)
                {
                    play = Request.QueryString["url"];

                }
                objBuilder.Append("<div id=\"silverlightControlHost\">").Append("<object data=\"data:application/x-silverlightt-2,\" type=\"application/x-silverlight-2\" width=\"580\" height=\"390\">");
                objBuilder.Append("<param name=\"source\" value=\"ClientBin/VideoPlayer.xap\"/>");
                objBuilder.Append("<param name=\"onerror\" value=\"onSilverlightError\" />");
                objBuilder.Append("<param name=\"background\" value=\"white\" />");
                objBuilder.Append("<param name=\"initParams\" value=\"cc=true,markers=true,markerpath=markers_movie21.xml,m=" + play + "\"/>");
                objBuilder.Append("<a href='http://go.microsoft.com/fwlink/?LinkID=115261' style=\"text-decoration: none;\">");
                objBuilder.Append("<img src='http://go.microsoft.com/fwlink/?LinkId=108181'  alt=\"Get Microsoft Silverlight\" style=\"border-style: none\"/>");
                objBuilder.Append("</a>");
                objBuilder.Append("</object>");
                objBuilder.Append("<iframe style='height:0;width:0;border:0px'></iframe>");
                objBuilder.Append("</div>");
                pnlVideo.Controls.Add(new LiteralControl(Convert.ToString(objBuilder)));
            }
            catch (Exception ex)
            {
                Log.LogError(ex.Message, ex);
            }
            finally
            {
                objBuilder = null;
                play = null;
            }

        }
    }
}

